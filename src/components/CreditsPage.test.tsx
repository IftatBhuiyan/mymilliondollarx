import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CAMPAIGN_HASH, CREDITS_HASH, STUDIO_HASH } from '../routes'
import { CreditsPage } from './CreditsPage'
import { SiteFooter } from './SiteFooter'

describe('CreditsPage', () => {
  it('provides complete model attribution, modification, and status details', () => {
    render(<CreditsPage />)

    const main = screen.getByRole('main')
    const heading = screen.getByRole('heading', { level: 1, name: 'Credits' })

    expect(main).toHaveAttribute('id', 'main-content')
    expect(heading).toHaveFocus()
    expect(
      screen.getByRole('link', { name: 'Back to campaign' }),
    ).toHaveAttribute('href', CAMPAIGN_HASH)
    expect(
      screen.getByRole('link', { name: /BIG FAN 3D '92 NICE MODELS/ }),
    ).toHaveAttribute('href', 'https://sketchfab.com/Number1FanGuy98')
    expect(
      screen.getByRole('link', {
        name: 'original Part 1 model on Sketchfab',
      }),
    ).toHaveAttribute(
      'href',
      'https://sketchfab.com/3d-models/tesla-model-x-part-1-b69c8d8f607e4822b93eaf277bd36588',
    )
    expect(
      screen.getByRole('link', {
        name: 'original Part 2 model on Sketchfab',
      }),
    ).toHaveAttribute(
      'href',
      'https://sketchfab.com/3d-models/tesla-model-x-part-2-6909a6bd5948474a9832482fbc38c47a',
    )
    expect(
      screen.getByRole('link', {
        name: /Creative Commons Attribution 4\.0 International license/,
      }),
    ).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/')
    expect(
      screen.getByText(/Part 1 provides the closed-door view/),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/native GLB revisions converted by Sketchfab/),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/duplicate windshield geometry were removed/),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Placement inventory has not been mapped/),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/not affiliated with, sponsored by, authorized by/),
    ).toBeInTheDocument()
  })
})

describe('SiteFooter', () => {
  it('exposes the hash navigation and identifies the current page', () => {
    const { rerender } = render(<SiteFooter currentPage="campaign" />)

    expect(
      screen.getByRole('navigation', { name: 'Project information' }),
    ).toBeInTheDocument()

    const campaign = screen.getByRole('link', { name: 'Campaign' })
    const studio = screen.getByRole('link', { name: 'Placement Studio' })
    const credits = screen.getByRole('link', { name: 'Credits' })

    expect(campaign).toHaveAttribute('href', CAMPAIGN_HASH)
    expect(campaign).toHaveAttribute('aria-current', 'page')
    expect(studio).toHaveAttribute('href', STUDIO_HASH)
    expect(studio).not.toHaveAttribute('aria-current')
    expect(credits).toHaveAttribute('href', CREDITS_HASH)
    expect(credits).not.toHaveAttribute('aria-current')

    rerender(<SiteFooter currentPage="studio" />)

    expect(campaign).not.toHaveAttribute('aria-current')
    expect(studio).toHaveAttribute('aria-current', 'page')
    expect(credits).not.toHaveAttribute('aria-current')

    rerender(<SiteFooter currentPage="credits" />)

    expect(campaign).not.toHaveAttribute('aria-current')
    expect(studio).not.toHaveAttribute('aria-current')
    expect(credits).toHaveAttribute('aria-current', 'page')
  })
})
