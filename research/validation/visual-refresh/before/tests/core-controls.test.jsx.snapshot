import { act, createElement } from 'react'
import { cleanup, fireEvent, render, within } from '@testing-library/react'
import { createApp, h, nextTick, shallowRef } from 'vue'
import { Button as ReactButton } from '../components/react/button.jsx'
import { TextField as ReactTextField } from '../components/react/text-field.jsx'
import { Switch as ReactSwitch } from '../components/react/switch.jsx'
import VueButton from '../components/vue/button.vue'
import VueTextField from '../components/vue/text-field.vue'
import VueSwitch from '../components/vue/switch.vue'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
// The project-native test command runs from the package root. CSS imports are stubbed by Vitest;
// read source files by path without invoking Vite's new-URL asset transform.
const buttonCss = readFileSync(resolve(process.cwd(), 'components/css/button.css'), 'utf8')
const textFieldCss = readFileSync(resolve(process.cwd(), 'components/css/text-field.css'), 'utf8')
const switchCss = readFileSync(resolve(process.cwd(), 'components/css/switch.css'), 'utf8')

// Public contract authority: requested shared editorial controls, existing native attrs/events.
// # | input trace | unique faulty implementation
// 1 | default/submit/disabled Button in a form | default submit or disabled effects
// 2 | duplicate/no-label fields -> relabel | label-derived, missing or unstable IDs
// 3 | hint -> error -> none, with external help | stale or dangling description IDs
// 4 | required -> value -> disabled, focus/blur callbacks | ARIA-only validation; replaced internal handler
// 5 | explicit ID/attrs -> update | ignored caller ID/ref/attrs; replaced recipe class
// 6 | defaultChecked -> native clicks | stale ARIA state or JS transform overriding CSS
// 7 | controlled click -> parent commit | local mutation of parent-owned state or duplicate callbacks
// 8 | required/disabled -> eligible click | missing native constraint or disabled effects
// 9 | Vue modelValue + legacy checked attrs | model precedence and parent commit regressions
// 10 | shared CSS focus/reduced-motion rules | missing visible focus or transition opt-out
// Same traces run against real React and Vue components, without mocks or GUI.
const components = {
  React: { Button: ReactButton, TextField: ReactTextField, Switch: ReactSwitch },
  Vue: { Button: VueButton, TextField: VueTextField, Switch: VueSwitch },
}
const vueUnmounts = []
const flush = async () => { await act(async () => { await nextTick() }) }

async function mount(framework, fixtures, wrapper = 'div', wrapperProps = {}) {
  let current = fixtures
  if (framework === 'React') {
    const tree = () => createElement(wrapper, wrapperProps,
      current.map(({ name, props = {}, text }, index) => createElement(components.React[name], { key: index, ...props }, text)))
    const result = render(tree())
    return {
      host: result.container,
      unmount: () => result.unmount(),
      async update(index, next) {
        current = current.map((fixture, i) => i === index ? { ...fixture, props: next } : fixture)
        result.rerender(tree())
        await flush()
      },
    }
  }
  const state = shallowRef(current)
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp({ render: () => h(wrapper, wrapperProps,
    state.value.map(({ name, props = {}, text }, index) => h(components.Vue[name], { key: index, ...props }, text === undefined ? undefined : { default: () => text }))) })
  app.mount(host)
  const dispose = () => { app.unmount(); host.remove() }
  vueUnmounts.push(dispose)
  await flush()
  return {
    host,
    unmount() { vueUnmounts.splice(vueUnmounts.indexOf(dispose), 1); dispose() },
    async update(index, next) {
      state.value = state.value.map((fixture, i) => i === index ? { ...fixture, props: next } : fixture)
      await flush()
    },
  }
}
const click = async (element) => { await act(async () => { element.click(); await nextTick() }) }
afterEach(() => { cleanup(); vueUnmounts.splice(0).reverse().forEach((unmount) => unmount()) })

for (const framework of ['React', 'Vue']) {
  describe(`${framework} core control contract`, () => {
    it('defaults Button to non-submit, preserves explicit submit and suppresses disabled effects', async () => {
      const pressed = vi.fn(), blocked = vi.fn(), submit = vi.fn((event) => event.preventDefault())
      const { host } = await mount(framework, [
        { name: 'Button', text: '普通', props: { onClick: pressed } },
        { name: 'Button', text: '提交', props: { type: 'submit' } },
        { name: 'Button', text: '禁用', props: { type: 'submit', disabled: true, onClick: blocked } },
      ], 'form', { onSubmit: submit })
      const [normal, explicit, disabled] = within(host).getAllByRole('button')
      expect(normal).toHaveAttribute('type', 'button')
      await click(normal)
      expect(pressed).toHaveBeenCalledTimes(1)
      expect(submit).not.toHaveBeenCalled()
      await click(explicit)
      expect(submit).toHaveBeenCalledTimes(1)
      expect(disabled).toBeDisabled()
      expect(disabled).toHaveAttribute('aria-disabled', 'true')
      await click(disabled)
      expect(blocked).not.toHaveBeenCalled()
      expect(submit).toHaveBeenCalledTimes(1)
      expect(normal.style.transform).toBe('')
    })

    it('gives repeated and unlabeled TextFields independent stable IDs', async () => {
      const { host, update } = await mount(framework, [
        { name: 'TextField', props: { label: '姓名', hint: '提示' } },
        { name: 'TextField', props: { label: '姓名', hint: '提示' } },
        { name: 'TextField', props: { 'aria-label': '无可见标签', hint: '提示' } },
      ])
      const inputs = within(host).getAllByRole('textbox')
      const ids = inputs.map((input) => input.id)
      expect(ids.every(Boolean)).toBe(true)
      expect(new Set(ids).size).toBe(3)
      for (const input of inputs) {
        expect(document.getElementById(input.getAttribute('aria-describedby'))).toHaveTextContent('提示')
      }
      expect(within(host).getAllByLabelText('姓名')).toEqual(inputs.slice(0, 2))
      await update(0, { label: '新姓名', hint: '新提示' })
      expect(inputs[0].id).toBe(ids[0])
      expect(within(host).getByLabelText('新姓名')).toBe(inputs[0])
    })

    it('updates hint/error associations without dangling IDs and preserves external descriptions', async () => {
      const note = document.createElement('p')
      note.id = `${framework}-external-note`
      note.textContent = '外部说明'
      document.body.append(note)
      try {
        const props = { id: `${framework}-email`, label: '邮箱', hint: '工作邮箱', 'aria-describedby': note.id }
        const { host, update } = await mount(framework, [{ name: 'TextField', props }])
        const input = within(host).getByRole('textbox')
        const checkDescription = (suffix) => {
          const refs = input.getAttribute('aria-describedby').split(/\s+/)
          expect(refs).toEqual(suffix ? [note.id, `${input.id}-${suffix}`] : [note.id])
          refs.forEach((id) => expect(document.getElementById(id)).not.toBeNull())
        }
        checkDescription('hint')
        await update(0, { ...props, error: '邮箱无效' })
        checkDescription('error')
        expect(input).toHaveAttribute('aria-invalid', 'true')
        expect(within(host).queryByText('工作邮箱')).not.toBeInTheDocument()
        await update(0, { ...props, hint: undefined })
        checkDescription()
        expect(input).not.toHaveAttribute('aria-invalid')
        expect(host.querySelectorAll('.wui-text-field__hint, .wui-text-field__error')).toHaveLength(0)
        await update(0, { ...props, hint: undefined, 'aria-describedby': undefined })
        expect(input).not.toHaveAttribute('aria-describedby')
      } finally { note.remove() }
    })

    it('composes TextField focus callbacks and enforces native required/disabled state', async () => {
      const focus = vi.fn(), blur = vi.fn()
      const props = { label: '必填', required: true, onFocus: focus, onBlur: blur }
      const { host, update } = await mount(framework, [{ name: 'TextField', props }])
      const input = within(host).getByRole('textbox')
      const field = host.querySelector('.wui-text-field')
      expect(input).toBeRequired()
      expect(input).toHaveAttribute('aria-required', 'true')
      expect(input.checkValidity()).toBe(false)
      await act(async () => { input.focus(); await nextTick() })
      expect(input).toHaveFocus()
      expect(focus).toHaveBeenCalledTimes(1)
      expect(field).toHaveClass('wui-text-field--focused')
      await act(async () => { input.blur(); await nextTick() })
      expect(blur).toHaveBeenCalledTimes(1)
      expect(field).not.toHaveClass('wui-text-field--focused')
      fireEvent.input(input, { target: { value: '内容' } })
      expect(input.checkValidity()).toBe(true)
      await update(0, { ...props, disabled: true })
      expect(input).toBeDisabled()
      expect(input).toHaveAttribute('aria-disabled', 'true')
      expect(input.willValidate).toBe(false)
      await update(0, { ...props, required: false })
      expect(input).not.toBeRequired()
      expect(input).not.toHaveAttribute('aria-required')
      expect(input).not.toHaveAttribute('aria-disabled')
    })

    it('preserves input attrs, explicit IDs and shared TextField structure without framework transforms', async () => {
      const changed = vi.fn()
      const props = { id: 'chosen-id', label: '字段', hint: '提示', name: 'field', maxLength: 8, 'data-owned': 'caller', onInput: changed,
        ...(framework === 'React' ? { className: 'caller-input' } : { class: 'caller-input' }) }
      const { host, update } = await mount(framework, [{ name: 'TextField', props }])
      const input = within(host).getByLabelText('字段')
      expect(input).toHaveAttribute('id', 'chosen-id')
      expect(input).toHaveAttribute('name', 'field')
      expect(input).toHaveAttribute('maxlength', '8')
      expect(input).toHaveAttribute('data-owned', 'caller')
      expect(input).toHaveClass('wui-text-field__input', 'caller-input')
      fireEvent.input(input, { target: { value: '数据' } })
      expect(changed).toHaveBeenCalledTimes(1)
      const field = host.querySelector('.wui-text-field')
      expect(Array.from(field.children, (element) => element.tagName)).toEqual(['LABEL', 'INPUT', 'P'])
      expect(field.querySelector('[style*="transform"]')).toBeNull()
      await update(0, { ...props, id: 'updated-id' })
      expect(within(host).getByLabelText('字段')).toHaveAttribute('id', 'updated-id')
      expect(input).toHaveAttribute('aria-describedby', 'updated-id-hint')
    })

    it('keeps defaultChecked Switch native state and ARIA synchronized across repeated clicks', async () => {
      const changes = []
      const handler = vi.fn((event) => changes.push(event.target.checked))
      const { host } = await mount(framework, [{ name: 'Switch', props: { label: '默认开', defaultChecked: true, onChange: handler, name: 'notifications', value: 'yes' } }])
      const input = within(host).getByRole('switch', { name: '默认开' })
      expect(input).toBeChecked()
      expect(input).toHaveAttribute('aria-checked', 'true')
      expect(input).toHaveAttribute('name', 'notifications')
      expect(input).toHaveAttribute('value', 'yes')
      const knob = host.querySelector('.wui-switch__knob')
      expect(knob.style.transform).toBe('')
      expect(knob.style.transition).toBe('')
      for (const next of [false, true]) {
        await click(input)
        expect(input.checked).toBe(next)
        expect(input).toHaveAttribute('aria-checked', String(next))
      }
      expect(changes).toEqual([false, true])
      expect(handler).toHaveBeenCalledTimes(2)
    })

    it('requests a controlled Switch change once and only commits parent-owned checked updates', async () => {
      const requested = []
      const handler = vi.fn((event) => requested.push(event.target.checked))
      const props = { label: '受控', checked: false, onChange: handler }
      const { host, update } = await mount(framework, [{ name: 'Switch', props }])
      const input = within(host).getByRole('switch')
      await click(input)
      expect(requested).toEqual([true])
      expect(handler).toHaveBeenCalledTimes(1)
      expect(input).not.toBeChecked()
      expect(input).toHaveAttribute('aria-checked', 'false')
      await update(0, { ...props, checked: true })
      expect(input).toBeChecked()
      expect(input).toHaveAttribute('aria-checked', 'true')
      await click(input)
      expect(requested).toEqual([true, false])
      expect(input).toBeChecked()
      expect(handler).toHaveBeenCalledTimes(2)
    })

    it('enforces native Switch required/disabled and resumes eligibility without losing attrs', async () => {
      const change = vi.fn()
      const props = { label: '同意', required: true, disabled: true, onChange: change, 'data-owned': 'caller',
        ...(framework === 'React' ? { className: 'caller-switch' } : { class: 'caller-switch' }) }
      const { host, update } = await mount(framework, [{ name: 'Switch', props }])
      const input = within(host).getByRole('switch')
      expect(input).toBeDisabled()
      expect(input.required).toBe(true)
      expect(input).toHaveAttribute('aria-required', 'true')
      expect(input).toHaveAttribute('aria-disabled', 'true')
      expect(input).toHaveClass('wui-switch__input', 'caller-switch')
      expect(host.querySelector('.wui-switch')).toHaveClass('wui-switch--disabled')
      await click(input)
      expect(change).not.toHaveBeenCalled()
      expect(input).not.toBeChecked()
      await update(0, { ...props, disabled: false })
      expect(input.checkValidity()).toBe(false)
      expect(input).not.toHaveAttribute('aria-disabled')
      await click(input)
      expect(change).toHaveBeenCalledTimes(1)
      expect(input.checkValidity()).toBe(true)
      expect(input).toHaveAttribute('aria-checked', 'true')
      expect(input).toHaveAttribute('data-owned', 'caller')
    })
  })
}

// Reset regression authority: native form reset restores the initial uncontrolled value;
// controlled props remain authoritative, reset emits no change, cancellation keeps current state.
// # | input trace | distinct fault
// 1 | default false/true -> click -> reset -> click | DOM/ARIA/state split or next change lost
// 2 | controlled props -> reset -> parent update -> reset | reset overrides the latest owner
// 3 | late preventDefault -> next click -> uncanceled reset | canceled reset changes state/effect counts
// 4 | external form -> owner reassignment -> repeated/disabled reset | wrong owner or duplicate handling
// 5 | reset -> unmount before microtask | delayed mutation after lifetime ends; broken public ref
const resetForm = async (form) => {
  await act(async () => { form.reset(); await Promise.resolve(); await nextTick() })
}
for (const framework of ['React', 'Vue']) {
  describe(`${framework} Switch form reset cycle`, () => {
    it.each([false, true])('restores defaultChecked=%s and preserves the next native change', async (defaultChecked) => {
      const values = [], nativeValues = []
      const onChange = vi.fn((event) => values.push(event.target.checked))
      const { host } = await mount(framework, [{ name: 'Switch', props: { label: '重置开关', defaultChecked, onChange } }], 'form')
      const form = host.querySelector('form'), input = within(host).getByRole('switch')
      input.addEventListener('change', (event) => nativeValues.push(event.target.checked))
      const trace = []
      const record = (phase) => trace.push({ phase, checked: input.checked, aria: input.getAttribute('aria-checked'), callbacks: onChange.mock.calls.length, nativeChanges: nativeValues.length })
      record('initial')
      await click(input)
      record('click')
      await resetForm(form)
      record('reset')
      await click(input)
      record('next-click')
      console.info('reset-cycle-trace', JSON.stringify({ framework, defaultChecked, trace, callbackValues: values, nativeValues }))
      expect(trace).toEqual([
        { phase: 'initial', checked: defaultChecked, aria: String(defaultChecked), callbacks: 0, nativeChanges: 0 },
        { phase: 'click', checked: !defaultChecked, aria: String(!defaultChecked), callbacks: 1, nativeChanges: 1 },
        { phase: 'reset', checked: defaultChecked, aria: String(defaultChecked), callbacks: 1, nativeChanges: 1 },
        { phase: 'next-click', checked: !defaultChecked, aria: String(!defaultChecked), callbacks: 2, nativeChanges: 2 },
      ])
      expect(values).toEqual([!defaultChecked, !defaultChecked])
      expect(nativeValues).toEqual([!defaultChecked, !defaultChecked])
    })

    it.each(framework === 'Vue' ? ['checked', 'modelValue'] : ['checked'])('keeps controlled %s authoritative before and after parent commits', async (owner) => {
      const defaults = [false, true]
      const callbacks = defaults.map(() => vi.fn())
      const nativeChanges = defaults.map(() => vi.fn())
      const requested = defaults.map(() => [])
      const props = defaults.map((value, i) => ({ label: `受控${i}`, [owner]: value, defaultChecked: !value,
        onChange: (event) => { requested[i].push(event.target.checked); callbacks[i]() } }))
      const modelUpdates = defaults.map(() => vi.fn())
      if (framework === 'Vue') props.forEach((value, i) => { value['onUpdate:modelValue'] = modelUpdates[i] })
      const { host, update } = await mount(framework, props.map((value) => ({ name: 'Switch', props: value })), 'form')
      const form = host.querySelector('form'), inputs = within(host).getAllByRole('switch')
      inputs.forEach((input, i) => input.addEventListener('change', nativeChanges[i]))
      await resetForm(form)
      for (const [i, input] of inputs.entries()) {
        expect(input.checked).toBe(defaults[i])
        expect(input).toHaveAttribute('aria-checked', String(defaults[i]))
        expect(callbacks[i]).not.toHaveBeenCalled()
        expect(nativeChanges[i]).not.toHaveBeenCalled()
        await click(input)
        expect(input.checked).toBe(defaults[i])
        expect(requested[i]).toEqual([!defaults[i]])
        expect(nativeChanges[i]).toHaveBeenCalledTimes(1)
        await update(i, { ...props[i], [owner]: !defaults[i] })
      }
      await resetForm(form)
      for (const [i, input] of inputs.entries()) {
        expect(input.checked).toBe(!defaults[i])
        expect(input).toHaveAttribute('aria-checked', String(!defaults[i]))
        expect(callbacks[i]).toHaveBeenCalledTimes(1)
        expect(nativeChanges[i]).toHaveBeenCalledTimes(1)
        await click(input)
        expect(input.checked).toBe(!defaults[i])
        expect(requested[i]).toEqual([!defaults[i], defaults[i]])
        expect(callbacks[i]).toHaveBeenCalledTimes(2)
        expect(nativeChanges[i]).toHaveBeenCalledTimes(2)
        if (framework === 'Vue') expect(modelUpdates[i].mock.calls).toEqual([[!defaults[i]], [defaults[i]]])
      }
      console.info('reset-controlled-trace', JSON.stringify({ framework, owner, requested, checked: inputs.map((input) => input.checked), nativeChanges: nativeChanges.map((callback) => callback.mock.calls.length) }))
    })

    it.each([false, true])('honors a late canceled reset for defaultChecked=%s without extra changes', async (defaultChecked) => {
      const values = [], nativeChanges = vi.fn()
      const onChange = vi.fn((event) => values.push(event.target.checked))
      const { host } = await mount(framework, [{ name: 'Switch', props: { label: '可取消', defaultChecked, onChange } }], 'form')
      const input = within(host).getByRole('switch'), form = host.querySelector('form')
      input.addEventListener('change', nativeChanges)
      await click(input)
      const cancel = (event) => { if (event.target === form) event.preventDefault() }
      document.addEventListener('reset', cancel)
      try {
        await resetForm(form)
        expect(input.checked).toBe(!defaultChecked)
        expect(input).toHaveAttribute('aria-checked', String(!defaultChecked))
        expect(onChange).toHaveBeenCalledTimes(1)
        expect(nativeChanges).toHaveBeenCalledTimes(1)
        await click(input)
        expect(input.checked).toBe(defaultChecked)
        expect(input).toHaveAttribute('aria-checked', String(defaultChecked))
        expect(values).toEqual([!defaultChecked, defaultChecked])
        expect(nativeChanges).toHaveBeenCalledTimes(2)
      } finally { document.removeEventListener('reset', cancel) }
      await click(input)
      await resetForm(form)
      expect(input.checked).toBe(defaultChecked)
      expect(input).toHaveAttribute('aria-checked', String(defaultChecked))
      expect(onChange).toHaveBeenCalledTimes(3)
      expect(nativeChanges).toHaveBeenCalledTimes(3)
      console.info('reset-cancel-trace', JSON.stringify({ framework, defaultChecked, values, checked: input.checked, aria: input.getAttribute('aria-checked'), nativeChanges: nativeChanges.mock.calls.length }))
    })

    it('resolves the current external form owner, ignores others and handles repeated reset while disabled', async () => {
      const forms = [document.createElement('form'), document.createElement('form')]
      forms.forEach((form, i) => { form.id = `${framework}-reset-owner-${i}`; document.body.append(form) })
      const onChange = vi.fn(), nativeChanges = vi.fn()
      const props = { label: '外部表单', form: forms[0].id, defaultChecked: true, onChange }
      try {
        const { host, update } = await mount(framework, [{ name: 'Switch', props }])
        const input = within(host).getByRole('switch')
        input.addEventListener('change', nativeChanges)
        expect(input.form).toBe(forms[0])
        await click(input)
        await resetForm(forms[1])
        expect(input).not.toBeChecked()
        expect(input).toHaveAttribute('aria-checked', 'false')
        await update(0, { ...props, form: forms[1].id, defaultChecked: false })
        expect(input.form).toBe(forms[1])
        await resetForm(forms[0])
        expect(input).not.toBeChecked()
        await resetForm(forms[1])
        expect(input).toBeChecked()
        expect(input).toHaveAttribute('aria-checked', 'true')
        await click(input)
        await update(0, { ...props, form: forms[1].id, disabled: true })
        await act(async () => { forms[1].reset(); forms[1].reset(); await Promise.resolve(); await nextTick() })
        expect(input).toBeChecked()
        expect(input).toHaveAttribute('aria-checked', 'true')
        await click(input)
        expect(onChange).toHaveBeenCalledTimes(2)
        expect(nativeChanges).toHaveBeenCalledTimes(2)
        console.info('reset-owner-trace', JSON.stringify({ framework, owner: input.form.id, checked: input.checked, aria: input.getAttribute('aria-checked'), callbacks: onChange.mock.calls.length, nativeChanges: nativeChanges.mock.calls.length }))
      } finally { forms.forEach((form) => form.remove()) }
    })

    it('does not mutate a detached input when unmounted during a pending reset', async () => {
      const publicRef = { current: null }, onChange = vi.fn(), nativeChanges = vi.fn()
      const props = { label: '卸载', defaultChecked: false, onChange, ...(framework === 'React' ? { ref: publicRef } : {}) }
      const { host, unmount } = await mount(framework, [{ name: 'Switch', props }], 'form')
      const form = host.querySelector('form'), input = within(host).getByRole('switch')
      input.addEventListener('change', nativeChanges)
      if (framework === 'React') expect(publicRef.current).toBe(input)
      await click(input)
      await act(async () => {
        form.reset()
        unmount()
        input.checked = true
        input.setAttribute('aria-checked', 'detached-marker')
        await Promise.resolve()
        await nextTick()
      })
      // Do not call reset() on the detached form again: React can retain its native subtree,
      // and the browser would legitimately reset that detached input without any component listener.
      expect(input.isConnected).toBe(false)
      expect(input.checked).toBe(true)
      expect(input).toHaveAttribute('aria-checked', 'detached-marker')
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(nativeChanges).toHaveBeenCalledTimes(1)
      if (framework === 'React') expect(publicRef.current).toBeNull()
    })
  })
}

describe('Shared CSS contract (not pixel verification)', () => {
  it.each([
    ['Button', buttonCss, '.wui-btn:focus-visible', '.wui-btn'],
    ['TextField', textFieldCss, '.wui-text-field__input:focus-visible', '.wui-text-field__input'],
    ['Switch', switchCss, '.wui-switch__input:focus-visible + .wui-switch__track', '.wui-switch__knob'],
  ])('%s declares a token-based visible focus ring and reduced-motion opt-out', (_name, css, focusSelector, animatedSelector) => {
    const style = document.createElement('style')
    style.textContent = css
    document.head.append(style)
    try {
      const rules = Array.from(style.sheet.cssRules)
      const focus = rules.find((rule) => rule.selectorText === focusSelector)
      expect(focus?.style.getPropertyValue('outline')).toMatch(/solid.*var\(--winery-/)
      expect(focus?.style.getPropertyValue('outline-offset')).toBe('2px')
      const reduce = rules.find((rule) => rule.conditionText === '(prefers-reduced-motion: reduce)')
      const optOut = Array.from(reduce?.cssRules ?? []).find((rule) => rule.selectorText.split(',').map((selector) => selector.trim()).includes(animatedSelector))
      expect(optOut?.style.getPropertyValue('transition')).toBe('none')
    } finally { style.remove() }
  })
})

describe('Vue Switch modelValue compatibility', () => {
  it('prioritizes modelValue, emits one request and native change, then reflects the parent commit', async () => {
    const updateModel = vi.fn(), nativeChange = vi.fn()
    const props = { label: '模型', modelValue: false, checked: true, defaultChecked: true, 'onUpdate:modelValue': updateModel, onChange: nativeChange }
    const { host, update } = await mount('Vue', [{ name: 'Switch', props }])
    const input = within(host).getByRole('switch')
    expect(input).not.toBeChecked()
    await click(input)
    expect(updateModel).toHaveBeenCalledExactlyOnceWith(true)
    expect(nativeChange).toHaveBeenCalledTimes(1)
    expect(input).not.toBeChecked()
    expect(input).toHaveAttribute('aria-checked', 'false')
    await update(0, { ...props, modelValue: true })
    expect(input).toBeChecked()
    expect(input).toHaveAttribute('aria-checked', 'true')
  })
})
