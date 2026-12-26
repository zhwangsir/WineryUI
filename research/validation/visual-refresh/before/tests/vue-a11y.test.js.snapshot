import { createApp, h, nextTick, reactive } from 'vue'
import { fireEvent, screen, within } from '@testing-library/react'
import Modal from '../components/vue/modal.vue'
import Tabs from '../components/vue/tabs.vue'

// Real SFCs are transformed by the repository's Vue plugin. No component mocks.
// test | input trace | unique old fault
// 1 | mount open -> Tab boundaries/container | watcher misses initial true; invalid endpoints
// 2 | closed -> open -> dismiss/close -> outside input | stale focus/listeners after close
// 3 | open -> unmount | no focus restoration on unmount
// 4 | two instances -> Escape | per-setup counter collisions; both dialogs dismiss
// 5 | child consumes Escape | defaultPrevented ignored
// 6 | queued open -> immediate close | delayed focus after closure
// 7 | disabled edges + arrows/Home/End | disabled navigation and selection
// 8 | multiple tabs -> reorder | duplicate IDs and index-derived relationships
// 9 | controlled selection request -> parent commit | controlled state and event count
// 10 | remove/disable/all disabled/empty/no panel | stale roving entry and dangling controls
const apps = []
const looseNodes = []
const flush = async () => { await nextTick(); await nextTick() }
async function mount(render) {
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp({ render })
  app.mount(host)
  const unmount = () => { app.unmount(); host.remove() }
  apps.push(unmount)
  await flush()
  return { host, unmount: () => { apps.splice(apps.indexOf(unmount), 1); unmount() } }
}
function externalButton(text) {
  const button = document.createElement('button')
  button.textContent = text
  document.body.append(button)
  looseNodes.push(button)
  return button
}
afterEach(() => {
  apps.splice(0).reverse().forEach((unmount) => unmount())
  looseNodes.splice(0).forEach((node) => node.remove())
})
const basic = [{ value: 'a', label: 'A', panel: 'Panel A' }, { value: 'b', label: 'B', panel: 'Panel B' }]

describe('Vue Modal accessibility contract', () => {
  it('handles initially open focus and loops past disabled, hidden and negative tabindex controls', async () => {
    await mount(() => h(Modal, { open: true, title: 'Vue dialog' }, { default: () => [
      h('button', 'Last enabled'), h('button', { disabled: true }, 'Disabled'),
      h('button', { hidden: true }, 'Hidden'), h('button', { tabindex: -1 }, 'Programmatic'),
      h('div', { style: 'display:none' }, h('button', 'CSS hidden')),
      h('fieldset', { disabled: true }, h('button', 'Disabled by fieldset')),
    ] }))
    const close = screen.getByRole('button', { name: '关闭' })
    const last = screen.getByRole('button', { name: 'Last enabled' })
    const dialog = screen.getByRole('dialog', { name: 'Vue dialog' })
    expect(close).toHaveFocus()
    fireEvent.keyDown(close, { key: 'Tab', shiftKey: true })
    expect(last).toHaveFocus()
    fireEvent.keyDown(last, { key: 'Tab' })
    expect(close).toHaveFocus()
    dialog.focus()
    fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true })
    expect(last).toHaveFocus()
    dialog.querySelectorAll('button').forEach((button) => { button.disabled = true })
    dialog.focus()
    for (const shiftKey of [true, false]) {
      const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true })
      dialog.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
      expect(dialog).toHaveFocus()
    }
  })

  it('restores the opener on controlled dismissal and stops intercepting focus/keys while closed', async () => {
    const opener = externalButton('Open'), next = externalButton('Next')
    const state = reactive({ open: false })
    const dismiss = vi.fn(() => { state.open = false })
    await mount(() => h(Modal, { open: state.open, title: 'Edit', onDismiss: dismiss }, { default: () => h('input', { 'aria-label': 'Name' }) }))
    opener.focus()
    state.open = true
    await flush()
    const input = screen.getByRole('textbox')
    input.focus()
    fireEvent.keyDown(input, { key: 'Escape' })
    await flush()
    expect(dismiss).toHaveBeenCalledTimes(1)
    expect(opener).toHaveFocus()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    next.focus()
    fireEvent.keyDown(next, { key: 'Escape' })
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    next.dispatchEvent(tab)
    expect(tab.defaultPrevented).toBe(false)
    expect(next).toHaveFocus()
    expect(dismiss).toHaveBeenCalledTimes(1)
  })

  it('restores focus and removes listeners when an open modal is unmounted', async () => {
    const opener = externalButton('Open')
    opener.focus()
    const state = reactive({ open: false })
    const { unmount } = await mount(() => h(Modal, { open: state.open, title: 'Unmount' }))
    state.open = true
    await flush()
    expect(screen.getByRole('button', { name: '关闭' })).toHaveFocus()
    unmount()
    expect(opener).toHaveFocus()
  })

  it('uses unique title IDs and only the top dialog consumes Escape', async () => {
    const first = vi.fn(), second = vi.fn()
    await mount(() => h('div', [h(Modal, { open: true, title: 'First', onDismiss: first }), h(Modal, { open: true, title: 'Second', onDismiss: second })]))
    const [a, b] = screen.getAllByRole('dialog')
    expect(a.getAttribute('aria-labelledby')).not.toBe(b.getAttribute('aria-labelledby'))
    expect(document.getElementById(a.getAttribute('aria-labelledby'))).toHaveTextContent('First')
    expect(document.getElementById(b.getAttribute('aria-labelledby'))).toHaveTextContent('Second')
    fireEvent.keyDown(document.activeElement, { key: 'Escape' })
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('respects Escape consumed by a child and keeps pointer dismissal boundaries', async () => {
    const dismiss = vi.fn(), state = reactive({ open: false })
    await mount(() => h(Modal, { open: state.open, title: 'Nested', onDismiss: dismiss }, { default: () => h('input', { onKeydown: (event) => event.preventDefault() }) }))
    state.open = true
    await flush()
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' })
    fireEvent.click(screen.getByRole('textbox'))
    expect(dismiss).not.toHaveBeenCalled()
    fireEvent.keyDown(screen.getByRole('button', { name: '关闭' }), { key: 'Escape' })
    expect(dismiss).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: '关闭' }))
    expect(dismiss).toHaveBeenCalledTimes(2)
    fireEvent.click(document.querySelector('.wui-modal'))
    expect(dismiss).toHaveBeenCalledTimes(3)
  })

  it('does not run queued initial focus after a rapid open/close', async () => {
    const opener = externalButton('Open')
    const state = reactive({ open: false })
    await mount(() => h(Modal, { open: state.open, title: 'Rapid' }))
    opener.focus()
    state.open = true
    await nextTick()
    state.open = false
    await flush()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })
})

describe('Vue Tabs accessibility contract', () => {
  it('roves through enabled tabs with arrows/Home/End and ignores disabled clicks', async () => {
    const change = vi.fn()
    await mount(() => h(Tabs, { tabs: [
      { value: 'start', label: 'Start disabled', disabled: true }, basic[0],
      { value: 'middle', label: 'Middle disabled', disabled: true }, basic[1],
      { value: 'end', label: 'End disabled', disabled: true },
    ], onChange: change }))
    const a = screen.getByRole('tab', { name: 'A' }), b = screen.getByRole('tab', { name: 'B' })
    expect(a).toHaveAttribute('tabindex', '0')
    a.focus()
    for (const [key, target] of [['ArrowRight', b], ['ArrowRight', a], ['ArrowLeft', b], ['Home', a], ['End', b]]) {
      fireEvent.keyDown(document.activeElement, { key })
      await flush()
      expect(target).toHaveFocus()
      expect(target).toHaveAttribute('aria-selected', 'true')
      expect(screen.getAllByRole('tab').filter((tab) => tab.tabIndex === 0)).toEqual([target])
    }
    for (const tab of screen.getAllByRole('tab').filter((tab) => tab.textContent.includes('disabled'))) {
      expect(tab).toBeDisabled()
      expect(tab).toHaveAttribute('aria-disabled', 'true')
      fireEvent.click(tab)
    }
    expect(change.mock.calls.map(([value]) => value)).toEqual(['b', 'a', 'b', 'a', 'b'])
    for (const key of ['ArrowDown', 'ArrowUp', 'Tab']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      b.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(false)
    }
  })

  it('keeps IDs unique and panel relationships stable after selection and reordering', async () => {
    const state = reactive({ tabs: basic })
    await mount(() => h('div', [h(Tabs, { tabs: state.tabs, 'aria-label': 'First' }), h(Tabs, { tabs: basic, 'aria-label': 'Second' })]))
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
    await flush()
    expect(document.getElementById(ids.B[1])).not.toHaveAttribute('hidden')
    state.tabs = [...basic].reverse()
    await flush()
    for (const tab of within(first).getAllByRole('tab')) expect([tab.id, tab.getAttribute('aria-controls')]).toEqual(ids[tab.textContent])
    expect(first).toHaveAccessibleName('First')
  })

  it('requests a controlled change exactly once, preserves parent selection and commits updates', async () => {
    const state = reactive({ value: 'a' }), change = vi.fn()
    await mount(() => h(Tabs, { tabs: basic, value: state.value, onChange: change }))
    const a = screen.getByRole('tab', { name: 'A' }), b = screen.getByRole('tab', { name: 'B' })
    a.focus()
    fireEvent.keyDown(a, { key: 'ArrowRight' })
    await flush()
    expect(b).toHaveFocus()
    expect(change).toHaveBeenCalledExactlyOnceWith('b')
    expect(a).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel A')
    state.value = 'b'
    await flush()
    expect(b).toHaveAttribute('aria-selected', 'true')
    expect(b).toHaveAttribute('tabindex', '0')
    state.value = 'missing'
    await flush()
    expect(a).toHaveAttribute('tabindex', '0')
    expect(screen.getAllByRole('tab').every((tab) => tab.getAttribute('aria-selected') === 'false')).toBe(true)
  })

  it('recovers selection when items disappear/disable and supports panel-free and empty lists', async () => {
    const state = reactive({ tabs: basic })
    await mount(() => h(Tabs, { tabs: state.tabs, defaultValue: 'b' }))
    state.tabs = [basic[0], { ...basic[1], disabled: true }]
    await flush()
    expect(screen.getByRole('tab', { name: 'A' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', { name: 'B' })).toHaveAttribute('aria-selected', 'false')
    state.tabs = [basic[0]]
    await flush()
    expect(screen.getByRole('tab')).toHaveAttribute('aria-selected', 'true')
    state.tabs = basic.map((tab) => ({ ...tab, disabled: true }))
    await flush()
    expect(screen.getAllByRole('tab').every((tab) => tab.tabIndex === -1)).toBe(true)
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument()
    state.tabs = [{ value: 0, label: 'Panel-free' }]
    await flush()
    expect(screen.getByRole('tab')).not.toHaveAttribute('aria-controls')
    expect(screen.getByRole('tab')).toHaveAttribute('tabindex', '0')
    state.tabs = []
    await flush()
    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
  })
})
