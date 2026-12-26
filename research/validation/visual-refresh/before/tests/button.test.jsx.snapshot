import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { Button } from '../components/react/button.jsx'

describe('Button', () => {
  // Tracer: Sidebar's custom class must not replace the shared recipe; ref reaches the native control.
  it('merges Sidebar classes and forwards the React 19 ref to the native button', () => {
    const menuButton = createRef()
    render(<Button variant="outline" className="wui-sidebar__menu-button" ref={menuButton}>菜单</Button>)
    const button = screen.getByRole('button', { name: '菜单' })
    expect(menuButton.current).toBe(button)
    expect(button).toHaveClass('wui-btn', 'wui-btn--outline', 'wui-sidebar__menu-button')
  })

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
