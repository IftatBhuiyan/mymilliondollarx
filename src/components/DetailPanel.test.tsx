import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  DetailPanel,
  type PanelMode,
  type PanelStoryEpisode,
  type PanelZone,
} from './DetailPanel'

const availableZone: PanelZone = {
  id: 'zone-07',
  number: 7,
  status: 'available',
  roadPixels: 25,
  price: 25_000,
  location: 'Front passenger door',
}

const installedZone: PanelZone = {
  id: 'zone-03',
  number: 3,
  status: 'installed',
  roadPixels: 17,
  price: 17_000,
  location: 'Rear passenger door',
  sponsor: {
    name: 'ACR PARTNERS',
    paidAmount: 17_000,
    description: 'The first front-runner on the Million Dollar Model X.',
    installedMonth: 'Aug 2026',
    proofVerified: true,
    website: 'https://example.com/sponsor',
  },
}

const episodes: readonly PanelStoryEpisode[] = [
  {
    id: 'episode-0',
    number: 0,
    title: 'WHY THIS MODEL X?',
    body: 'This prototype explores how one privately owned Model X could become a finite map of 1,000 road pixels, paired with sponsor stories and placement proof.',
  },
]

function InquiryHarness() {
  const [mode, setMode] = useState<PanelMode>('inquiry')

  return (
    <>
      <DetailPanel
        mode={mode}
        zone={availableZone}
        onRequestClose={() => setMode('closed')}
        onRequestBack={() =>
          setMode(mode === 'confirmation' ? 'inquiry' : 'closed')
        }
        onRequestInquiry={() => setMode('inquiry')}
        onInquiryReady={() => setMode('confirmation')}
      />
      <output data-testid="panel-mode">{mode}</output>
    </>
  )
}

describe('DetailPanel', () => {
  it('validates the local inquiry, confirms without transmitting, and clears values on back', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    render(<InquiryHarness />)

    await user.click(screen.getByRole('button', { name: 'Submit inquiry' }))

    expect(screen.getByText('Enter your name.')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email.')).toBeInTheDocument()
    expect(screen.getByText('Enter a brand or company.')).toBeInTheDocument()
    expect(
      screen.getByText('Describe the proposed artwork or message.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveFocus()

    await user.type(screen.getByLabelText('Name'), 'Ada Driver')
    await user.type(screen.getByLabelText('Email'), 'ada@example.com')
    await user.type(screen.getByLabelText('Brand or company'), 'Road Pixel Co')
    await user.type(
      screen.getByLabelText('Website (optional)'),
      'https://example.com',
    )
    await user.type(
      screen.getByLabelText('Proposed artwork or message'),
      'A verified door placement.',
    )
    await user.click(screen.getByRole('button', { name: 'Submit inquiry' }))

    expect(
      screen.getByRole('heading', { name: 'Inquiry ready' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'This prototype did not send or save your information. No payment was taken.',
      ),
    ).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()

    await user.keyboard('{Escape}')

    expect(screen.getByTestId('panel-mode')).toHaveTextContent('inquiry')
    expect(screen.getByLabelText('Name')).toHaveValue('')
    expect(screen.getByLabelText('Email')).toHaveValue('')
    expect(screen.getByLabelText('Brand or company')).toHaveValue('')
    expect(screen.getByLabelText('Website (optional)')).toHaveValue('')
    expect(screen.getByLabelText('Proposed artwork or message')).toHaveValue('')
    vi.unstubAllGlobals()
  })

  it('renders sponsor proof and only a validated HTTPS destination', () => {
    const { rerender } = render(
      <DetailPanel
        mode="installed"
        zone={installedZone}
        onRequestClose={vi.fn()}
        onRequestBack={vi.fn()}
        onRequestInquiry={vi.fn()}
        onInquiryReady={vi.fn()}
      />,
    )

    const destination = screen.getByRole('link', {
      name: 'Visit ACR PARTNERS (opens in a new tab)',
    })
    expect(destination).toHaveAttribute('href', 'https://example.com/sponsor')
    expect(destination).toHaveAttribute('rel', 'noopener noreferrer sponsored')
    expect(screen.getByText('Proof verified')).toBeInTheDocument()

    rerender(
      <DetailPanel
        mode="installed"
        zone={{
          ...installedZone,
          sponsor: {
            ...installedZone.sponsor!,
            website: 'http://example.com/sponsor',
          },
        }}
        onRequestClose={vi.fn()}
        onRequestBack={vi.fn()}
        onRequestInquiry={vi.fn()}
        onInquiryReady={vi.fn()}
      />,
    )

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('shows the approved Episode 0 story copy without inventing an unavailable watch action', () => {
    render(
      <DetailPanel
        mode="story"
        zone={null}
        episodes={episodes}
        onRequestClose={vi.fn()}
        onRequestBack={vi.fn()}
        onRequestInquiry={vi.fn()}
        onInquiryReady={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('heading', { name: 'Start the story' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Episode 0 of 1')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'WHY THIS MODEL X?' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Watch' }),
    ).not.toBeInTheDocument()
  })
})
