import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { SocialContactRail } from './SocialContactRail'

afterEach(cleanup)

describe('SocialContactRail', () => {
  it('links to each social profile with safe new-tab behavior', () => {
    render(<SocialContactRail />)

    const rail = screen.getByRole('navigation', {
      name: 'Social and contact links',
    })
    const socialLinks = [
      {
        name: 'Follow Iftat Bhuiyan on TikTok',
        href: 'https://www.tiktok.com/@iftat_',
        title: 'TikTok',
      },
      {
        name: 'Follow Iftat Bhuiyan on Instagram',
        href: 'https://www.instagram.com/iftatbhuiyan/',
        title: 'Instagram',
      },
      {
        name: 'Follow Iftat Bhuiyan on X',
        href: 'https://x.com/IftatBhuiyan',
        title: 'X',
      },
    ]

    for (const socialLink of socialLinks) {
      const link = within(rail).getByRole('link', { name: socialLink.name })

      expect(link).toHaveAttribute('href', socialLink.href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      expect(link).toHaveAttribute('title', socialLink.title)
    }
  })

  it('provides an in-context email action', () => {
    render(<SocialContactRail />)

    const emailLink = screen.getByRole('link', { name: 'Email Iftat Bhuiyan' })

    expect(emailLink).toHaveAttribute(
      'href',
      'mailto:iftatbhuiyan100@gmail.com',
    )
    expect(emailLink).toHaveAttribute('title', 'Email Iftat Bhuiyan')
    expect(emailLink).not.toHaveAttribute('target')
    expect(emailLink).not.toHaveAttribute('rel')
  })
})
