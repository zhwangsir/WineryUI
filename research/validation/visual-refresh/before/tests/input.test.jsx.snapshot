import { render, screen, fireEvent } from '@testing-library/react'
import { Input } from '../components/react/input.jsx'

describe('Input', () => {
  it('renders with placeholder', () => {
    render(<Input placeholder="请输入内容" />)
    expect(screen.getByPlaceholderText('请输入内容')).toBeInTheDocument()
  })

  it('renders password type', () => {
    render(<Input type="password" placeholder="请输入密码" />)
    expect(screen.getByPlaceholderText('请输入密码')).toHaveAttribute('type', 'password')
  })

  it('shows clear button when clearable and has value', () => {
    render(<Input placeholder="请输入" clearable value="test" onChange={() => {}} />)
    expect(screen.getByLabelText('清除')).toBeInTheDocument()
  })

  it('is disabled when disabled prop is true', () => {
    render(<Input placeholder="请输入" disabled />)
    expect(screen.getByPlaceholderText('请输入')).toBeDisabled()
  })
})
