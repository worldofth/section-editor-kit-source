import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { toast } from 'sonner'
import { Toaster } from './sonner'
import { PortalContainerProvider } from '@/contexts/PortalContainerContext'

describe('Toaster', () => {
  it('renders without throwing', () => {
    expect(() =>
      render(
        <PortalContainerProvider container={undefined}>
          <Toaster />
        </PortalContainerProvider>
      )
    ).not.toThrow()
  })

  it('shows toast message in the DOM after toast.success is called', async () => {
    render(
      <PortalContainerProvider container={undefined}>
        <Toaster />
      </PortalContainerProvider>
    )

    toast.success('test message')

    expect(await screen.findByText('test message')).toBeInTheDocument()
  })
})
