import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Placement } from '../domain/placement'

vi.mock('./PlacementPreview', () => ({
  PlacementPreview: ({
    placements,
  }: {
    readonly placements: readonly Placement[]
  }) => (
    <div data-testid="placement-preview">
      {placements.map((placement) =>
        placement.kind === 'image' ? (
          <img
            alt={`Placement ${placement.id}`}
            data-placement-content={placement.content}
            key={placement.id}
            src={placement.content}
          />
        ) : null,
      )}
    </div>
  ),
}))

import { PlacementStudioPage } from './PlacementStudioPage'
import { pruneUnreachablePlacementArtworkBlobs } from './placementArtworkRetention'
import {
  jpegSignature,
  pngSignature,
  webpSignature,
} from '../test/artworkFixtures'

type BitmapStub = {
  readonly close: ReturnType<typeof vi.fn>
  readonly height: number
  readonly width: number
}

const NativeURL = URL
const createObjectURL = vi.fn<(blob: Blob) => string>()
const revokeObjectURL = vi.fn<(url: string) => void>()

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((promiseResolve, promiseReject) => {
    resolve = promiseResolve
    reject = promiseReject
  })
  return { promise, reject, resolve }
}

describe('Placement Studio artwork lifecycle', () => {
  beforeEach(() => {
    let nextObjectUrl = 0
    createObjectURL.mockImplementation(
      () => `blob:placement-artwork-${++nextObjectUrl}`,
    )

    class LocalArtworkURL extends NativeURL {
      static createObjectURL = createObjectURL
      static revokeObjectURL = revokeObjectURL
    }

    vi.stubGlobal('URL', LocalArtworkURL)
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it('keeps the newest selection when an older decode finishes last', async () => {
    const firstDecode = deferred<BitmapStub>()
    const secondDecode = deferred<BitmapStub>()
    const firstClose = vi.fn()
    const secondClose = vi.fn()
    const createImageBitmap = vi.fn((source: ImageBitmapSource) => {
      const file = source as File
      return file.name === 'first.png'
        ? firstDecode.promise
        : secondDecode.promise
    })
    vi.stubGlobal('createImageBitmap', createImageBitmap)
    render(<PlacementStudioPage />)

    fireEvent.click(screen.getByRole('radio', { name: 'Image / icon' }))
    const artworkInput = screen.getByLabelText(/Choose local artwork/i)
    const firstFile = new File([pngSignature], 'first.png', {
      type: 'image/png',
    })
    const secondFile = new File([webpSignature], 'second.webp', {
      type: 'image/webp',
    })

    fireEvent.change(artworkInput, { target: { files: [firstFile] } })
    fireEvent.change(artworkInput, { target: { files: [secondFile] } })

    await act(async () => {
      secondDecode.resolve({ close: secondClose, height: 200, width: 400 })
      await secondDecode.promise
    })
    expect(
      await screen.findByRole('img', {
        name: 'Local preview of second.webp',
      }),
    ).toHaveAttribute('src', 'blob:placement-artwork-1')

    await act(async () => {
      firstDecode.resolve({ close: firstClose, height: 100, width: 100 })
      await firstDecode.promise
    })
    await waitFor(() => expect(firstClose).toHaveBeenCalledTimes(1))

    expect(secondClose).toHaveBeenCalledTimes(1)
    expect(createObjectURL).toHaveBeenCalledTimes(1)
    expect(createObjectURL).toHaveBeenCalledWith(secondFile)
    expect(
      screen.queryByRole('img', { name: 'Local preview of first.png' }),
    ).toBeNull()
  })

  it('does not create an artwork URL when a pending decode finishes after unmount', async () => {
    const pendingDecode = deferred<BitmapStub>()
    const close = vi.fn()
    const createImageBitmap = vi.fn(() => pendingDecode.promise)
    vi.stubGlobal('createImageBitmap', createImageBitmap)
    const { unmount } = render(<PlacementStudioPage />)

    fireEvent.click(screen.getByRole('radio', { name: 'Image / icon' }))
    fireEvent.change(screen.getByLabelText(/Choose local artwork/i), {
      target: {
        files: [new File([pngSignature], 'pending.png', { type: 'image/png' })],
      },
    })
    await waitFor(() => expect(createImageBitmap).toHaveBeenCalledTimes(1))

    unmount()
    await act(async () => {
      pendingDecode.resolve({ close, height: 100, width: 100 })
      await pendingDecode.promise
    })

    expect(close).toHaveBeenCalledTimes(1)
    expect(createObjectURL).not.toHaveBeenCalled()
  })

  it('revokes a superseded candidate preview and the final preview on unmount', async () => {
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => ({ close: vi.fn(), height: 180, width: 320 })),
    )
    const { unmount } = render(<PlacementStudioPage />)

    fireEvent.click(screen.getByRole('radio', { name: 'Image / icon' }))
    const artworkInput = screen.getByLabelText(/Choose local artwork/i)
    const firstFile = new File([pngSignature], 'first.png', {
      type: 'image/png',
    })
    const secondFile = new File([jpegSignature], 'second.jpg', {
      type: 'image/jpeg',
    })

    fireEvent.change(artworkInput, { target: { files: [firstFile] } })
    await screen.findByRole('img', { name: 'Local preview of first.png' })
    fireEvent.change(artworkInput, { target: { files: [secondFile] } })
    expect(
      await screen.findByRole('img', { name: 'Local preview of second.jpg' }),
    ).toHaveAttribute('src', 'blob:placement-artwork-2')

    expect(revokeObjectURL).toHaveBeenCalledTimes(1)
    expect(revokeObjectURL).toHaveBeenLastCalledWith('blob:placement-artwork-1')

    unmount()
    expect(revokeObjectURL).toHaveBeenCalledTimes(2)
    expect(revokeObjectURL).toHaveBeenLastCalledWith('blob:placement-artwork-2')
  })

  it('revokes a deleted placement URL and rematerializes it for undo', async () => {
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => ({ close: vi.fn(), height: 180, width: 320 })),
    )
    const { unmount } = render(<PlacementStudioPage />)

    fireEvent.click(screen.getByRole('radio', { name: 'Image / icon' }))
    const file = new File([pngSignature], 'artwork.png', { type: 'image/png' })
    fireEvent.change(screen.getByLabelText(/Choose local artwork/i), {
      target: { files: [file] },
    })
    await screen.findByRole('img', { name: 'Local preview of artwork.png' })

    fireEvent.click(screen.getByRole('button', { name: 'Add to proposal' }))
    expect(await screen.findByAltText('Placement proposal-1')).toHaveAttribute(
      'src',
      'blob:placement-artwork-2',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Delete selected' }))
    expect(screen.queryByAltText('Placement proposal-1')).toBeNull()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:placement-artwork-2')

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(await screen.findByAltText('Placement proposal-1')).toHaveAttribute(
      'src',
      'blob:placement-artwork-3',
    )
    expect(createObjectURL).toHaveBeenNthCalledWith(3, file)

    unmount()
    expect(revokeObjectURL.mock.calls.map(([url]) => url)).toEqual([
      'blob:placement-artwork-2',
      'blob:placement-artwork-1',
      'blob:placement-artwork-3',
    ])
  })

  it('releases image blobs that are no longer reachable from bounded history', () => {
    const retained = new Blob(['retained'])
    const released = new Blob(['released'])
    const blobs = new Map([
      ['retained', retained],
      ['released', released],
    ])
    const placement = {
      content: 'blob:retained',
      durationMonths: 12,
      height: 0.2,
      id: 'retained',
      kind: 'image',
      panel: 'driver-front-door',
      rotationDegrees: 0,
      surface: 'driver-side',
      term: '12-month',
      width: 0.2,
      x: 0.5,
      y: 0.5,
    } as const satisfies Placement

    pruneUnreachablePlacementArtworkBlobs(blobs, {
      past: [],
      present: [placement],
      future: [],
    })

    expect(blobs.get('retained')).toBe(retained)
    expect(blobs.has('released')).toBe(false)
  })
})
