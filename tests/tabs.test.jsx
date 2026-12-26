import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Tabs } from '../components/react/tabs.jsx'

// test | input trace | unique old fault
// 1 | disabled endpoints + arrows/Home/End | disabled items receive focus/selection
// 2 | two instances -> select -> reorder | shared panel identity; index-derived tab IDs
// 3 | controlled request -> parent update | internal state overrides controlled selection
// 4 | remove/disable selected -> all disabled/empty | no valid roving entry / stale selection
// 5 | panel omitted | dangling aria-controls
// 6 | invalid controlled value | enabled tablist has no entry point
// These assertions exercise DOM focus/state, not browser native keyboard traversal.
afterEach(cleanup)
const basic = [
  { value: 'a', label: 'A', panel: 'Panel A' },
  { value: 'b', label: 'B', panel: 'Panel B' },
]

describe('Tabs keyboard and ARIA contract', () => {
  it('roves and automatically activates enabled tabs, skipping disabled endpoints', () => {
    const onChange = vi.fn()
    render(<Tabs tabs={[
      { value: 'start', label: 'Start disabled', disabled: true },
      basic[0], { value: 'middle', label: 'Middle disabled', disabled: true }, basic[1],
      { value: 'end', label: 'End disabled', disabled: true },
    ]} onChange={onChange} />)
    const a = screen.getByRole('tab', { name: 'A' }), b = screen.getByRole('tab', { name: 'B' })
    expect(a).toHaveAttribute('tabindex', '0')
    a.focus()
    for (const [key, target] of [['ArrowRight', b], ['ArrowRight', a], ['ArrowLeft', b], ['Home', a], ['End', b]]) {
      fireEvent.keyDown(document.activeElement, { key })
      expect(target).toHaveFocus()
      expect(target).toHaveAttribute('aria-selected', 'true')
      expect(target).toHaveClass('wui-tabs__tab--active')
      expect(target.style.borderBottomColor).not.toBe('transparent')
      expect(screen.getAllByRole('tab').filter((tab) => tab.tabIndex === 0)).toEqual([target])
    }
    for (const tab of screen.getAllByRole('tab').filter((tab) => tab.textContent.includes('disabled'))) {
      expect(tab).toBeDisabled()
      expect(tab).toHaveAttribute('aria-disabled', 'true')
      expect(tab).toHaveAttribute('tabindex', '-1')
      fireEvent.click(tab)
    }
    expect(onChange.mock.calls.map(([value]) => value)).toEqual(['b', 'a', 'b', 'a', 'b'])
    for (const key of ['ArrowUp', 'ArrowDown', 'Tab']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      b.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(false)
    }
  })

  it('keeps unique reciprocal panel IDs across instances, selection and reordering', () => {
    const view = (tabs) => <><Tabs tabs={tabs} aria-label="First" /><Tabs tabs={basic} aria-label="Second" /></>
    const { rerender } = render(view(basic))
    const first = screen.getAllByRole('tablist')[0]
    const ids = Object.fromEntries(within(first).getAllByRole('tab').map((tab) => [tab.textContent, [tab.id, tab.getAttribute('aria-controls')]]))
    for (const tab of screen.getAllByRole('tab')) {
      const panel = document.getElementById(tab.getAttribute('aria-controls'))
      expect(panel).toHaveAttribute('role', 'tabpanel')
      expect(panel).toHaveAttribute('aria-labelledby', tab.id)
      expect(panel.hidden).toBe(tab.getAttribute('aria-selected') !== 'true')
    }
    const allIds = Array.from(document.querySelectorAll('[id]'), (element) => element.id)
    expect(new Set(allIds).size).toBe(allIds.length)
    fireEvent.click(within(first).getByRole('tab', { name: 'B' }))
    expect(document.getElementById(ids.B[1])).not.toHaveAttribute('hidden')
    expect(document.getElementById(ids.A[1])).toHaveAttribute('hidden')
    rerender(view([...basic].reverse()))
    for (const tab of within(first).getAllByRole('tab')) {
      expect([tab.id, tab.getAttribute('aria-controls')]).toEqual(ids[tab.textContent])
    }
    expect(first).toHaveAccessibleName('First')
  })

  it('requests controlled selection exactly once without overriding the parent value', () => {
    const change = vi.fn()
    const { rerender } = render(<Tabs tabs={basic} value="a" onChange={change} />)
    const a = screen.getByRole('tab', { name: 'A' }), b = screen.getByRole('tab', { name: 'B' })
    a.focus()
    fireEvent.keyDown(a, { key: 'ArrowRight' })
    expect(b).toHaveFocus()
    expect(change).toHaveBeenCalledExactlyOnceWith('b')
    expect(a).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel A')
    rerender(<Tabs tabs={basic} value="b" onChange={change} />)
    expect(b).toHaveAttribute('aria-selected', 'true')
    expect(b).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel B')
  })

  it('recovers an uncontrolled selection when tabs disappear or become disabled', () => {
    const { rerender } = render(<Tabs tabs={basic} defaultValue="b" />)
    rerender(<Tabs tabs={[basic[0], { ...basic[1], disabled: true }]} />)
    expect(screen.getByRole('tab', { name: 'A' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', { name: 'B' })).toHaveAttribute('aria-selected', 'false')
    rerender(<Tabs tabs={[basic[0]]} />)
    expect(screen.getByRole('tab', { name: 'A' })).toHaveAttribute('aria-selected', 'true')
    rerender(<Tabs tabs={basic.map((tab) => ({ ...tab, disabled: true }))} />)
    expect(screen.getAllByRole('tab').every((tab) => tab.tabIndex === -1)).toBe(true)
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument()
    rerender(<Tabs tabs={[]} />)
    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
  })

  it('does not create dangling panel references for the existing panel-free API', () => {
    render(<Tabs tabs={[{ value: 0, label: 'Panel-free' }]} />)
    expect(screen.getByRole('tab')).not.toHaveAttribute('aria-controls')
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument()
    expect(screen.getByRole('tab')).toHaveAttribute('tabindex', '0')
  })

  it('keeps the tablist reachable even when the controlled value is unavailable', () => {
    render(<Tabs tabs={basic} value="missing" />)
    expect(screen.getByRole('tab', { name: 'A' })).toHaveAttribute('tabindex', '0')
    expect(screen.getAllByRole('tab').every((tab) => tab.getAttribute('aria-selected') === 'false')).toBe(true)
  })
})
