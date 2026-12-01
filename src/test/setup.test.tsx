import { render, screen } from '@testing-library/react'

// Simple test to verify React Testing Library and jest-dom matchers work
describe('Test Setup Verification', () => {
  it('should render a component and use jest-dom matchers', () => {
    render(<div data-testid="test-element">Hello Test</div>)

    const element = screen.getByTestId('test-element')
    expect(element).toBeInTheDocument()
    expect(element).toHaveTextContent('Hello Test')
  })
})
