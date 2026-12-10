import { render, screen } from '@testing-library/react'
import { Button } from '../components/react/button.jsx'

describe('Button', () => {
  it('renders with default variant', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByText('Click me')).toBeInTheDocument()
  })

  it('renders with outline variant', () => {
    render(<Button variant="outline">Outline</Button>)
    expect(screen.getByText('Outline')).toBeInTheDocument()
  })

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByText('Disabled')).toBeDisabled()
  })

  it('applies correct class names', () => {
    render(<Button variant="outline">Test</Button>)
    const button = screen.getByText('Test')
    expect(button).toHaveClass('wui-btn', 'wui-btn--outline')
  })
})
