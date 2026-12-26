import { render, screen, fireEvent } from '@testing-library/react'
import { Form, FormItem } from '../components/react/form.jsx'
import { TextField } from '../components/react/text-field.jsx'

describe('Form', () => {
  it('renders form with items', () => {
    render(
      <Form onSubmit={() => {}}>
        <FormItem label="用户名" name="username" required>
          <TextField placeholder="请输入用户名" />
        </FormItem>
      </Form>
    )
    expect(screen.getByText('用户名')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('请输入用户名')).toBeInTheDocument()
  })

  it('shows required marker', () => {
    render(
      <Form onSubmit={() => {}}>
        <FormItem label="邮箱" name="email" required>
          <TextField placeholder="请输入邮箱" />
        </FormItem>
      </Form>
    )
    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('calls onSubmit on form submit', () => {
    const handleSubmit = vi.fn()
    render(
      <Form onSubmit={handleSubmit}>
        <FormItem label="用户名" name="username">
          <TextField placeholder="请输入用户名" />
        </FormItem>
      </Form>
    )
    fireEvent.submit(document.querySelector('form'))
    expect(handleSubmit).toHaveBeenCalled()
  })
})
