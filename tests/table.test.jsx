import { render, screen } from '@testing-library/react'
import { Table } from '../components/react/table.jsx'

const columns = [
  { key: 'name', title: '姓名' },
  { key: 'age', title: '年龄', sortable: true },
  { key: 'city', title: '城市' }
]

const data = [
  { name: 'Alice', age: 28, city: 'Beijing' },
  { name: 'Bob', age: 32, city: 'Shanghai' }
]

describe('Table', () => {
  it('renders with columns and data', () => {
    render(<Table columns={columns} data={data} />)
    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('Bob')).toBeInTheDocument()
  })

  it('renders headers', () => {
    render(<Table columns={columns} data={data} />)
    expect(screen.getByText('姓名')).toBeInTheDocument()
    expect(screen.getByText('年龄')).toBeInTheDocument()
    expect(screen.getByText('城市')).toBeInTheDocument()
  })

  it('renders pagination when data exceeds pageSize', () => {
    const manyRows = Array.from({ length: 15 }, (_, i) => ({ name: `User ${i}`, age: 20 + i, city: 'City' }))
    render(<Table columns={columns} data={manyRows} pageSize={10} />)
    expect(screen.getByText('1 / 2')).toBeInTheDocument()
  })

  it('renders checkboxes when selectable', () => {
    render(<Table columns={columns} data={data} selectable />)
    const checkboxes = screen.getAllByRole('checkbox')
    expect(checkboxes.length).toBe(3) // 1 header + 2 rows
  })
})
