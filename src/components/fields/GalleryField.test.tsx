import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GalleryField } from './GalleryField'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import type { SectionConfigField } from '@/types/index'

const galleryConfig: SectionConfigField = {
  handle: 'gallery',
  label: 'Gallery',
  type: 'gallery',
}

const galleryConfigWithDescription: SectionConfigField = {
  ...galleryConfig,
  description: 'Select gallery images',
}

const galleryConfigWithMax: SectionConfigField = {
  handle: 'gallery',
  label: 'Gallery',
  type: 'gallery',
  options: { max: 3 },
}

const defaultProps = {
  config: galleryConfig,
  path: [0, 'gallery'] as (string | number)[],
  value: null as unknown,
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

const mockAttachments = [
  {
    id: 1,
    url: 'https://example.com/img1.jpg',
    alt: 'Image 1',
    thumbnail: 'https://example.com/img1-300x200.jpg',
  },
  {
    id: 2,
    url: 'https://example.com/img2.jpg',
    alt: 'Image 2',
    thumbnail: 'https://example.com/img2.jpg',
  },
]

const storedGalleryValue = [
  { id: 1, url: 'https://example.com/img1.jpg', alt: 'Image 1', thumbnail: 'https://example.com/img1-300x200.jpg' },
  { id: 2, url: 'https://example.com/img2.jpg', alt: 'Image 2', thumbnail: 'https://example.com/img2.jpg' },
]

beforeEach(() => {
  vi.clearAllMocks()
})

describe('GalleryField', () => {
  it('renders label and description', () => {
    render(
      <TestCmsProvider>
        <GalleryField {...defaultProps} config={galleryConfigWithDescription} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Gallery')).toBeInTheDocument()
    expect(screen.getByText('Select gallery images')).toBeInTheDocument()
  })

  it('renders thumbnails for stored images', () => {
    render(
      <TestCmsProvider>
        <GalleryField {...defaultProps} value={storedGalleryValue} />
      </TestCmsProvider>,
    )
    const images = screen.getAllByRole('img')
    expect(images).toHaveLength(2)
    expect(images[0]).toHaveAttribute('src', 'https://example.com/img1-300x200.jpg')
    expect(images[0]).toHaveAttribute('alt', 'Image 1')
    expect(images[1]).toHaveAttribute('src', 'https://example.com/img2.jpg')
    expect(images[1]).toHaveAttribute('alt', 'Image 2')
  })

  it('"Add Images" button opens picker in multi mode', async () => {
    const mockOpenMediaPicker = vi.fn().mockResolvedValue(mockAttachments)
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={mockOpenMediaPicker}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <GalleryField {...defaultProps} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Add Images' }))

    expect(mockOpenMediaPicker).toHaveBeenCalledWith({
      title: 'Select Images',
      type: 'image',
      multiple: true,
      buttonText: 'Add to gallery',
    })
  })

  it('appends selected images and calls onChange with object array', async () => {
    const mockOpenMediaPicker = vi.fn().mockResolvedValue(mockAttachments)
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={mockOpenMediaPicker}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <GalleryField {...defaultProps} onChange={onChange} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Add Images' }))

    await waitFor(() => {
      expect(onChange).toHaveBeenCalled()
    })

    const calledValue = onChange.mock.calls[0][0]
    expect(calledValue).toHaveLength(2)
    expect(calledValue[0]).toEqual({
      id: 1,
      url: 'https://example.com/img1.jpg',
      alt: 'Image 1',
      thumbnail: 'https://example.com/img1-300x200.jpg',
    })
    expect(calledValue[1]).toEqual({
      id: 2,
      url: 'https://example.com/img2.jpg',
      alt: 'Image 2',
      thumbnail: 'https://example.com/img2.jpg',
    })
  })

  it('remove button removes specific image', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={vi.fn()}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <GalleryField {...defaultProps} onChange={onChange} value={storedGalleryValue} />
      </TestCmsProvider>,
    )

    const removeButtons = screen.getAllByRole('button', { name: /Remove image/ })
    expect(removeButtons).toHaveLength(2)

    await user.click(removeButtons[0])

    await waitFor(() => {
      expect(onChange).toHaveBeenCalled()
    })

    const calledValue = onChange.mock.calls[0][0]
    expect(calledValue).toHaveLength(1)
    expect(calledValue[0].id).toBe(2)
  })

  it('max limit disables add button', () => {
    const threeImages = [
      { id: 1, url: 'https://example.com/img1.jpg', alt: '', thumbnail: '' },
      { id: 2, url: 'https://example.com/img2.jpg', alt: '', thumbnail: '' },
      { id: 3, url: 'https://example.com/img3.jpg', alt: '', thumbnail: '' },
    ]

    render(
      <TestCmsProvider
        openMediaPicker={vi.fn()}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <GalleryField {...defaultProps} config={galleryConfigWithMax} value={threeImages} />
      </TestCmsProvider>,
    )

    const addButton = screen.getByRole('button', { name: 'Add Images' })
    expect(addButton).toBeDisabled()
  })

  it('max limit trims appended results', async () => {
    const existingImages = [
      { id: 10, url: 'https://example.com/existing.jpg', alt: 'Existing', thumbnail: '' },
      { id: 11, url: 'https://example.com/existing2.jpg', alt: 'Existing 2', thumbnail: '' },
    ]

    const mockOpenMediaPicker = vi.fn().mockResolvedValue(mockAttachments)
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={mockOpenMediaPicker}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <GalleryField {...defaultProps} config={galleryConfigWithMax} onChange={onChange} value={existingImages} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Add Images' }))

    await waitFor(() => {
      expect(onChange).toHaveBeenCalled()
    })

    const calledValue = onChange.mock.calls[0][0]
    expect(calledValue).toHaveLength(3)
    expect(calledValue[0].id).toBe(10)
    expect(calledValue[1].id).toBe(11)
    expect(calledValue[2].id).toBe(1)
  })

  it('disabled state when unavailable shows thumbnails if exist', () => {
    render(
      <TestCmsProvider
        available={{ media: false }}
        capabilities={{ upload_files: false }}
      >
        <GalleryField {...defaultProps} value={storedGalleryValue} />
      </TestCmsProvider>,
    )
    const images = screen.getAllByRole('img')
    expect(images).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Add Images' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Remove image/ })).not.toBeInTheDocument()
  })

  it('disabled state when unavailable shows placeholder if empty', () => {
    render(
      <TestCmsProvider
        available={{ media: false }}
        capabilities={{ upload_files: false }}
      >
        <GalleryField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('No images selected')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add Images' })).not.toBeInTheDocument()
  })

  it('empty gallery shows placeholder text when CMS unavailable', () => {
    render(
      <TestCmsProvider
        available={{ media: false }}
        capabilities={{ upload_files: true }}
      >
        <GalleryField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('No images selected')).toBeInTheDocument()
  })

  it('renders from stored object array', () => {
    const stored = [
      { id: 5, url: 'https://example.com/a.jpg', alt: 'A', thumbnail: 'https://example.com/a-thumb.jpg' },
    ]
    render(
      <TestCmsProvider>
        <GalleryField {...defaultProps} value={stored} />
      </TestCmsProvider>,
    )
    const img = screen.getByRole('img')
    expect(img).toHaveAttribute('src', 'https://example.com/a-thumb.jpg')
    expect(img).toHaveAttribute('alt', 'A')
  })

  it('handles null value (defaults to empty array)', () => {
    render(
      <TestCmsProvider>
        <GalleryField {...defaultProps} value={null} />
      </TestCmsProvider>,
    )
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('handles non-array value (defaults to empty array)', () => {
    render(
      <TestCmsProvider>
        <GalleryField {...defaultProps} value="not-an-array" />
      </TestCmsProvider>,
    )
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('DndContext and SortableContext render without errors', () => {
    render(
      <TestCmsProvider>
        <GalleryField {...defaultProps} value={storedGalleryValue} />
      </TestCmsProvider>,
    )
    const images = screen.getAllByRole('img')
    expect(images).toHaveLength(2)
  })

  it('renders field errors via FieldErrors component', () => {
    const errors = [
      { fieldPath: [0, 'gallery'], message: 'Gallery is required', rule: 'required' as const },
    ]
    render(
      <TestCmsProvider>
        <GalleryField {...defaultProps} errors={errors} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Gallery is required')).toBeInTheDocument()
  })
})
