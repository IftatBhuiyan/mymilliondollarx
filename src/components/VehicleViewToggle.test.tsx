import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { VehicleViewToggle } from './VehicleViewToggle'

describe('VehicleViewToggle', () => {
  it('exposes the selected view and requests only a different view', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<VehicleViewToggle value="open" onChange={onChange} />)

    const group = screen.getByRole('group', { name: 'Vehicle view' })
    const open = screen.getByRole('button', { name: 'Doors open' })
    const closed = screen.getByRole('button', { name: 'Doors closed' })

    expect(group).toContainElement(open)
    expect(open).toHaveAttribute('aria-pressed', 'true')
    expect(closed).toHaveAttribute('aria-pressed', 'false')

    await user.click(open)
    expect(onChange).not.toHaveBeenCalled()

    await user.click(closed)
    expect(onChange).toHaveBeenCalledOnce()
    expect(onChange).toHaveBeenCalledWith('closed')
  })
})
