import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  LocalArtworkError,
  MAX_LOCAL_ARTWORK_BYTES,
  decodeLocalArtwork,
} from './localArtwork'
import {
  artworkBytesForType,
  jpegSignature,
  pngSignature,
} from '../test/artworkFixtures'

describe('decodeLocalArtwork', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('decodes supported artwork without re-encoding its bytes', async () => {
    const close = vi.fn()
    const createImageBitmap = vi.fn(async () => ({
      close,
      height: 180,
      width: 320,
    }))
    vi.stubGlobal('createImageBitmap', createImageBitmap)
    const file = new File([pngSignature], 'brand.png', {
      type: 'image/png',
    })

    await expect(decodeLocalArtwork(file)).resolves.toEqual({
      blob: file,
      height: 180,
      name: 'brand.png',
      width: 320,
    })
    expect(createImageBitmap).toHaveBeenCalledWith(file, {
      imageOrientation: 'from-image',
    })
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('rejects decoded content whose signature does not match its declared type', async () => {
    const createImageBitmap = vi.fn()
    vi.stubGlobal('createImageBitmap', createImageBitmap)
    const disguisedJpeg = new File([jpegSignature], 'brand.png', {
      type: 'image/png',
    })

    await expect(decodeLocalArtwork(disguisedJpeg)).rejects.toThrow(
      'contents do not match',
    )
    expect(createImageBitmap).not.toHaveBeenCalled()
  })

  it('rejects extension and MIME mismatches before decoding', async () => {
    const createImageBitmap = vi.fn()
    vi.stubGlobal('createImageBitmap', createImageBitmap)

    for (const file of [
      new File(['png'], 'brand.jpg', { type: 'image/png' }),
      new File(['jpeg'], 'brand.webp', { type: 'image/jpeg' }),
      new File(['webp'], 'brand.png', { type: 'image/webp' }),
      new File(['gif'], 'brand.gif', { type: 'image/png' }),
      new File(['unknown'], 'brand.png', { type: '' }),
    ]) {
      await expect(decodeLocalArtwork(file)).rejects.toEqual(
        new LocalArtworkError(
          'Choose a PNG, JPEG, or WebP image whose file type matches its extension.',
        ),
      )
    }
    expect(createImageBitmap).not.toHaveBeenCalled()
  })

  it.each([
    ['logo.PNG', 'image/png'],
    ['photo.jpg', 'image/jpeg'],
    ['photo.JPEG', 'image/jpeg'],
    ['badge.WebP', 'image/webp'],
  ])('accepts the matched %s and %s pair', async (name, type) => {
    const close = vi.fn()
    const createImageBitmap = vi.fn(async () => ({
      close,
      height: 256,
      width: 512,
    }))
    vi.stubGlobal('createImageBitmap', createImageBitmap)
    const file = new File([artworkBytesForType(type)], name, { type })

    await expect(decodeLocalArtwork(file)).resolves.toMatchObject({
      blob: file,
      height: 256,
      name,
      width: 512,
    })
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('rejects oversized and undecodable artwork', async () => {
    const oversized = new File(
      [new Uint8Array(MAX_LOCAL_ARTWORK_BYTES + 1)],
      'huge.webp',
      { type: 'image/webp' },
    )
    await expect(decodeLocalArtwork(oversized)).rejects.toThrow('5 MB')

    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => Promise.reject()),
    )
    const corrupt = new File([jpegSignature], 'broken.jpeg', {
      type: 'image/jpeg',
    })
    await expect(decodeLocalArtwork(corrupt)).rejects.toThrow(
      'could not be decoded',
    )
  })

  it.each([
    [0, 120],
    [320, 0],
  ])(
    'rejects decoded artwork without drawable dimensions (%d x %d)',
    async (width, height) => {
      const close = vi.fn()
      vi.stubGlobal(
        'createImageBitmap',
        vi.fn(async () => ({ close, height, width })),
      )

      await expect(
        decodeLocalArtwork(
          new File([pngSignature], 'empty.png', {
            type: 'image/png',
          }),
        ),
      ).rejects.toThrow('could not be decoded')
      expect(close).toHaveBeenCalledTimes(1)
    },
  )
})
