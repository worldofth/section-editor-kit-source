import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FileField } from './FileField'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import type { SectionConfigField } from '@/types/index'

const fileConfig: SectionConfigField = {
  handle: 'document',
  label: 'Document',
  type: 'file',
}

const fileConfigWithDescription: SectionConfigField = {
  ...fileConfig,
  description: 'Upload a document',
}

const defaultProps = {
  config: fileConfig,
  path: [0, 'document'] as (string | number)[],
  value: null as unknown,
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

const mockAttachment = {
  id: 456,
  url: 'https://example.com/report.pdf',
  filename: 'report.pdf',
  mime: 'application/pdf',
  filesize: '2.4 MB',
  icon: 'https://example.com/document.svg',
}

const storedFileValue = {
  id: 456,
  url: 'https://example.com/report.pdf',
  filename: 'report.pdf',
  mime: 'application/pdf',
  filesize: '2.4 MB',
  icon: 'https://example.com/document.svg',
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('FileField', () => {
  it('renders label and description', () => {
    render(
      <TestCmsProvider>
        <FileField {...defaultProps} config={fileConfigWithDescription} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Document')).toBeInTheDocument()
    expect(screen.getByText('Upload a document')).toBeInTheDocument()
  })

  it('renders "Select File" button when CMS is available and user has upload_files capability', () => {
    render(
      <TestCmsProvider
        openMediaPicker={vi.fn()}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <FileField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByRole('button', { name: 'Select File' })).toBeInTheDocument()
  })

  it('clicking "Select File" calls openMediaPicker with no type filter', async () => {
    const mockOpenMediaPicker = vi.fn().mockResolvedValue(mockAttachment)
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={mockOpenMediaPicker}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <FileField {...defaultProps} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Select File' }))

    expect(mockOpenMediaPicker).toHaveBeenCalledWith({
      title: 'Select a File',
      multiple: false,
      buttonText: 'Select this file',
    })
    expect(mockOpenMediaPicker.mock.calls[0][0]).not.toHaveProperty('type')
  })

  it('displays file info after selection and calls onChange with object', async () => {
    const mockOpenMediaPicker = vi.fn().mockResolvedValue(mockAttachment)
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider
        openMediaPicker={mockOpenMediaPicker}
        available={{ media: true }}
        capabilities={{ upload_files: true }}
      >
        <FileField {...defaultProps} onChange={onChange} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Select File' }))

    await waitFor(() => {
      expect(onChange).toHaveBeenCalled()
    })

    expect(onChange.mock.calls[0][0]).toEqual({
      id: 456,
      url: 'https://example.com/report.pdf',
      filename: 'report.pdf',
      mime: 'application/pdf',
      filesize: '2.4 MB',
      icon: 'https://example.com/document.svg',
    })

    expect(screen.getByText('report.pdf')).toBeInTheDocument()
    expect(screen.getByText('2.4 MB \u2022 application/pdf')).toBeInTheDocument()
    const icon = screen.getByRole('img', { name: 'File type icon' })
    expect(icon).toHaveAttribute('src', 'https://example.com/document.svg')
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
        <FileField {...defaultProps} onChange={onChange} value={storedFileValue} />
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
        <FileField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('No file selected')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Select File' })).not.toBeInTheDocument()
  })

  it('shows placeholder text and no select button when upload_files is false', () => {
    render(
      <TestCmsProvider
        openMediaPicker={vi.fn()}
        available={{ media: true }}
        capabilities={{ upload_files: false }}
      >
        <FileField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('No file selected')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Select File' })).not.toBeInTheDocument()
  })

  it('renders file info from stored object value', () => {
    render(
      <TestCmsProvider>
        <FileField {...defaultProps} value={storedFileValue} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('report.pdf')).toBeInTheDocument()
    expect(screen.getByText('2.4 MB \u2022 application/pdf')).toBeInTheDocument()
    const icon = screen.getByRole('img', { name: 'File type icon' })
    expect(icon).toHaveAttribute('src', 'https://example.com/document.svg')
  })

  it('handles null value with defaults', () => {
    render(
      <TestCmsProvider>
        <FileField {...defaultProps} value={null} />
      </TestCmsProvider>,
    )
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('handles non-object value with defaults', () => {
    render(
      <TestCmsProvider>
        <FileField {...defaultProps} value="not-an-object" />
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
        <FileField {...defaultProps} value={storedFileValue} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Change' }))

    expect(mockOpenMediaPicker).toHaveBeenCalledWith({
      title: 'Select a File',
      multiple: false,
      buttonText: 'Select this file',
    })
  })

  it('renders field errors via FieldErrors component', () => {
    const errors = [
      { fieldPath: [0, 'document'], message: 'File is required', rule: 'required' as const },
    ]
    render(
      <TestCmsProvider>
        <FileField {...defaultProps} errors={errors} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('File is required')).toBeInTheDocument()
  })

  it('shows file info from stored object in disabled mode (no CMS)', () => {
    render(
      <TestCmsProvider
        available={{ media: false }}
        capabilities={{ upload_files: false }}
      >
        <FileField {...defaultProps} value={storedFileValue} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('report.pdf')).toBeInTheDocument()
    expect(screen.getByText('2.4 MB \u2022 application/pdf')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
