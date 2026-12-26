import { act, cloneElement, createElement, isValidElement } from 'react'
import { cleanup, fireEvent, render, within } from '@testing-library/react'
import { createApp, h, nextTick } from 'vue'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import {
  Menu as ReactMenu,
  MenuItem as ReactMenuItem,
  MenuSubmenu as ReactMenuSubmenu,
} from '../components/react/menu.jsx'
import { Popover as ReactPopover } from '../components/react/popover.jsx'
import {
  Breadcrumb as ReactBreadcrumb,
  BreadcrumbItem as ReactBreadcrumbItem,
} from '../components/react/breadcrumb.jsx'
import { Upload as ReactUpload } from '../components/react/upload.jsx'
import { Card as ReactCard, CardMeta as ReactCardMeta } from '../components/react/card.jsx'

import VueMenu from '../components/vue/menu.vue'
import VueMenuItem from '../components/vue/menu-item.vue'
import VuePopover from '../components/vue/popover.vue'
import VueBreadcrumb from '../components/vue/breadcrumb.vue'
import VueBreadcrumbItem from '../components/vue/breadcrumb-item.vue'
import VueUpload from '../components/vue/upload.vue'
import VueCard from '../components/vue/card.vue'

// 真实组件、真实挂载，只 stub 浏览器 API（这里没有需要 stub 的行为）。
const css = (name) => readFileSync(resolve(process.cwd(), 'components/css', name), 'utf8')

const ReactComponents = {
  Menu: ReactMenu,
  MenuItem: ReactMenuItem,
  MenuSubmenu: ReactMenuSubmenu,
  Popover: ReactPopover,
  Breadcrumb: ReactBreadcrumb,
  BreadcrumbItem: ReactBreadcrumbItem,
  Upload: ReactUpload,
  Card: ReactCard,
  CardMeta: ReactCardMeta,
}

// Vue 端用 menu-item 的 submenu 模式承载 React 的 MenuSubmenu。
const VueComponents = {
  Menu: VueMenu,
  MenuItem: VueMenuItem,
  MenuSubmenu: VueMenuItem,
  Popover: VuePopover,
  Breadcrumb: VueBreadcrumb,
  BreadcrumbItem: VueBreadcrumbItem,
  Upload: VueUpload,
  Card: VueCard,
}

const vueApps = []
const flush = async () => {
  await act(async () => {
    await nextTick()
  })
}

// 统一的节点构造：同一份用例可以同时喂给 React 与 Vue。
const vnode = (framework, name, props = {}, children = null) => {
  if (framework === 'React') {
    const kids = Array.isArray(children)
      ? children.map((child, index) => (isValidElement(child) ? cloneElement(child, { key: index }) : child))
      : children
    return createElement(ReactComponents[name], props, kids ?? undefined)
  }
  const vueProps = { ...props }
  if (name === 'MenuSubmenu') vueProps.submenu = true
  let slots
  if (children === null || children === undefined) {
    slots = undefined
  } else if (
    !Array.isArray(children) &&
    typeof children === 'object' &&
    Object.values(children).every((value) => typeof value === 'function')
  ) {
    slots = children
  } else {
    slots = { default: () => children }
  }
  return h(VueComponents[name], vueProps, slots)
}

const raw = (framework, tag, props = {}, children = null) =>
  framework === 'React'
    ? createElement(tag, props, children ?? undefined)
    : h(tag, props, children ?? undefined)

async function mount(framework, build) {
  if (framework === 'React') {
    const result = render(build())
    return { host: result.container, unmount: result.unmount }
  }
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp({ render: () => build() })
  app.mount(host)
  const dispose = () => {
    app.unmount()
    host.remove()
  }
  vueApps.push(dispose)
  await flush()
  return {
    host,
    unmount: () => {
      vueApps.splice(vueApps.indexOf(dispose), 1)
      dispose()
    },
  }
}

afterEach(() => {
  cleanup()
  vueApps.splice(0).reverse().forEach((unmount) => unmount())
})

// React 用 mouseover/mouseout 合成 enter/leave，Vue 监听原生 mouseenter/mouseleave，
// 两端都派发才会在各自框架里触发一次（另一端会忽略它）。
const hover = async (element) => {
  fireEvent.mouseOver(element)
  fireEvent.mouseEnter(element)
  await flush()
}

const unhover = async (element) => {
  fireEvent.mouseOut(element)
  fireEvent.mouseLeave(element)
  await flush()
}

// 直接调用 DOM focus() 会触发框架内的状态更新，需要包在 act 里。
const focusElement = async (element) => {
  await act(async () => {
    element.focus()
  })
}

const FRAMEWORKS = ['React', 'Vue']

describe('F8 · Menu 子菜单展开入口', () => {
  for (const framework of FRAMEWORKS) {
    it(`${framework}: 点击触发器展开/收起，并回传开合状态`, async () => {
      const changes = []
      const { host } = await mount(framework, () =>
        vnode(framework, 'Menu', {}, [
          vnode(
            framework,
            'MenuSubmenu',
            { label: '文件', onOpenChange: (next) => changes.push(next) },
            [vnode(framework, 'MenuItem', { label: '新建' })]
          ),
        ])
      )

      const submenu = host.querySelector('.wui-menu__submenu')
      const trigger = within(host).getByText('文件')
      expect(submenu).toHaveAttribute('aria-expanded', 'false')
      expect(submenu).not.toHaveClass('wui-menu__submenu--open')

      fireEvent.click(trigger)
      await flush()
      expect(submenu).toHaveClass('wui-menu__submenu--open')
      expect(submenu).toHaveAttribute('aria-expanded', 'true')
      expect(changes).toEqual([true])

      fireEvent.click(trigger)
      await flush()
      expect(submenu).not.toHaveClass('wui-menu__submenu--open')
      expect(submenu).toHaveAttribute('aria-expanded', 'false')
      expect(changes).toEqual([true, false])
    })

    it(`${framework}: Enter/Space 切换展开，ArrowRight 进入子菜单，ArrowLeft/Escape 收起`, async () => {
      const { host } = await mount(framework, () =>
        vnode(framework, 'Menu', {}, [
          vnode(
            framework,
            'MenuSubmenu',
            { label: '文件' },
            [
              vnode(framework, 'MenuItem', { label: '新建' }),
              vnode(framework, 'MenuItem', { label: '保存' }),
            ]
          ),
        ])
      )

      const submenu = host.querySelector('.wui-menu__submenu')
      const trigger = within(host).getByText('文件')

      fireEvent.keyDown(trigger, { key: 'Enter' })
      await flush()
      expect(submenu).toHaveClass('wui-menu__submenu--open')

      fireEvent.keyDown(trigger, { key: 'ArrowRight' })
      await flush()
      expect(submenu).toHaveClass('wui-menu__submenu--open')
      const first = host.querySelector('.wui-menu__submenu-list .wui-menu__item')
      expect(document.activeElement).toBe(first)

      fireEvent.keyDown(first, { key: 'ArrowLeft' })
      await flush()
      expect(submenu).not.toHaveClass('wui-menu__submenu--open')
      expect(document.activeElement).toBe(submenu)

      fireEvent.keyDown(trigger, { key: 'ArrowRight' })
      await flush()
      expect(submenu).toHaveClass('wui-menu__submenu--open')
      fireEvent.keyDown(trigger, { key: 'Escape' })
      await flush()
      expect(submenu).not.toHaveClass('wui-menu__submenu--open')
    })

    it(`${framework}: 受控 open 以外部为准，只回传意图`, async () => {
      const changes = []
      const { host } = await mount(framework, () =>
        vnode(
          framework,
          'Menu',
          {},
          [
            vnode(
              framework,
              'MenuSubmenu',
              { label: '文件', open: false, onOpenChange: (next) => changes.push(next) },
              [vnode(framework, 'MenuItem', { label: '新建' })]
            ),
          ]
        )
      )

      const submenu = host.querySelector('.wui-menu__submenu')
      fireEvent.click(within(host).getByText('文件'))
      await flush()
      // 外部仍然传 false：组件不得自行改变展开态。
      expect(submenu).not.toHaveClass('wui-menu__submenu--open')
      expect(submenu).toHaveAttribute('aria-expanded', 'false')
      expect(changes).toEqual([true])
    })

    it(`${framework}: 点击子项不会反向收起父级子菜单`, async () => {
      const changes = []
      const picked = []
      const { host } = await mount(framework, () =>
        vnode(framework, 'Menu', {}, [
          vnode(
            framework,
            'MenuSubmenu',
            { label: '文件', onOpenChange: (next) => changes.push(next) },
            [
              vnode(framework, 'MenuItem', {
                label: '新建',
                onClick: () => picked.push('新建'),
              }),
            ]
          ),
        ])
      )

      const submenu = host.querySelector('.wui-menu__submenu')
      fireEvent.click(within(host).getByText('文件'))
      await flush()
      expect(submenu).toHaveClass('wui-menu__submenu--open')

      fireEvent.click(within(host).getByText('新建'))
      await flush()
      expect(picked).toEqual(['新建'])
      expect(submenu).toHaveClass('wui-menu__submenu--open')
      expect(changes).toEqual([true])
    })
  }

  it('CSS：收起态 display:none，展开态才显示子菜单', () => {
    const source = css('menu.css')
    expect(source).toMatch(/\.wui-menu__submenu-list\s*\{[^}]*display:\s*none/)
    expect(source).toMatch(/\.wui-menu__submenu--open\s*>\s*\.wui-menu__submenu-list\s*\{[^}]*display:\s*flex/)
  })
})

describe('F9 · Menu 键盘方向键导航', () => {
  for (const framework of FRAMEWORKS) {
    it(`${framework}: roving tabindex 只有一项可聚焦，禁用项被跳过`, async () => {
      const { host } = await mount(framework, () =>
        vnode(framework, 'Menu', {}, [
          vnode(framework, 'MenuItem', { label: '一' }),
          vnode(framework, 'MenuItem', { label: '二', disabled: true }),
          vnode(framework, 'MenuItem', { label: '三' }),
        ])
      )

      const items = host.querySelectorAll('.wui-menu__item')
      expect(items).toHaveLength(3)
      expect(items[0]).toHaveAttribute('tabindex', '0')
      expect(items[1]).toHaveAttribute('tabindex', '-1')
      expect(items[2]).toHaveAttribute('tabindex', '-1')

      await focusElement(items[0])
      fireEvent.keyDown(items[0], { key: 'ArrowDown' })
      await flush()
      // 禁用项被跳过，焦点落到第三项。
      expect(document.activeElement).toBe(items[2])

      fireEvent.keyDown(items[2], { key: 'Home' })
      await flush()
      expect(document.activeElement).toBe(items[0])

      fireEvent.keyDown(items[0], { key: 'End' })
      await flush()
      expect(document.activeElement).toBe(items[2])

      fireEvent.keyDown(items[2], { key: 'ArrowUp' })
      await flush()
      expect(document.activeElement).toBe(items[0])
    })

    it(`${framework}: 展开后可用方向键进入与退出子菜单`, async () => {
      const { host } = await mount(framework, () =>
        vnode(framework, 'Menu', {}, [
          vnode(framework, 'MenuItem', { label: '首页' }),
          vnode(
            framework,
            'MenuSubmenu',
            { label: '文件' },
            [
              vnode(framework, 'MenuItem', { label: '新建' }),
              vnode(framework, 'MenuItem', { label: '保存' }),
            ]
          ),
        ])
      )

      const items = host.querySelectorAll('.wui-menu > .wui-menu__item')
      const submenu = host.querySelector('.wui-menu__submenu')
      // 子菜单触发器本身就是那个 role=menuitem 的 li，它承担焦点。
      const trigger = submenu
      const nested = host.querySelectorAll('.wui-menu__submenu-list .wui-menu__item')

      await focusElement(items[0])
      fireEvent.keyDown(items[0], { key: 'ArrowDown' })
      await flush()
      expect(document.activeElement).toBe(trigger)

      fireEvent.keyDown(trigger, { key: 'ArrowRight' })
      await flush()
      expect(document.activeElement).toBe(nested[0])

      fireEvent.keyDown(nested[0], { key: 'ArrowDown' })
      await flush()
      expect(document.activeElement).toBe(nested[1])

      fireEvent.keyDown(nested[1], { key: 'Escape' })
      await flush()
      expect(submenu).not.toHaveClass('wui-menu__submenu--open')
      expect(document.activeElement).toBe(trigger)
    })
  }
})

describe('F6 · Popover 关闭态不输出悬空 aria-controls', () => {
  for (const framework of FRAMEWORKS) {
    it(`${framework}: 关闭态无 aria-controls，展开态指向真实节点`, async () => {
      const { host } = await mount(framework, () =>
        vnode(framework, 'Popover', { content: '说明' }, '触发')
      )

      const trigger = host.querySelector('.wui-popover__trigger')
      expect(trigger).not.toHaveAttribute('aria-controls')

      fireEvent.click(trigger)
      await flush()
      const content = host.querySelector('.wui-popover__content')
      expect(content).not.toBeNull()
      expect(trigger).toHaveAttribute('aria-controls', content.id)
      expect(host.querySelector('#' + CSS.escape(content.id))).toBe(content)

      fireEvent.click(trigger)
      await flush()
      expect(host.querySelector('.wui-popover__content')).toBeNull()
      expect(host.querySelector('.wui-popover__trigger')).not.toHaveAttribute('aria-controls')
    })
  }
})

describe('F7 · Popover 触发器内嵌原生 button 时只切换一次', () => {
  for (const framework of FRAMEWORKS) {
    it(`${framework}: Enter 触发的原生 click 不再叠加第二次切换`, async () => {
      const changes = []
      const { host } = await mount(framework, () =>
        vnode(
          framework,
          'Popover',
          { content: '说明', onOpenChange: (next) => changes.push(next) },
          raw(framework, 'button', { type: 'button' }, '原生按钮')
        )
      )

      const button = host.querySelector('button')
      // 浏览器在 Enter 的 keydown 之后派发原生 click，这里按同样的顺序复现。
      fireEvent.keyDown(button, { key: 'Enter' })
      fireEvent.click(button)
      await flush()
      expect(changes).toEqual([true])

      fireEvent.keyDown(button, { key: 'Enter' })
      fireEvent.click(button)
      await flush()
      expect(changes).toEqual([true, false])
    })

    it(`${framework}: 非原生控件的 Enter 仍切换一次`, async () => {
      const changes = []
      const { host } = await mount(framework, () =>
        vnode(
          framework,
          'Popover',
          { content: '说明', onOpenChange: (next) => changes.push(next) },
          '触发'
        )
      )

      const trigger = host.querySelector('.wui-popover__trigger')
      fireEvent.keyDown(trigger, { key: 'Enter' })
      await flush()
      expect(changes).toEqual([true])
    })
  }
})

describe('F11 · Breadcrumb separator 变体', () => {
  for (const framework of FRAMEWORKS) {
    it(`${framework}: slash / arrow 变体输出修饰类与对应字形`, async () => {
      const slash = await mount(framework, () =>
        vnode(framework, 'Breadcrumb', { separator: 'slash' }, [
          vnode(framework, 'BreadcrumbItem', { href: '/home' }, '首页'),
          vnode(framework, 'BreadcrumbItem', {}, '当前页'),
        ])
      )
      const slashNav = slash.host.querySelector('nav')
      expect(slashNav).toHaveClass('wui-breadcrumb--separator-slash')
      const slashText = slash.host.querySelector('.wui-breadcrumb__separator-text')
      expect(slashText.textContent).toBe('/')

      const arrow = await mount(framework, () =>
        vnode(framework, 'Breadcrumb', { separator: 'arrow' }, [
          vnode(framework, 'BreadcrumbItem', { href: '/home' }, '首页'),
          vnode(framework, 'BreadcrumbItem', {}, '当前页'),
        ])
      )
      const arrowNav = arrow.host.querySelector('nav')
      expect(arrowNav).toHaveClass('wui-breadcrumb--separator-arrow')
      expect(arrowNav).not.toHaveClass('wui-breadcrumb--separator-slash')
      const arrowText = arrow.host.querySelector('.wui-breadcrumb__separator-text')
      expect(arrowText.textContent).toBe('>')

      // 变体是具名分隔符，不是禁用任意字形。
      const plain = await mount(framework, () =>
        vnode(framework, 'Breadcrumb', { separator: '·' }, [
          vnode(framework, 'BreadcrumbItem', {}, '当前页'),
        ])
      )
      expect(plain.host.querySelector('nav')).not.toHaveClass('wui-breadcrumb--separator-slash')
      expect(plain.host.querySelector('.wui-breadcrumb__separator-text').textContent).toBe('·')
    })
  }

  it('CSS：两个变体类都有对应的伪元素字形', () => {
    const source = css('breadcrumb.css')
    expect(source).toContain('.wui-breadcrumb--separator-slash .wui-breadcrumb__separator::before')
    expect(source).toContain('.wui-breadcrumb--separator-arrow .wui-breadcrumb__separator::before')
  })
})

describe('F12 · Upload 文件大小', () => {
  for (const framework of FRAMEWORKS) {
    it(`${framework}: 拖拽入队的文件渲染文件大小`, async () => {
      const { host } = await mount(framework, () => vnode(framework, 'Upload', { multiple: true }))

      const dropzone = host.querySelector('.wui-upload__dropzone')
      fireEvent.dragOver(dropzone)
      await flush()
      expect(host.querySelector('.wui-upload')).toHaveClass('wui-upload--dragging')

      const file = new File(['x'.repeat(2048)], 'big.txt', { type: 'text/plain' })
      fireEvent.drop(dropzone, { dataTransfer: { files: [file] } })
      await flush()
      expect(host.querySelector('.wui-upload')).not.toHaveClass('wui-upload--dragging')
      expect(host.querySelector('.wui-upload__file-name').textContent).toBe('big.txt')
      expect(host.querySelector('.wui-upload__file-size').textContent.trim()).toBe('2 KB')
    })
  }

  it('CSS：文件大小样式不再是死规则', () => {
    expect(css('upload.css')).toContain('.wui-upload__file-size')
  })
})

describe('验收点名的其余缺口', () => {
  for (const framework of FRAMEWORKS) {
    it(`${framework}: Popover hover 触发器展开，内容节点在根节点内`, async () => {
      const { host } = await mount(framework, () =>
        vnode(framework, 'Popover', { trigger: 'hover', content: '说明' }, '触发')
      )

      const root = host.querySelector('.wui-popover')
      const trigger = host.querySelector('.wui-popover__trigger')
      await hover(trigger)
      await hover(root)
      const content = host.querySelector('.wui-popover__content')
      expect(content).not.toBeNull()
      // 内容挂在根节点里，指针从触发器移到内容上不会触发收起。
      expect(root.contains(content)).toBe(true)

      await unhover(trigger)
      await unhover(root)
      expect(host.querySelector('.wui-popover__content')).toBeNull()
    })

    it(`${framework}: Popover 点击外部关闭`, async () => {
      const { host } = await mount(framework, () =>
        vnode(framework, 'Popover', { content: '说明' }, '触发')
      )

      const trigger = host.querySelector('.wui-popover__trigger')
      fireEvent.click(trigger)
      await flush()
      expect(host.querySelector('.wui-popover__content')).not.toBeNull()

      fireEvent.mouseDown(document.body)
      await flush()
      expect(host.querySelector('.wui-popover__content')).toBeNull()
    })

    it(`${framework}: Card 的 meta 区域`, async () => {
      const { host } = await mount(framework, () =>
        vnode(
          framework,
          'Card',
          { title: '标题', description: '描述' },
          framework === 'React'
            ? [vnode(framework, 'CardMeta', { title: '元信息', description: '元描述' })]
            : { meta: () => [raw(framework, 'div', { class: 'wui-card__meta-title' }, '元信息')] }
        )
      )

      expect(host.querySelector('.wui-card__title').textContent).toBe('标题')
      expect(host.querySelector('.wui-card__description').textContent).toBe('描述')
      const meta = host.querySelector('.wui-card__meta')
      expect(meta).not.toBeNull()
      expect(meta.querySelector('.wui-card__meta-title').textContent).toBe('元信息')
    })
  }
})
