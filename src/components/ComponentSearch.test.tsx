import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ComponentSearch } from './ComponentSearch'

describe('ComponentSearch', () => {
  it('renders with default placeholder', () => {
    render(<ComponentSearch value="" onChange={() => {}} />)

    expect(screen.getByPlaceholderText('Search sections...')).toBeInTheDocument()
  })

  it('renders with custom placeholder', () => {
    render(
      <ComponentSearch
        value=""
        onChange={() => {}}
        placeholder="Find a component..."
      />
    )

    expect(screen.getByPlaceholderText('Find a component...')).toBeInTheDocument()
  })

  it('displays the current value', () => {
    render(<ComponentSearch value="hero" onChange={() => {}} />)

    expect(screen.getByDisplayValue('hero')).toBeInTheDocument()
  })

  it('calls onChange when user types', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()

    render(<ComponentSearch value="" onChange={handleChange} />)

    const input = screen.getByRole('textbox')
    await user.type(input, 'button')

    // userEvent.type fires onChange for each character
    // Since this is a controlled component with value="", each keystroke
    // adds to the empty input and calls onChange with just that character
    expect(handleChange).toHaveBeenCalledTimes(6) // b-u-t-t-o-n
    expect(handleChange).toHaveBeenNthCalledWith(1, 'b')
    expect(handleChange).toHaveBeenNthCalledWith(2, 'u')
    expect(handleChange).toHaveBeenLastCalledWith('n')
  })

  it('renders search icon', () => {
    render(<ComponentSearch value="" onChange={() => {}} />)

    // lucide-react icons have the lucide class
    expect(document.querySelector('.lucide-search')).toBeInTheDocument()
  })

  it('has accessible label', () => {
    render(<ComponentSearch value="" onChange={() => {}} />)

    expect(screen.getByLabelText('Search sections')).toBeInTheDocument()
  })

  it('renders as text input type', () => {
    render(<ComponentSearch value="" onChange={() => {}} />)

    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text')
  })

  it('updates displayed value when value prop changes', () => {
    const { rerender } = render(
      <ComponentSearch value="initial" onChange={() => {}} />
    )

    expect(screen.getByDisplayValue('initial')).toBeInTheDocument()

    rerender(<ComponentSearch value="updated" onChange={() => {}} />)

    expect(screen.getByDisplayValue('updated')).toBeInTheDocument()
  })
})
