import { StrictMode } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Modal } from '../components/react/modal.jsx'

// test | input trace | unique old fault
// 1 | initial open -> Shift+Tab / Tab / container | hidden/disabled/-1 endpoints; initial container
// 2 | disable all controls -> Tab both ways | focus escapes an empty tab sequence
// 3 | update callback -> Escape -> close -> outside focus | stale callback; interactive exit DOM
// 4 | child consumes Escape | document handler ignores defaultPrevented
// 5 | StrictMode open -> unmount | restoration/listener lifecycle
// 6 | two dialogs -> Escape | both dismiss on one Escape
// 7 | body/close/backdrop clicks | dismissal compatibility and propagation boundary
// DOM/JSDOM events are not a real-browser Tab or screen-reader validation.
afterEach(cleanup)

describe('Modal focus contract', () => {
  it('initially focuses a control and loops past controls outside the tab order', () => {
    render(<Modal open title="Dialog">
      <button>Last enabled</button><button disabled>Disabled</button><button hidden>Hidden</button>
      <button tabIndex={-1}>Programmatic only</button>
      <span style={{ display: 'none' }}><button>CSS hidden</button></span>
      <fieldset disabled><button>Disabled by fieldset</button></fieldset>
      <div inert><button>Inert</button></div>
    </Modal>)
    const close = screen.getByRole('button', { name: '关闭' })
    const last = screen.getByRole('button', { name: 'Last enabled' })
    expect(close).toHaveFocus()
    fireEvent.keyDown(close, { key: 'Tab', shiftKey: true })
    expect(last).toHaveFocus()
    fireEvent.keyDown(last, { key: 'Tab' })
    expect(close).toHaveFocus()
    const dialog = screen.getByRole('dialog', { name: 'Dialog' })
    expect(dialog).toBeVisible()
    dialog.focus()
    fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true })
    expect(last).toHaveFocus()
    dialog.focus()
    fireEvent.keyDown(dialog, { key: 'Tab' })
    expect(close).toHaveFocus()
    expect(dialog).toHaveAttribute('aria-modal', 'true')
  })

  it('keeps focus in the dialog when no descendant remains tabbable', () => {
    render(<Modal open title="Empty" />)
    screen.getByRole('button', { name: '关闭' }).disabled = true
    const dialog = screen.getByRole('dialog')
    dialog.focus()
    for (const shiftKey of [false, true]) {
      const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true })
      dialog.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
      expect(dialog).toHaveFocus()
    }
  })

  it('uses the latest dismiss callback, restores the opener and releases focus during exit', () => {
    const first = vi.fn()
    const latest = vi.fn()
    const view = (open, callback) => <><button>Open</button><button>Next task</button><Modal open={open} title="Edit" onDismiss={callback}><input aria-label="Name" /></Modal></>
    const { rerender } = render(view(false, first))
    const opener = screen.getByRole('button', { name: 'Open' })
    opener.focus()
    rerender(view(true, first))
    const input = screen.getByRole('textbox')
    input.focus()
    rerender(view(true, latest))
    expect(input).toHaveFocus()
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(first).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledTimes(1)
    rerender(view(false, latest))
    expect(opener).toHaveFocus()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const exiting = document.querySelector('.wui-modal')
    if (exiting) {
      expect(exiting).toHaveAttribute('inert')
      expect(exiting).toHaveAttribute('aria-hidden', 'true')
    }
    const next = screen.getByRole('button', { name: 'Next task' })
    next.focus()
    fireEvent.keyDown(next, { key: 'Escape' })
    expect(next).toHaveFocus()
    expect(latest).toHaveBeenCalledTimes(1)
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    next.dispatchEvent(tab)
    expect(tab.defaultPrevented).toBe(false)
  })

  it('lets a nested control consume Escape before requesting dismissal', () => {
    const dismiss = vi.fn()
    render(<Modal open title="Editor" onDismiss={dismiss}><input aria-label="Combobox" onKeyDown={(event) => event.preventDefault()} /></Modal>)
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' })
    expect(dismiss).not.toHaveBeenCalled()
    fireEvent.keyDown(screen.getByRole('button', { name: '关闭' }), { key: 'Escape' })
    expect(dismiss).toHaveBeenCalledTimes(1)
  })

  it('cleans up focus trapping and restores the opener on unmount under StrictMode', () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const { unmount } = render(<StrictMode><Modal open title="Strict" /></StrictMode>)
    expect(screen.getByRole('button', { name: '关闭' })).toHaveFocus()
    opener.focus()
    expect(screen.getByRole('button', { name: '关闭' })).toHaveFocus()
    unmount()
    expect(opener).toHaveFocus()
    opener.remove()
  })

  it('gives each dialog a unique label and dismisses only the topmost dialog', () => {
    const first = vi.fn(), second = vi.fn()
    render(<><Modal open title="First" onDismiss={first} /><Modal open title="Second" onDismiss={second} /></>)
    const dialogs = screen.getAllByRole('dialog')
    expect(dialogs[0].getAttribute('aria-labelledby')).not.toBe(dialogs[1].getAttribute('aria-labelledby'))
    fireEvent.keyDown(document.activeElement, { key: 'Escape' })
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('preserves close/backdrop dismissal and does not dismiss from content clicks', () => {
    const dismiss = vi.fn()
    render(<Modal open title="Click" onDismiss={dismiss}><button>Body</button></Modal>)
    fireEvent.click(screen.getByRole('button', { name: 'Body' }))
    expect(dismiss).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: '关闭' }))
    expect(dismiss).toHaveBeenCalledTimes(1)
    fireEvent.click(document.querySelector('.wui-modal'))
    expect(dismiss).toHaveBeenCalledTimes(2)
  })
})
