import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ComponentGridItem } from './ComponentGridItem'
import type { SectionConfig } from '@/types'

describe('ComponentGridItem', () => {
  const mockConfig: SectionConfig = {
    label: 'Hero Section',
    handle: 'hero',
    category: 'Content',
    icon: 'Image',
    fields: [],
  }

  it('renders the component label', () => {
    render(<ComponentGridItem config={mockConfig} onSelect={() => {}} />)

    expect(screen.getByText('Hero Section')).toBeInTheDocument()
  })

  it('renders the category badge', () => {
    render(<ComponentGridItem config={mockConfig} onSelect={() => {}} />)

    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('renders as a button', () => {
    render(<ComponentGridItem config={mockConfig} onSelect={() => {}} />)

    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('calls onSelect when clicked', async () => {
    const user = userEvent.setup()
    const handleSelect = vi.fn()

    render(<ComponentGridItem config={mockConfig} onSelect={handleSelect} />)

    await user.click(screen.getByRole('button'))

    expect(handleSelect).toHaveBeenCalledTimes(1)
  })

  it('has accessible label including component name', () => {
    render(<ComponentGridItem config={mockConfig} onSelect={() => {}} />)

    expect(screen.getByRole('button', { name: /add hero section/i })).toBeInTheDocument()
  })

  it('renders with specified icon', () => {
    render(<ComponentGridItem config={mockConfig} onSelect={() => {}} />)

    // The Image icon from lucide-react
    expect(document.querySelector('.lucide-image')).toBeInTheDocument()
  })

  it('renders fallback icon when none specified', () => {
    const configWithoutIcon: SectionConfig = {
      ...mockConfig,
      icon: undefined,
    }

    render(<ComponentGridItem config={configWithoutIcon} onSelect={() => {}} />)

    // Falls back to Box icon
    expect(document.querySelector('.lucide-box')).toBeInTheDocument()
  })

  it('renders fallback icon for unknown icon name', () => {
    const configWithBadIcon: SectionConfig = {
      ...mockConfig,
      icon: 'NonExistentIcon',
    }

    render(<ComponentGridItem config={configWithBadIcon} onSelect={() => {}} />)

    // Falls back to Box icon when icon name not found in lucide-react
    expect(document.querySelector('.lucide-box')).toBeInTheDocument()
  })

  it('has proper styling classes for hover state', () => {
    render(<ComponentGridItem config={mockConfig} onSelect={() => {}} />)

    const button = screen.getByRole('button')
    expect(button).toHaveClass('hover:bg-accent')
  })

  it('has proper focus styling', () => {
    render(<ComponentGridItem config={mockConfig} onSelect={() => {}} />)

    const button = screen.getByRole('button')
    expect(button).toHaveClass('focus-visible:ring-2')
  })

  describe('image rendering', () => {
    const configWithImage: SectionConfig = {
      ...mockConfig,
      image: '/images/hero-thumbnail.png',
    }

    it('renders an image when config.image is present', () => {
      render(<ComponentGridItem config={configWithImage} onSelect={() => {}} />)

      const img = screen.getByRole('img')
      expect(img).toBeInTheDocument()
      expect(img).toHaveAttribute('src', '/images/hero-thumbnail.png')
    })

    it('sets alt text to the section label', () => {
      render(<ComponentGridItem config={configWithImage} onSelect={() => {}} />)

      const img = screen.getByRole('img')
      expect(img).toHaveAttribute('alt', 'Hero Section')
    })

    it('applies correct sizing and object-fit classes to the image', () => {
      render(<ComponentGridItem config={configWithImage} onSelect={() => {}} />)

      const img = screen.getByRole('img')
      expect(img).toHaveClass('h-8', 'w-8', 'object-contain')
    })

    it('does not render a Lucide icon when image is present', () => {
      render(<ComponentGridItem config={configWithImage} onSelect={() => {}} />)

      expect(document.querySelector('.lucide-image')).not.toBeInTheDocument()
      expect(document.querySelector('.lucide-box')).not.toBeInTheDocument()
    })

    it('falls back to icon when config.image is absent', () => {
      render(<ComponentGridItem config={mockConfig} onSelect={() => {}} />)

      expect(screen.queryByRole('img')).not.toBeInTheDocument()
      expect(document.querySelector('.lucide-image')).toBeInTheDocument()
    })

    it('calls onImageHover with image src on mouseenter of container', async () => {
      const user = userEvent.setup()
      const handleImageHover = vi.fn()

      render(
        <ComponentGridItem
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
        <ComponentGridItem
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
        <ComponentGridItem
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
