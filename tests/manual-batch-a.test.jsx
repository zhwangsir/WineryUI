import { act, createElement } from 'react'
import { cleanup, fireEvent, render, within } from '@testing-library/react'
import { createApp, h, nextTick, ref } from 'vue'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { InputNumber as ReactInputNumber } from '../components/react/input-number.jsx'
import { Avatar as ReactAvatar } from '../components/react/avatar.jsx'
import { Breadcrumb as ReactBreadcrumb, BreadcrumbItem as ReactBreadcrumbItem } from '../components/react/breadcrumb.jsx'
import { Card as ReactCard } from '../components/react/card.jsx'
import { Menu as ReactMenu, MenuItem as ReactMenuItem } from '../components/react/menu.jsx'
import { Notification as ReactNotification } from '../components/react/notification.jsx'
import { Popover as ReactPopover } from '../components/react/popover.jsx'
import { Rate as ReactRate } from '../components/react/rate.jsx'
import { Slider as ReactSlider } from '../components/react/slider.jsx'
import { Steps as ReactSteps, Step as ReactStep } from '../components/react/steps.jsx'
import { Tag as ReactTag } from '../components/react/tag.jsx'
import { Timeline as ReactTimeline, TimelineItem as ReactTimelineItem } from '../components/react/timeline.jsx'
import { Upload as ReactUpload } from '../components/react/upload.jsx'

import VueInputNumber from '../components/vue/input-number.vue'
import VueAvatar from '../components/vue/avatar.vue'
import VueBreadcrumb from '../components/vue/breadcrumb.vue'
import VueBreadcrumbItem from '../components/vue/breadcrumb-item.vue'
import VueCard from '../components/vue/card.vue'
import VueMenu from '../components/vue/menu.vue'
import VueMenuItem from '../components/vue/menu-item.vue'
import VueNotification from '../components/vue/notification.vue'
import VuePopover from '../components/vue/popover.vue'
import VueRate from '../components/vue/rate.vue'
import VueSlider from '../components/vue/slider.vue'
import VueSteps from '../components/vue/steps.vue'
import VueStep from '../components/vue/step.vue'
import VueTag from '../components/vue/tag.vue'
import VueTimeline from '../components/vue/timeline.vue'
import VueTimelineItem from '../components/vue/timeline-item.vue'
import VueUpload from '../components/vue/upload.vue'

// Real components only: no mocks. React uses @testing-library/react, Vue uses createApp + h.
const css = (name) => readFileSync(resolve(process.cwd(), 'components/css', name), 'utf8')

const components = {
  React: {
    InputNumber: ReactInputNumber, Avatar: ReactAvatar,
    Breadcrumb: ReactBreadcrumb, BreadcrumbItem: ReactBreadcrumbItem,
    Card: ReactCard, Menu: ReactMenu, MenuItem: ReactMenuItem,
    Notification: ReactNotification, Popover: ReactPopover,
    Rate: ReactRate, Slider: ReactSlider, Steps: ReactSteps, Step: ReactStep,
    Tag: ReactTag, Timeline: ReactTimeline, TimelineItem: ReactTimelineItem,
    Upload: ReactUpload,
  },
  Vue: {
    InputNumber: VueInputNumber, Avatar: VueAvatar,
    Breadcrumb: VueBreadcrumb, BreadcrumbItem: VueBreadcrumbItem,
    Card: VueCard, Menu: VueMenu, MenuItem: VueMenuItem,
    Notification: VueNotification, Popover: VuePopover,
    Rate: VueRate, Slider: VueSlider, Steps: VueSteps, Step: VueStep,
    Tag: VueTag, Timeline: VueTimeline, TimelineItem: VueTimelineItem,
    Upload: VueUpload,
  },
}

const vueApps = []
const flush = async () => { await act(async () => { await nextTick() }) }

const buildTree = (framework, fixtures) => fixtures.map((fixture, index) => {
  const Comp = components[framework][fixture.name]
  const raw = { ...(fixture.props || {}) }
  // React 的 value 对应 Vue 的 modelValue；两端回调语义保持一致。
  if (framework === 'Vue' && 'value' in raw) { raw.modelValue = raw.value; delete raw.value }
  // React 的 onChange 对应 Vue 的「值变化」事件 update:modelValue。
  // Vue 的 change 是「提交层」事件（Element Plus 语义），必须在专属用例里单独断言，
  // 否则两者会被混为一谈（正是此前 update:modelValue 从未被断言的原因）。
  if (framework === 'Vue' && 'onChange' in raw && !('onUpdate:modelValue' in raw)) {
    raw['onUpdate:modelValue'] = raw.onChange
    delete raw.onChange
  }
  // React 的 onKeyDown 对应 Vue 的原生 keydown 监听名。
  if (framework === 'Vue' && 'onKeyDown' in raw) { raw.onKeydown = raw.onKeyDown; delete raw.onKeyDown }
  const props = { key: fixture.name + '-' + index, ...raw }
  const children = fixture.children ? buildTree(framework, fixture.children) : null
  if (framework === 'React') {
    return createElement(Comp, props, fixture.text !== undefined ? fixture.text : children)
  }
  const slots = fixture.text !== undefined
    ? { default: () => fixture.text }
    : (children ? { default: () => children } : undefined)
  return h(Comp, props, slots)
})

async function mount(framework, fixtures) {
  if (framework === 'React') {
    const result = render(createElement('div', null, buildTree(framework, fixtures)))
    return { host: result.container, unmount: result.unmount }
  }
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp({ render: () => h('div', null, buildTree(framework, fixtures)) })
  app.mount(host)
  const dispose = () => { app.unmount(); host.remove() }
  vueApps.push(dispose)
  await flush()
  return { host, unmount: () => { vueApps.splice(vueApps.indexOf(dispose), 1); dispose() } }
}

afterEach(() => {
  cleanup()
  vueApps.splice(0).reverse().forEach((unmount) => unmount())
  vi.useRealTimers()
})

const click = async (element) => { await act(async () => { element.click(); await nextTick() }) }

// 带坐标的点击：半星判定依赖 clientX 落在星形的左 / 右半区。
const clickAt = async (element, clientX) => {
  await act(async () => { fireEvent.click(element, { clientX }); await nextTick() })
}

// 等待 MutationObserver 回调及其引发的重渲染完成。
const settle = async () => { await flush(); await flush(); await flush() }

// 可更新 props 的挂载：React 用 rerender，Vue 用响应式 props。
const toVueProps = (props) => {
  if (!('value' in props)) return props
  const { value, ...rest } = props
  return { ...rest, modelValue: value }
}

const mountUpdatable = async (framework, name, initialProps) => {
  if (framework === 'React') {
    const Comp = components.React[name]
    const view = render(createElement(Comp, initialProps))
    await flush()
    return {
      host: view.container,
      update: async (next) => {
        await act(async () => { view.rerender(createElement(Comp, next)) })
        await flush()
      },
      unmount: view.unmount,
    }
  }
  const Comp = components.Vue[name]
  const state = ref(toVueProps(initialProps))
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp({ render: () => h(Comp, state.value) })
  app.mount(host)
  const dispose = () => { app.unmount(); host.remove() }
  vueApps.push(dispose)
  await flush()
  return {
    host,
    update: async (next) => { state.value = toVueProps(next); await flush() },
    unmount: () => { vueApps.splice(vueApps.indexOf(dispose), 1); dispose() },
  }
}

// 可动态增删 / 重排子节点的 Steps 挂载：序号取决于 DOM 位置，必须在变更后重算。
const mountDynamicSteps = async (framework, titles) => {
  if (framework === 'React') {
    const build = (list) => createElement(
      ReactSteps,
      { current: 1 },
      list.map((title) => createElement(ReactStep, { key: title, title })),
    )
    const view = render(build(titles))
    await settle()
    return {
      host: view.container,
      update: async (list) => {
        await act(async () => { view.rerender(build(list)) })
        await settle()
      },
      unmount: view.unmount,
    }
  }
  const list = ref([...titles])
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp({
    render: () => h(
      VueSteps,
      { current: 1 },
      { default: () => list.value.map((title) => h(VueStep, { key: title, title })) },
    ),
  })
  app.mount(host)
  const dispose = () => { app.unmount(); host.remove() }
  vueApps.push(dispose)
  await settle()
  return {
    host,
    update: async (next) => { list.value = [...next]; await settle() },
    unmount: () => { vueApps.splice(vueApps.indexOf(dispose), 1); dispose() },
  }
}

// jsdom 没有布局引擎：用可控的矩形替代 getBoundingClientRect。
const stubRect = (element, rect) => {
  element.getBoundingClientRect = () => ({
    left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0, ...rect,
  })
}

// Shared CSS contract: the two components that shipped without base rules must declare them.
describe('shared CSS contract', () => {
  it('declares the base breadcrumb rules and only paints separators through pseudo elements', () => {
    const breadcrumb = css('breadcrumb.css')
    for (const selector of [
      '.wui-breadcrumb', '.wui-breadcrumb__list', '.wui-breadcrumb__item',
      '.wui-breadcrumb__link', '.wui-breadcrumb__current', '.wui-breadcrumb__separator',
    ]) {
      expect(breadcrumb).toContain(selector)
    }
    expect(breadcrumb).toContain('.wui-breadcrumb--separator-slash .wui-breadcrumb__separator::before')
    expect(breadcrumb).toContain('.wui-breadcrumb--separator-arrow .wui-breadcrumb__separator::before')
    // content only applies to pseudo elements: a plain selector must not carry it.
    expect(breadcrumb).not.toMatch(/\.wui-breadcrumb__separator\s*\{[^}]*content:/)
  })

  it('declares the base rate rules including the half star', () => {
    const rate = css('rate.css')
    for (const selector of ['.wui-rate', '.wui-rate__star', '.wui-rate__star--active', '.wui-rate__star--half']) {
      expect(rate).toContain(selector)
    }
  })

  it('keeps every emitted modifier class defined in the matching stylesheet', () => {
    const expectations = {
      'avatar.css': ['.wui-avatar--medium', '.wui-avatar--circle', '.wui-avatar--square'],
      'card.css': ['.wui-card--bordered', '.wui-card--hoverable', '.wui-card__description'],
      'menu.css': ['.wui-menu--horizontal', '.wui-menu__submenu', '.wui-menu__submenu--open'],
      'popover.css': ['.wui-popover__content--bottom', '.wui-popover__content--top'],
      'slider.css': ['.wui-slider__thumb', '.wui-slider__value'],
      'steps.css': ['.wui-steps--horizontal', '.wui-steps--vertical', '.wui-step--process', '.wui-step--finish'],
      'tag.css': ['.wui-tag--default', '.wui-tag--medium', '.wui-tag--large'],
      'timeline.css': ['.wui-timeline__item--blue', '.wui-timeline__item--green'],
      'upload.css': ['.wui-upload--dragging', '.wui-upload__remove'],
    }
    for (const [file, selectors] of Object.entries(expectations)) {
      const source = css(file)
      for (const selector of selectors) expect(source).toContain(selector)
    }
  })
})

for (const framework of ['React', 'Vue']) {
  describe(framework + ' batch A component contract', () => {
    it('renders the breadcrumb structure with a real separator and honours the separator prop', async () => {
      const { host } = await mount(framework, [
        {
          name: 'Breadcrumb',
          props: { separator: '>' },
          children: [
            { name: 'BreadcrumbItem', props: { href: '/home' }, text: '首页' },
            { name: 'BreadcrumbItem', props: { separator: '/' }, text: '当前页' },
          ],
        },
      ])
      const nav = within(host).getByLabelText('面包屑导航')
      expect(nav.tagName).toBe('NAV')
      expect(nav.querySelector('ol')).toHaveClass('wui-breadcrumb__list')
      const items = within(host).getAllByRole('listitem')
      expect(items).toHaveLength(2)
      expect(items[0].querySelector('a')).toHaveAttribute('href', '/home')
      expect(items[0].querySelector('a')).toHaveClass('wui-breadcrumb__link')
      expect(items[1].querySelector('.wui-breadcrumb__current')).toHaveAttribute('aria-current', 'page')
      expect(items[0].querySelector('.wui-breadcrumb__separator-text').textContent).toBe('>')
      expect(items[1].querySelector('.wui-breadcrumb__separator-text').textContent).toBe('/')
    })

    it('renders avatar image, size, shape and falls back to the slot content', async () => {
      const { host } = await mount(framework, [
        { name: 'Avatar', props: { src: '/a.png', alt: '头像', size: 'large', shape: 'square' } },
        { name: 'Avatar', props: { size: 'small' }, text: 'W' },
      ])
      const avatars = host.querySelectorAll('.wui-avatar')
      expect(avatars).toHaveLength(2)
      expect(avatars[0]).toHaveClass('wui-avatar--large', 'wui-avatar--square')
      expect(avatars[0].querySelector('img')).toHaveAttribute('alt', '头像')
      expect(avatars[1]).toHaveClass('wui-avatar--small', 'wui-avatar--circle')
      expect(avatars[1]).toHaveTextContent('W')
    })

    it('renders the card title, description and body', async () => {
      const { host } = await mount(framework, [
        { name: 'Card', props: { title: '标题', description: '描述' }, text: '正文' },
      ])
      const card = host.querySelector('.wui-card')
      expect(card).toHaveClass('wui-card--bordered')
      expect(card.querySelector('.wui-card__header')).toHaveTextContent('标题')
      expect(card.querySelector('.wui-card__description')).toHaveTextContent('描述')
      expect(card.querySelector('.wui-card__body')).toHaveTextContent('正文')
    })

    it('keeps menu item semantics and suppresses clicks on disabled items', async () => {
      const picked = vi.fn()
      const { host } = await mount(framework, [
        {
          name: 'Menu',
          props: { mode: 'horizontal' },
          children: [
            { name: 'MenuItem', props: { label: '首页', icon: 'H', selected: true, onClick: picked } },
            { name: 'MenuItem', props: { label: '禁用', disabled: true, onClick: picked } },
          ],
        },
      ])
      const menu = host.querySelector('.wui-menu')
      expect(menu).toHaveClass('wui-menu--horizontal')
      expect(menu).toHaveAttribute('role', 'menubar')
      const items = within(host).getAllByRole('menuitem')
      expect(items[0]).toHaveAttribute('aria-current', 'true')
      expect(items[0]).toHaveTextContent('首页')
      expect(items[1]).toHaveAttribute('aria-disabled', 'true')
      await click(items[0])
      expect(picked).toHaveBeenCalledTimes(1)
      await click(items[1])
      expect(picked).toHaveBeenCalledTimes(1)
    })

    it('opens the popover on trigger activation, places it and closes on Escape', async () => {
      const { host } = await mount(framework, [
        { name: 'Popover', props: { content: '说明', placement: 'top' }, text: '触发' },
      ])
      const trigger = within(host).getByRole('button', { name: '触发' })
      expect(trigger).toHaveAttribute('aria-expanded', 'false')
      expect(trigger).toHaveAttribute('aria-haspopup', 'true')
      await click(trigger)
      const content = within(host).getByRole('tooltip')
      expect(content).toHaveTextContent('说明')
      expect(content).toHaveClass('wui-popover__content--top')
      expect(trigger).toHaveAttribute('aria-expanded', 'true')
      fireEvent.keyDown(trigger, { key: 'Escape' })
      await flush()
      expect(within(host).queryByRole('tooltip')).toBeNull()
    })

    it('rates with count, half stars, disabled state and keyboard navigation', async () => {
      const change = vi.fn()
      const { host } = await mount(framework, [
        { name: 'Rate', props: { value: 3.5, count: 5, allowHalf: true, onChange: change } },
      ])
      const stars = within(host).getAllByRole('radio')
      expect(stars).toHaveLength(5)
      expect(stars[3]).toHaveClass('wui-rate__star--half')
      expect(stars[2]).toHaveClass('wui-rate__star--active')
      expect(stars[3]).toHaveAttribute('aria-checked', 'true')
      await click(stars[1])
      expect(change).toHaveBeenCalledTimes(1)
      expect(change.mock.calls[0][0]).toBe(2)
      fireEvent.keyDown(stars[3], { key: 'ArrowRight' })
      await flush()
      expect(change.mock.calls[1][0]).toBe(4)

      const disabled = await mount(framework, [
        { name: 'Rate', props: { disabled: true, onChange: change } },
      ])
      const blocked = within(disabled.host).getAllByRole('radio')
      expect(blocked[0]).toBeDisabled()
      await click(blocked[0])
      expect(change).toHaveBeenCalledTimes(2)
    })

    it('drives the slider with the keyboard and exposes range semantics', async () => {
      const change = vi.fn()
      const { host } = await mount(framework, [
        { name: 'Slider', props: { value: 10, min: 0, max: 100, step: 5, onChange: change } },
      ])
      const thumb = within(host).getByRole('slider')
      expect(thumb).toHaveAttribute('aria-valuemin', '0')
      expect(thumb).toHaveAttribute('aria-valuemax', '100')
      expect(thumb).toHaveAttribute('aria-valuenow', '10')
      fireEvent.keyDown(thumb, { key: 'ArrowRight' })
      await flush()
      expect(change.mock.calls[0][0]).toBe(15)
      fireEvent.keyDown(thumb, { key: 'ArrowLeft' })
      await flush()
      expect(change.mock.calls[1][0]).toBe(5)
      fireEvent.keyDown(thumb, { key: 'Home' })
      await flush()
      expect(change.mock.calls[2][0]).toBe(0)
      fireEvent.keyDown(thumb, { key: 'End' })
      await flush()
      expect(change.mock.calls[3][0]).toBe(100)

      const disabled = await mount(framework, [
        { name: 'Slider', props: { value: 10, disabled: true, onChange: change } },
      ])
      const locked = within(disabled.host).getByRole('slider')
      expect(locked).toHaveAttribute('aria-disabled', 'true')
      fireEvent.keyDown(locked, { key: 'ArrowRight' })
      await flush()
      expect(change).toHaveBeenCalledTimes(4)
    })

    it('derives step status and numbering from the current step', async () => {
      const { host } = await mount(framework, [
        {
          name: 'Steps',
          props: { current: 1 },
          children: [
            { name: 'Step', props: { title: '一' } },
            { name: 'Step', props: { title: '二', description: '说明' } },
            { name: 'Step', props: { title: '三', status: 'error' } },
          ],
        },
      ])
      const steps = within(host).getAllByRole('listitem')
      expect(steps).toHaveLength(3)
      expect(steps[0]).toHaveClass('wui-step--finish')
      expect(steps[1]).toHaveClass('wui-step--process')
      expect(steps[1]).toHaveAttribute('aria-current', 'step')
      expect(steps[2]).toHaveClass('wui-step--error')
      expect(steps[0].querySelector('.wui-step__indicator')).toHaveTextContent('✓')
      expect(steps[1].querySelector('.wui-step__indicator')).toHaveTextContent('2')
      expect(steps[2].querySelector('.wui-step__description')?.textContent).toBeUndefined()
    })

    it('closes a tag once through a focusable close button', async () => {
      const close = vi.fn()
      const { host } = await mount(framework, [
        { name: 'Tag', props: { closable: true, size: 'large', color: 'accent', onClose: close }, text: '标签' },
      ])
      const tag = host.querySelector('.wui-tag')
      expect(tag).toHaveClass('wui-tag--accent', 'wui-tag--large')
      const button = within(host).getByRole('button', { name: '关闭标签' })
      expect(button).not.toHaveAttribute('tabindex', '-1')
      await click(button)
      expect(close).toHaveBeenCalledTimes(1)
    })

    it('renders timeline items with colour and label', async () => {
      const { host } = await mount(framework, [
        {
          name: 'Timeline',
          children: [
            { name: 'TimelineItem', props: { color: 'green', label: '昨天' }, text: '内容' },
          ],
        },
      ])
      const timeline = host.querySelector('.wui-timeline')
      expect(timeline).toHaveAttribute('role', 'list')
      const item = within(host).getByRole('listitem')
      expect(item).toHaveClass('wui-timeline__item--green')
      expect(item.querySelector('.wui-timeline__label')).toHaveTextContent('昨天')
      expect(item.querySelector('.wui-timeline__body')).toHaveTextContent('内容')
    })

    it('selects, lists and removes uploaded files and ignores disabled or mismatched input', async () => {
      const upload = vi.fn()
      const remove = vi.fn()
      const { host } = await mount(framework, [
        { name: 'Upload', props: { accept: '.txt', onUpload: upload, onRemove: remove } },
      ])
      const input = host.querySelector('input[type="file"]')
      const text = new File(['a'], 'a.txt', { type: 'text/plain' })
      const image = new File(['b'], 'b.png', { type: 'image/png' })
      fireEvent.change(input, { target: { files: [text, image] } })
      await flush()
      expect(upload).toHaveBeenCalledTimes(1)
      expect(upload.mock.calls[0][0]).toHaveLength(1)
      expect(upload.mock.calls[0][0][0].name).toBe('a.txt')
      expect(within(host).getByText('a.txt')).toBeInTheDocument()

      const removeButton = within(host).getByRole('button', { name: '移除 a.txt' })
      await click(removeButton)
      expect(remove).toHaveBeenCalledTimes(1)
      expect(within(host).queryByText('a.txt')).toBeNull()

      const disabled = await mount(framework, [
        { name: 'Upload', props: { disabled: true, onUpload: upload } },
      ])
      const dropzone = within(disabled.host).getByRole('button')
      expect(dropzone).toHaveAttribute('aria-disabled', 'true')
      fireEvent.change(disabled.host.querySelector('input[type="file"]'), { target: { files: [text] } })
      await flush()
      expect(upload).toHaveBeenCalledTimes(1)
    })

    it('closes the notification exactly once for manual and timed dismissal', async () => {
      vi.useFakeTimers()
      const close = vi.fn()
      const { host } = await mount(framework, [
        { name: 'Notification', props: { title: '标题', duration: 1000, onClose: close } },
      ])
      expect(within(host).getByRole('status')).toHaveTextContent('标题')
      await click(within(host).getByRole('button', { name: '关闭' }))
      expect(close).toHaveBeenCalledTimes(1)
      await act(async () => { vi.advanceTimersByTime(2000) })
      expect(close).toHaveBeenCalledTimes(1)

      const timed = vi.fn()
      const second = await mount(framework, [
        { name: 'Notification', props: { title: '自动', duration: 500, onClose: timed } },
      ])
      await act(async () => { vi.advanceTimersByTime(500) })
      expect(timed).toHaveBeenCalledTimes(1)
      expect(within(second.host).queryByRole('status')).toBeNull()
    })

    it('steps, clamps and formats the number input and keeps it keyboard operable', async () => {
      const change = vi.fn()
      const { host } = await mount(framework, [
        { name: 'InputNumber', props: { value: 5, min: 0, max: 10, step: 2, onChange: change } },
      ])
      const input = within(host).getByRole('spinbutton')
      expect(input).toHaveValue('5')
      expect(input).toHaveAttribute('aria-valuemin', '0')
      expect(input).toHaveAttribute('aria-valuemax', '10')
      expect(input).toHaveAttribute('aria-valuenow', '5')
      await click(within(host).getByRole('button', { name: '增加' }))
      expect(change.mock.calls[0][0]).toBe(7)
      await click(within(host).getByRole('button', { name: '减少' }))
      expect(change.mock.calls[1][0]).toBe(3)
      fireEvent.keyDown(input, { key: 'ArrowUp' })
      await flush()
      expect(change.mock.calls[2][0]).toBe(7)
      fireEvent.keyDown(input, { key: 'ArrowDown' })
      await flush()
      // 受控时每次操作都相对父级已提交的值计算。
      expect(change.mock.calls[3][0]).toBe(3)

      const bounded = await mount(framework, [
        { name: 'InputNumber', props: { value: 10, min: 0, max: 10, step: 1, onChange: change } },
      ])
      expect(within(bounded.host).getByRole('button', { name: '增加' })).toBeDisabled()

      const precise = await mount(framework, [
        { name: 'InputNumber', props: { value: 1.234, min: 0, max: 10, step: 1, precision: 2, onChange: change } },
      ])
      await click(within(precise.host).getByRole('button', { name: '增加' }))
      expect(change.mock.calls[4][0]).toBe(2.23)
    })
  })
}

// ---------------------------------------------------------------------------
// 缺陷回归用例：F1 / F2 / F3 / F4 / F5 / F10 / F13 / F14 / F15 / F16
// ---------------------------------------------------------------------------

const readSteps = (host) => Array.from(host.querySelectorAll('.wui-step')).map((step) => ({
  title: step.querySelector('.wui-step__title')?.textContent,
  indicator: step.querySelector('.wui-step__indicator')?.textContent,
  status: (step.className.match(/wui-step--(\w+)/) || [])[1],
  current: step.getAttribute('aria-current'),
}))

describe('F1 · input number renders a zero value consistently with aria-valuenow', () => {
  for (const framework of ['React', 'Vue']) {
    it(framework + ' shows 0 for numeric, string and default zero values', async () => {
      const numeric = await mount(framework, [{ name: 'InputNumber', props: { value: 0 } }])
      const numericInput = within(numeric.host).getByRole('spinbutton')
      expect(numericInput).toHaveValue('0')
      expect(numericInput).toHaveAttribute('aria-valuenow', '0')

      const text = await mount(framework, [{ name: 'InputNumber', props: { value: '0' } }])
      const textInput = within(text.host).getByRole('spinbutton')
      expect(textInput).toHaveValue('0')
      expect(textInput).toHaveAttribute('aria-valuenow', '0')

      const empty = await mount(framework, [{ name: 'InputNumber', props: { value: null } }])
      const emptyInput = within(empty.host).getByRole('spinbutton')
      expect(emptyInput).toHaveValue('')
      expect(emptyInput).not.toHaveAttribute('aria-valuenow')

      const uncontrolled = await mount(framework, [{ name: 'InputNumber', props: { defaultValue: 0 } }])
      const uncontrolledInput = within(uncontrolled.host).getByRole('spinbutton')
      expect(uncontrolledInput).toHaveValue('0')
      expect(uncontrolledInput).toHaveAttribute('aria-valuenow', '0')

      // 从空值切到 0 也必须写回输入框：Number("") === 0 会让这一步静默失效。
      const cleared = await mountUpdatable(framework, 'InputNumber', { value: null })
      const clearedInput = within(cleared.host).getByRole('spinbutton')
      expect(clearedInput).toHaveValue('')
      expect(clearedInput).not.toHaveAttribute('aria-valuenow')
      await cleared.update({ value: 0 })
      expect(clearedInput).toHaveValue('0')
      expect(clearedInput).toHaveAttribute('aria-valuenow', '0')
    })
  }
})

describe('F2 · steps renumber when children change', () => {
  for (const framework of ['React', 'Vue']) {
    it(framework + ' recomputes numbering after inserting a step', async () => {
      const { host, update } = await mountDynamicSteps(framework, ['一', '二', '三'])
      expect(readSteps(host)).toEqual([
        { title: '一', indicator: '✓', status: 'finish', current: null },
        { title: '二', indicator: '2', status: 'process', current: 'step' },
        { title: '三', indicator: '3', status: 'wait', current: null },
      ])
      await update(['零', '一', '二', '三'])
      expect(readSteps(host)).toEqual([
        { title: '零', indicator: '✓', status: 'finish', current: null },
        { title: '一', indicator: '2', status: 'process', current: 'step' },
        { title: '二', indicator: '3', status: 'wait', current: null },
        { title: '三', indicator: '4', status: 'wait', current: null },
      ])
    })

    it(framework + ' recomputes numbering after removing the first step', async () => {
      const { host, update } = await mountDynamicSteps(framework, ['一', '二', '三'])
      await update(['二', '三'])
      expect(readSteps(host)).toEqual([
        { title: '二', indicator: '✓', status: 'finish', current: null },
        { title: '三', indicator: '2', status: 'process', current: 'step' },
      ])
    })

    it(framework + ' recomputes numbering after reordering the steps', async () => {
      const { host, update } = await mountDynamicSteps(framework, ['一', '二', '三'])
      await update(['三', '一', '二'])
      expect(readSteps(host)).toEqual([
        { title: '三', indicator: '✓', status: 'finish', current: null },
        { title: '一', indicator: '2', status: 'process', current: 'step' },
        { title: '二', indicator: '3', status: 'wait', current: null },
      ])
    })
  }
})

describe('F3 · slider keyboard steps land on the same grid as the pointer', () => {
  for (const framework of ['React', 'Vue']) {
    it(framework + ' snaps arrow and page keys to the step size', async () => {
      const change = vi.fn()
      const { host } = await mount(framework, [
        { name: 'Slider', props: { value: 7, min: 0, max: 100, step: 5, onChange: change } },
      ])
      const thumb = within(host).getByRole('slider')
      fireEvent.keyDown(thumb, { key: 'ArrowRight' })
      await flush()
      expect(change.mock.calls[0][0]).toBe(10)
      fireEvent.keyDown(thumb, { key: 'ArrowLeft' })
      await flush()
      expect(change.mock.calls[1][0]).toBe(0)
      fireEvent.keyDown(thumb, { key: 'PageUp' })
      await flush()
      expect(change.mock.calls[2][0]).toBe(55)
      fireEvent.keyDown(thumb, { key: 'PageDown' })
      await flush()
      expect(change.mock.calls[3][0]).toBe(0)
    })

    it(framework + ' produces the same stepped value from the keyboard and the pointer', async () => {
      const keyboard = vi.fn()
      const pointer = vi.fn()
      const keyboardMount = await mount(framework, [
        { name: 'Slider', props: { value: 7, min: 0, max: 100, step: 5, onChange: keyboard } },
      ])
      fireEvent.keyDown(within(keyboardMount.host).getByRole('slider'), { key: 'ArrowRight' })
      await flush()

      const pointerMount = await mount(framework, [
        { name: 'Slider', props: { value: 0, min: 0, max: 100, step: 5, onChange: pointer } },
      ])
      const track = pointerMount.host.querySelector('.wui-slider__track')
      stubRect(track, { width: 100 })
      await act(async () => { fireEvent.mouseDown(track, { clientX: 12 }) })
      await flush()
      expect(pointer.mock.calls[0][0]).toBe(10)
      expect(keyboard.mock.calls[0][0]).toBe(pointer.mock.calls[0][0])
    })
  }
})

describe('F4 · input number keeps a caller supplied onKeyDown', () => {
  for (const framework of ['React', 'Vue']) {
    it(framework + ' calls the caller handler and still steps the value', async () => {
      const key = vi.fn()
      const change = vi.fn()
      const { host } = await mount(framework, [
        { name: 'InputNumber', props: { value: 5, min: 0, max: 10, step: 1, onChange: change, onKeyDown: key } },
      ])
      const input = within(host).getByRole('spinbutton')
      fireEvent.keyDown(input, { key: 'ArrowUp' })
      await flush()
      expect(key).toHaveBeenCalledTimes(1)
      expect(change.mock.calls[0][0]).toBe(6)
      fireEvent.keyDown(input, { key: 'ArrowDown' })
      await flush()
      expect(key).toHaveBeenCalledTimes(2)
      expect(change.mock.calls[1][0]).toBe(4)
    })
  }
})

describe('F5 · notification re-times when the duration changes', () => {
  for (const framework of ['React', 'Vue']) {
    it(framework + ' closes with the new duration', async () => {
      vi.useFakeTimers()
      const close = vi.fn()
      const { host, update } = await mountUpdatable(framework, 'Notification', {
        title: '标题', duration: 1000, onClose: close,
      })
      await update({ title: '标题', duration: 500, onClose: close })
      await act(async () => { vi.advanceTimersByTime(499) })
      expect(close).not.toHaveBeenCalled()
      await act(async () => { vi.advanceTimersByTime(1) })
      expect(close).toHaveBeenCalledTimes(1)
      expect(within(host).queryByRole('alert')).toBeNull()
    })
  }
})

describe('F10 · input number and rate event contracts', () => {
  it('triggers the value change event at the same moment in both frameworks', async () => {
    const recorded = {}
    for (const framework of ['React', 'Vue']) {
      const change = vi.fn()
      const { host } = await mount(framework, [
        { name: 'InputNumber', props: { value: 5, min: 0, max: 10, step: 2, onChange: change } },
      ])
      await click(within(host).getByRole('button', { name: '增加' }))
      fireEvent.keyDown(within(host).getByRole('spinbutton'), { key: 'ArrowUp' })
      await flush()
      recorded[framework] = change.mock.calls.map((call) => call[0])
    }
    expect(recorded.React).toEqual([7, 7])
    expect(recorded.Vue).toEqual(recorded.React)
  })

  it('fires the value change event exactly once per operation in both frameworks', async () => {
    for (const framework of ['React', 'Vue']) {
      const change = vi.fn()
      const { host } = await mount(framework, [
        { name: 'InputNumber', props: { value: 5, min: 0, max: 10, step: 2, onChange: change } },
      ])
      await click(within(host).getByRole('button', { name: '增加' }))
      expect(change).toHaveBeenCalledTimes(1)
      expect(change).toHaveBeenLastCalledWith(7)
      fireEvent.keyDown(within(host).getByRole('spinbutton'), { key: 'ArrowUp' })
      await flush()
      expect(change).toHaveBeenCalledTimes(2)
      expect(change).toHaveBeenLastCalledWith(7)
    }
  })

  it('keeps the Element Plus value and commit events apart for the Vue input number', async () => {
    const update = vi.fn()
    const commit = vi.fn()
    const { host } = await mount('Vue', [{
      name: 'InputNumber',
      props: { modelValue: 5, 'onUpdate:modelValue': update, onChange: commit },
    }])
    const input = within(host).getByRole('spinbutton')
    fireEvent.input(input, { target: { value: '7' } })
    await flush()
    // 输入过程中只触发值变化层。
    expect(update).toHaveBeenCalledTimes(1)
    expect(update).toHaveBeenLastCalledWith(7)
    expect(commit).not.toHaveBeenCalled()
    // 提交（失焦 / 回车）时才触发提交层。
    fireEvent.change(input, { target: { value: '7' } })
    await flush()
    expect(commit).toHaveBeenCalledTimes(1)
    expect(commit).toHaveBeenLastCalledWith(7)
  })

  it('only reports a Vue rate change when the rating really changes', async () => {
    const update = vi.fn()
    const commit = vi.fn()
    // 受控用法：父级回写 modelValue，提交层才能判断数值是否真的发生变化（Element Plus 语义）。
    const rating = ref(3)
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp({
      render: () => h(VueRate, {
        modelValue: rating.value,
        'onUpdate:modelValue': (value) => { update(value); rating.value = value },
        onChange: commit,
      }),
    })
    app.mount(host)
    vueApps.push(() => { app.unmount(); host.remove() })
    await flush()
    const stars = within(host).getAllByRole('radio')
    await click(stars[1])
    expect(update).toHaveBeenLastCalledWith(2)
    expect(commit).toHaveBeenLastCalledWith(2)
    await click(stars[1])
    expect(update).toHaveBeenCalledTimes(2)
    expect(commit).toHaveBeenCalledTimes(1)
  })
})

describe('F13 / F14 · rate hover preview and checked semantics', () => {
  for (const framework of ['React', 'Vue']) {
    it(framework + ' previews the half star on the left side and the full star on the right', async () => {
      const { host } = await mount(framework, [
        { name: 'Rate', props: { value: 3.5, count: 5, allowHalf: true } },
      ])
      const stars = within(host).getAllByRole('radio')
      stubRect(stars[3], { width: 20 })
      await act(async () => { fireEvent.mouseMove(stars[3], { clientX: 5 }) })
      await flush()
      expect(stars[3]).toHaveClass('wui-rate__star--half')
      expect(stars[3]).not.toHaveClass('wui-rate__star--active')
      await act(async () => { fireEvent.mouseMove(stars[3], { clientX: 15 }) })
      await flush()
      expect(stars[3]).toHaveClass('wui-rate__star--active')
      expect(stars[3]).not.toHaveClass('wui-rate__star--half')
      await act(async () => { fireEvent.mouseOut(stars[3]); fireEvent.mouseLeave(stars[3]) })
      await flush()
      expect(stars[3]).toHaveClass('wui-rate__star--half')
      expect(stars[3]).not.toHaveClass('wui-rate__star--active')
    })

    it(framework + ' keeps the half star when the pointer position cannot be measured', async () => {
      const { host } = await mount(framework, [
        { name: 'Rate', props: { value: 3.5, count: 5, allowHalf: true } },
      ])
      const stars = within(host).getAllByRole('radio')
      await act(async () => { fireEvent.mouseOver(stars[3]); fireEvent.mouseEnter(stars[3]) })
      await flush()
      expect(stars[3]).toHaveClass('wui-rate__star--half')
      expect(stars[3]).not.toHaveClass('wui-rate__star--active')
    })

    it(framework + ' marks no star as checked while the rating is zero', async () => {
      const { host } = await mount(framework, [{ name: 'Rate', props: { value: 0, count: 5 } }])
      const stars = within(host).getAllByRole('radio')
      expect(stars.map((star) => star.getAttribute('aria-checked'))).toEqual([
        'false', 'false', 'false', 'false', 'false',
      ])
      // 未评分时仍要保留键盘可达的焦点星。
      expect(stars[0]).toHaveAttribute('tabindex', '0')
    })
  }
})

describe('F15 · input number keeps a rounded value inside the range', () => {
  for (const framework of ['React', 'Vue']) {
    it(framework + ' never rounds a value below min or above max', async () => {
      const change = vi.fn()
      const { host } = await mount(framework, [{
        name: 'InputNumber',
        props: { value: 0.04, min: 0.04, max: 10, step: 0.001, precision: 1, onChange: change },
      }])
      await click(within(host).getByRole('button', { name: '增加' }))
      expect(change).toHaveBeenCalledTimes(1)
      const value = change.mock.calls[0][0]
      expect(value).toBeGreaterThanOrEqual(0.04)
      expect(value).toBeLessThanOrEqual(10)
    })
  }
})

describe('F16 · notification live region semantics', () => {
  it('uses status for non-error types and alert for error/danger with matching aria-live in both frameworks', async () => {
    const snapshot = {}
    for (const framework of ['React', 'Vue']) {
      const { host } = await mount(framework, [{ name: 'Notification', props: { title: '标题', duration: 0 } }])
      const notice = within(host).getByRole('status')
      expect(notice).toHaveAttribute('aria-live', 'polite')
      snapshot[framework] = {
        infoRole: notice.getAttribute('role'),
        infoLive: notice.getAttribute('aria-live'),
      }
      for (const type of ['error', 'danger']) {
        const { host: errorHost } = await mount(framework, [
          { name: 'Notification', props: { type, title: '错误', duration: 0 } },
        ])
        const alert = within(errorHost).getByRole('alert')
        expect(alert).toHaveAttribute('aria-live', 'assertive')
        snapshot[framework][type] = {
          role: alert.getAttribute('role'),
          live: alert.getAttribute('aria-live'),
        }
      }
    }
    expect(snapshot.React).toEqual({
      infoRole: 'status',
      infoLive: 'polite',
      error: { role: 'alert', live: 'assertive' },
      danger: { role: 'alert', live: 'assertive' },
    })
    expect(snapshot.Vue).toEqual(snapshot.React)
  })
})

describe('coverage gaps · uncontrolled input, slider dragging and half star clicks', () => {
  for (const framework of ['React', 'Vue']) {
    it(framework + ' starts from the uncontrolled default value', async () => {
      const { host } = await mount(framework, [
        { name: 'InputNumber', props: { defaultValue: 3, min: 0, max: 10, step: 1 } },
      ])
      const input = within(host).getByRole('spinbutton')
      expect(input).toHaveValue('3')
      expect(input).toHaveAttribute('aria-valuenow', '3')
      await click(within(host).getByRole('button', { name: '增加' }))
      await flush()
      expect(input).toHaveValue('4')
      expect(input).toHaveAttribute('aria-valuenow', '4')
    })

    it(framework + ' follows the pointer while the slider is dragged', async () => {
      const change = vi.fn()
      const { host } = await mount(framework, [
        { name: 'Slider', props: { value: 0, min: 0, max: 100, step: 1, onChange: change } },
      ])
      const track = host.querySelector('.wui-slider__track')
      stubRect(track, { width: 100 })
      await act(async () => { fireEvent.mouseDown(track, { clientX: 30 }) })
      await flush()
      expect(change.mock.calls[0][0]).toBe(30)
      await act(async () => { fireEvent.mouseMove(document, { clientX: 70 }) })
      await flush()
      expect(change.mock.calls[1][0]).toBe(70)
    })

    it(framework + ' selects the half star when the pointer is on the left half', async () => {
      const change = vi.fn()
      const { host } = await mount(framework, [
        { name: 'Rate', props: { value: 0, count: 5, allowHalf: true, onChange: change } },
      ])
      const stars = within(host).getAllByRole('radio')
      stubRect(stars[3], { width: 20 })
      await clickAt(stars[3], 5)
      expect(change).toHaveBeenLastCalledWith(3.5)
      await clickAt(stars[3], 15)
      expect(change).toHaveBeenLastCalledWith(4)
    })
  }
})
