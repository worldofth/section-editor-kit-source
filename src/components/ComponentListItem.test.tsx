import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ComponentListItem } from './ComponentListItem'
import type { SectionConfig } from '@/types'

describe('ComponentListItem', () => {
  const mockConfig: SectionConfig = {
    label: 'Hero Section',
    handle: 'hero',
    category: 'Content',
    icon: 'Image',
    fields: [],
    description: 'A full-width hero banner with heading and CTA.',
  }

  it('renders the component label', () => {
    render(<ComponentListItem config={mockConfig} onSelect={() => {}} />)

    expect(screen.getByText('Hero Section')).toBeInTheDocument()
  })

  it('renders the category badge', () => {
    render(<ComponentListItem config={mockConfig} onSelect={() => {}} />)

    const badge = screen.getByText('Content')
    expect(badge).toBeInTheDocument()
    expect(badge).toHaveClass('text-xs', 'text-muted-foreground', 'bg-muted', 'px-2', 'py-0.5', 'rounded-full')
  })

  it('renders the description text', () => {
    render(<ComponentListItem config={mockConfig} onSelect={() => {}} />)

    expect(screen.getByText('A full-width hero banner with heading and CTA.')).toBeInTheDocument()
  })

  it('does not render description when absent', () => {
    const configWithoutDesc: SectionConfig = {
      ...mockConfig,
      description: undefined,
    }

    render(<ComponentListItem config={configWithoutDesc} onSelect={() => {}} />)

    expect(screen.queryByText('A full-width hero banner with heading and CTA.')).not.toBeInTheDocument()
  })

  it('renders as a button', () => {
    render(<ComponentListItem config={mockConfig} onSelect={() => {}} />)

    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('calls onSelect when clicked', async () => {
    const user = userEvent.setup()
    const handleSelect = vi.fn()

    render(<ComponentListItem config={mockConfig} onSelect={handleSelect} />)

    await user.click(screen.getByRole('button'))

    expect(handleSelect).toHaveBeenCalledTimes(1)
  })

  it('has accessible label including component name', () => {
    render(<ComponentListItem config={mockConfig} onSelect={() => {}} />)

    expect(screen.getByRole('button', { name: /add hero section/i })).toBeInTheDocument()
  })

  it('renders with specified icon at 64x64', () => {
    const configNoImage: SectionConfig = {
      ...mockConfig,
      image: undefined,
    }

    render(<ComponentListItem config={configNoImage} onSelect={() => {}} />)

    const icon = document.querySelector('.lucide-image')
    expect(icon).toBeInTheDocument()
    expect(icon).toHaveClass('h-16', 'w-16')
  })

  it('renders fallback icon when none specified', () => {
    const configWithoutIcon: SectionConfig = {
      ...mockConfig,
      icon: undefined,
      image: undefined,
    }

    render(<ComponentListItem config={configWithoutIcon} onSelect={() => {}} />)

    expect(document.querySelector('.lucide-box')).toBeInTheDocument()
  })

  describe('image rendering', () => {
    const configWithImage: SectionConfig = {
      ...mockConfig,
      image: '/images/hero-thumbnail.png',
    }

    it('renders an image when config.image is present', () => {
      render(<ComponentListItem config={configWithImage} onSelect={() => {}} />)

      const img = screen.getByRole('img')
      expect(img).toBeInTheDocument()
      expect(img).toHaveAttribute('src', '/images/hero-thumbnail.png')
    })

    it('sets alt text to the section label', () => {
      render(<ComponentListItem config={configWithImage} onSelect={() => {}} />)

      const img = screen.getByRole('img')
      expect(img).toHaveAttribute('alt', 'Hero Section')
    })

    it('applies object-contain class to the image', () => {
      render(<ComponentListItem config={configWithImage} onSelect={() => {}} />)

      const img = screen.getByRole('img')
      expect(img).toHaveClass('object-contain')
    })

    it('does not render a Lucide icon when image is present', () => {
      render(<ComponentListItem config={configWithImage} onSelect={() => {}} />)

      expect(document.querySelector('.lucide-image')).not.toBeInTheDocument()
      expect(document.querySelector('.lucide-box')).not.toBeInTheDocument()
    })

    it('calls onImageHover with image src on mouseenter of container', async () => {
      const user = userEvent.setup()
      const handleImageHover = vi.fn()

      render(
        <ComponentListItem
          config={configWithImage}
          onSelect={() => {}}
          onImageHover={handleImageHover}
        />
      )

      const img = screen.getByRole('img')
      // Hover the container div, not the img itself
      await user.hover(img.parentElement!)

      expect(handleImageHover).toHaveBeenCalledWith('/images/hero-thumbnail.png')
    })

    it('calls onImageLeave on mouseleave of container', async () => {
      const user = userEvent.setup()
      const handleImageLeave = vi.fn()

      render(
        <ComponentListItem
          config={configWithImage}
          onSelect={() => {}}
          onImageLeave={handleImageLeave}
        />
      )

      const img = screen.getByRole('img')
      // Hover/unhover the container div, not the img itself
      await user.hover(img.parentElement!)
      await user.unhover(img.parentElement!)

      expect(handleImageLeave).toHaveBeenCalled()
    })

    it('does not call hover callbacks when no image is present', async () => {
      const user = userEvent.setup()
      const handleImageHover = vi.fn()
      const handleImageLeave = vi.fn()

      render(
        <ComponentListItem
          config={mockConfig}
          onSelect={() => {}}
          onImageHover={handleImageHover}
          onImageLeave={handleImageLeave}
        />
      )

      const button = screen.getByRole('button')
      await user.hover(button)
      await user.unhover(button)

      expect(handleImageHover).not.toHaveBeenCalled()
      expect(handleImageLeave).not.toHaveBeenCalled()
    })
  })
})
