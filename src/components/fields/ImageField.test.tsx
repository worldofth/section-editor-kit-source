import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ImageField } from './ImageField'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import type { SectionConfigField } from '@/types/index'

const imageConfig: SectionConfigField = {
  handle: 'image',
  label: 'Hero Image',
  type: 'image',
}

const imageConfigWithDescription: SectionConfigField = {
  ...imageConfig,
  description: 'Upload a hero image',
}

const defaultProps = {
  config: imageConfig,
  path: [0, 'image'] as (string | number)[],
  value: null as unknown,
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

const mockAttachment = {
  id: 42,
  url: 'https://example.com/photo.jpg',
  filename: 'photo.jpg',
  mime: 'image/jpeg',
  filesize: '250000',
  icon: 'https://example.com/icon.png',
  alt: 'A nice photo',
  thumbnail: 'https://example.com/photo-300x200.jpg',
}

const storedImageValue = {
  id: 42,
  url: 'https://example.com/photo.jpg',
  alt: 'A nice photo',
  thumbnail: 'https://example.com/photo-300x200.jpg',
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('ImageField', () => {
  it('renders label and description', () => {
    render(
      <TestCmsProvider>
        <ImageField {...defaultProps} config={imageConfigWithDescription} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Hero Image')).toBeInTheDocument()
    expect(screen.getByText('Upload a hero image')).toBeInTheDocument()
  })

  it('renders "Select Image" button when CMS is available and user has upload_files capability', () => {
    render(
      <TestCmsProvider
        openMediaPicker={vi.fn()}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <ImageField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByRole('button', { name: 'Select Image' })).toBeInTheDocument()
  })

  it('clicking "Select Image" calls openMediaPicker with correct config', async () => {
    const mockOpenMediaPicker = vi.fn().mockResolvedValue(mockAttachment)
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={mockOpenMediaPicker}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <ImageField {...defaultProps} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Select Image' }))

    expect(mockOpenMediaPicker).toHaveBeenCalledWith({
      title: 'Select an Image',
      type: 'image',
      multiple: false,
      buttonText: 'Use this image',
    })
  })

  it('renders thumbnail after selection and calls onChange with object', async () => {
    const mockOpenMediaPicker = vi.fn().mockResolvedValue(mockAttachment)
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={mockOpenMediaPicker}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <ImageField {...defaultProps} onChange={onChange} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Select Image' }))

    await waitFor(() => {
      expect(onChange).toHaveBeenCalled()
    })

    expect(onChange.mock.calls[0][0]).toEqual({
      id: 42,
      url: 'https://example.com/photo.jpg',
      alt: 'A nice photo',
      thumbnail: 'https://example.com/photo-300x200.jpg',
    })

    const img = screen.getByRole('img')
    expect(img).toHaveAttribute('src', 'https://example.com/photo-300x200.jpg')
    expect(img).toHaveAttribute('alt', 'A nice photo')
  })

  it('"Remove" clears value and calls onChange with null', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={vi.fn()}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <ImageField {...defaultProps} onChange={onChange} value={storedImageValue} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Remove' }))

    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('shows placeholder text and no select button when available.media is false', () => {
    render(
      <TestCmsProvider
        available={{ media: false }}
        capabilities={{ upload_files: true }}
      >
        <ImageField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('No image selected')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Select Image' })).not.toBeInTheDocument()
  })

  it('shows placeholder text and no select button when upload_files is false', () => {
    render(
      <TestCmsProvider
        openMediaPicker={vi.fn()}
        available={{ media: true }}
        capabilities={{ upload_files: false }}
      >
        <ImageField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('No image selected')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Select Image' })).not.toBeInTheDocument()
  })

  it('renders thumbnail preview from stored object value', () => {
    render(
      <TestCmsProvider>
        <ImageField {...defaultProps} value={storedImageValue} />
      </TestCmsProvider>,
    )
    const img = screen.getByRole('img')
    expect(img).toHaveAttribute('src', 'https://example.com/photo-300x200.jpg')
    expect(img).toHaveAttribute('alt', 'A nice photo')
  })

  it('handles null value with defaults', () => {
    render(
      <TestCmsProvider>
        <ImageField {...defaultProps} value={null} />
      </TestCmsProvider>,
    )
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('handles non-object value with defaults', () => {
    render(
      <TestCmsProvider>
        <ImageField {...defaultProps} value="not-an-object" />
      </TestCmsProvider>,
    )
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('"Change" button calls openMediaPicker again', async () => {
    const mockOpenMediaPicker = vi.fn().mockResolvedValue(mockAttachment)
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={mockOpenMediaPicker}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <ImageField {...defaultProps} value={storedImageValue} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Change' }))

    expect(mockOpenMediaPicker).toHaveBeenCalledWith({
      title: 'Select an Image',
      type: 'image',
      multiple: false,
      buttonText: 'Use this image',
    })
  })

  it('renders field errors via FieldErrors component', () => {
    const errors = [
      { fieldPath: [0, 'image'], message: 'Image is required', rule: 'required' as const },
    ]
    render(
      <TestCmsProvider>
        <ImageField {...defaultProps} errors={errors} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Image is required')).toBeInTheDocument()
  })

  it('uses provided thumbnail from attachment', async () => {
    const attachmentWithFullThumb = {
      ...mockAttachment,
      thumbnail: 'https://example.com/photo-full.jpg',
    }
    const mockOpenMediaPicker = vi.fn().mockResolvedValue(attachmentWithFullThumb)
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={mockOpenMediaPicker}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <ImageField {...defaultProps} onChange={onChange} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Select Image' }))

    await waitFor(() => {
      expect(onChange).toHaveBeenCalled()
    })

    expect(onChange.mock.calls[0][0].thumbnail).toBe('https://example.com/photo-full.jpg')
  })

  it('falls back to url when thumbnail is not provided', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { thumbnail, ...attachmentNoThumb } = mockAttachment
    const mockOpenMediaPicker = vi.fn().mockResolvedValue(attachmentNoThumb)
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={mockOpenMediaPicker}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <ImageField {...defaultProps} onChange={onChange} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Select Image' }))

    await waitFor(() => {
      expect(onChange).toHaveBeenCalled()
    })

    expect(onChange.mock.calls[0][0].thumbnail).toBe('https://example.com/photo.jpg')
  })

  it('shows thumbnail from stored object in disabled mode (no CMS)', () => {
    render(
      <TestCmsProvider
        available={{ media: false }}
        capabilities={{ upload_files: false }}
      >
        <ImageField {...defaultProps} value={storedImageValue} />
      </TestCmsProvider>,
    )
    const img = screen.getByRole('img')
    expect(img).toHaveAttribute('src', 'https://example.com/photo-300x200.jpg')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
