import { act } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { createApp, h, nextTick, reactive } from 'vue'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Descriptions as ReactDescriptions, DescriptionsItem as ReactDescriptionsItem } from '../components/react/descriptions.jsx'
import { Image as ReactImage } from '../components/react/image.jsx'
import { List as ReactList, ListItem as ReactListItem } from '../components/react/list.jsx'
import {
  Layout as ReactLayout,
  LayoutContent as ReactLayoutContent,
  LayoutFooter as ReactLayoutFooter,
  LayoutHeader as ReactLayoutHeader,
  LayoutSider as ReactLayoutSider,
} from '../components/react/layout.jsx'
import {
  Typography as ReactTypography,
  TypographyLink as ReactTypographyLink,
  TypographyParagraph as ReactTypographyParagraph,
  TypographyText as ReactTypographyText,
  TypographyTitle as ReactTypographyTitle,
} from '../components/react/typography.jsx'
import { Statistic as ReactStatistic } from '../components/react/statistic.jsx'
import { Spin as ReactSpin } from '../components/react/spin.jsx'
import { Result as ReactResult } from '../components/react/result.jsx'
import VueDescriptions from '../components/vue/descriptions.vue'
import VueDescriptionsItem from '../components/vue/descriptions-item.vue'
import VueImage from '../components/vue/image.vue'
import VueList from '../components/vue/list.vue'
import VueListItem from '../components/vue/list-item.vue'
import VueLayout from '../components/vue/layout.vue'
import VueLayoutContent from '../components/vue/layout-content.vue'
import VueLayoutFooter from '../components/vue/layout-footer.vue'
import VueLayoutHeader from '../components/vue/layout-header.vue'
import VueLayoutSider from '../components/vue/layout-sider.vue'
import VueTypographyLink from '../components/vue/typography-link.vue'
import VueTypographyParagraph from '../components/vue/typography-paragraph.vue'
import VueTypographyText from '../components/vue/typography-text.vue'
import VueTypographyTitle from '../components/vue/typography-title.vue'
import VueTypography from '../components/vue/typography.vue'
import VueStatistic from '../components/vue/statistic.vue'
import VueSpin from '../components/vue/spin.vue'
import VueResult from '../components/vue/result.vue'

// 批次 A（descriptions / image / list / layout / typography / statistic / spin / result）质量复查。
// 真实组件、真实挂载、无 mock：React 用 @testing-library/react，Vue 用 createApp + h。
// 覆盖：两端 API 对齐、class 与样式文件一致、受控/非受控、键盘可达、ARIA 与焦点归还。
const vueApps = []
const flush = async () => {
  await act(async () => {
    await nextTick()
    await nextTick()
  })
}
async function mountVue(render) {
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp({ render })
  app.mount(host)
  await flush()
  const dispose = () => {
    app.unmount()
    host.remove()
  }
  vueApps.push(dispose)
  return { host, unmount: dispose }
}
afterEach(() => {
  cleanup()
  vueApps.splice(0).reverse().forEach((dispose) => dispose())
})

describe('Descriptions：两端 items / 子元素 / 纵向布局与属性透传一致', () => {
  it('React 用 items 渲染标签内容对并按 column 分行', () => {
    const { container } = render(
      <ReactDescriptions
        bordered
        column={2}
        title="基础信息"
        extra="编辑"
        data-owner="caller"
        items={[
          { label: '名称', children: '酒庄' },
          { label: '产区', children: '宁夏' },
          { label: '年份', children: '2019' },
        ]}
      />
    )
    const root = container.querySelector('.wui-descriptions')
    expect(root).toHaveClass('wui-descriptions--bordered')
    expect(root).toHaveAttribute('data-owner', 'caller')
    expect(root.querySelector('.wui-descriptions__title')).toHaveTextContent('基础信息')
    expect(root.querySelector('.wui-descriptions__extra')).toHaveTextContent('编辑')
    const rows = root.querySelectorAll('tbody tr')
    expect(rows).toHaveLength(2)
    expect(rows[0].querySelectorAll('th')).toHaveLength(2)
    expect(rows[0].querySelectorAll('td')).toHaveLength(2)
    expect(rows[0].querySelector('th')).toHaveAttribute('scope', 'row')
    expect(root.querySelectorAll('th')).toHaveLength(3)
    expect(root.querySelectorAll('td')).toHaveLength(3)
  })

  it('React 子元素用法渲染 th/td 并把 span 收敛到列数', () => {
    const { container } = render(
      <ReactDescriptions column={2}>
        <ReactDescriptionsItem label="名称" span={5}>
          酒庄
        </ReactDescriptionsItem>
        <ReactDescriptionsItem label="产区">宁夏</ReactDescriptionsItem>
      </ReactDescriptions>
    )
    const rows = container.querySelectorAll('tbody tr')
    expect(rows).toHaveLength(2)
    expect(rows[0].querySelector('th')).toHaveTextContent('名称')
    expect(rows[1].querySelector('th')).toHaveTextContent('产区')
    expect(rows[0].querySelector('td')).toHaveTextContent('酒庄')
  })

  it('React 纵向布局用 cell 承载标签与内容', () => {
    const { container } = render(
      <ReactDescriptions layout="vertical" items={[{ label: '名称', children: '酒庄' }]} />
    )
    const cell = container.querySelector('.wui-descriptions__cell')
    expect(cell).toBeInTheDocument()
    expect(cell.querySelector('.wui-descriptions__label')).toHaveTextContent('名称')
    expect(container.querySelector('.wui-descriptions--vertical')).toBeInTheDocument()
  })

  it('Vue 用 items 与子元素渲染同样的结构', async () => {
    const { host } = await mountVue(() =>
      h(VueDescriptions, { bordered: true, column: 2, title: '基础信息', extra: '编辑', 'data-owner': 'caller' }, {
        default: () => [
          h(VueDescriptionsItem, { label: '名称' }, { default: () => '酒庄' }),
          h(VueDescriptionsItem, { label: '产区' }, { default: () => '宁夏' }),
          h(VueDescriptionsItem, { label: '年份' }, { default: () => '2019' }),
        ],
      })
    )
    const root = host.querySelector('.wui-descriptions')
    expect(root).toHaveClass('wui-descriptions--bordered')
    expect(root).toHaveAttribute('data-owner', 'caller')
    expect(root.querySelector('.wui-descriptions__title')).toHaveTextContent('基础信息')
    const rows = root.querySelectorAll('tbody tr')
    expect(rows).toHaveLength(2)
    expect(rows[0].querySelectorAll('th')).toHaveLength(2)
    expect(rows[0].querySelector('th')).toHaveAttribute('scope', 'row')
    expect(rows[0].querySelector('td')).toHaveTextContent('酒庄')
    expect(root.querySelectorAll('th')).toHaveLength(3)
  })

  it('React 响应式 column 对象回落到 xs 列数', () => {
    const { container } = render(
      <ReactDescriptions column={{ xs: 1, md: 2 }} items={[{ label: '名称', children: '酒庄' }, { label: '产区', children: '宁夏' }]} />
    )
    expect(container.querySelectorAll('tbody tr')).toHaveLength(2)
    expect(container.querySelectorAll('th')).toHaveLength(2)
  })

  it('Vue 用 items 渲染标签内容对并按 column 分行', async () => {
    const { host } = await mountVue(() =>
      h(VueDescriptions, {
        column: 2,
        items: [
          { label: '名称', children: '酒庄' },
          { label: '产区', children: '宁夏' },
          { label: '年份', children: '2019' },
        ],
      })
    )
    const rows = host.querySelectorAll('tbody tr')
    expect(rows).toHaveLength(2)
    expect(rows[0].querySelectorAll('th')).toHaveLength(2)
    expect(rows[0].querySelectorAll('td')).toHaveLength(2)
    expect(rows[0].querySelector('th')).toHaveAttribute('scope', 'row')
    expect(host.querySelectorAll('th')).toHaveLength(3)
  })

  it('Vue 响应式 column 对象回落到 xs 列数', async () => {
    const { host } = await mountVue(() =>
      h(VueDescriptions, {
        column: { xs: 1, md: 2 },
        items: [
          { label: '名称', children: '酒庄' },
          { label: '产区', children: '宁夏' },
        ],
      })
    )
    expect(host.querySelectorAll('tbody tr')).toHaveLength(2)
    expect(host.querySelectorAll('th')).toHaveLength(2)
  })

  it('Vue 纵向布局用 cell 承载标签与内容', async () => {
    const { host } = await mountVue(() =>
      h(VueDescriptions, { layout: 'vertical', items: [{ label: '名称', children: '酒庄' }] })
    )
    const cell = host.querySelector('.wui-descriptions__cell')
    expect(cell).toBeInTheDocument()
    expect(cell.querySelector('.wui-descriptions__label')).toHaveTextContent('名称')
    expect(host.querySelector('.wui-descriptions--vertical')).toBeInTheDocument()
  })
})

describe('Image：加载 / 失败回退 / 键盘预览与焦点归还', () => {
  it('React 加载成功后可点击与键盘打开预览，Escape 关闭并归还焦点', async () => {
    const { container } = render(<ReactImage src="/wine.png" alt="酒庄" />)
    const img = container.querySelector('.wui-image__img')
    expect(container.querySelector('.wui-image__placeholder')).toBeInTheDocument()
    fireEvent.load(img)
    expect(container.querySelector('.wui-image__placeholder')).not.toBeInTheDocument()
    expect(img).toHaveAttribute('role', 'button')
    expect(img).toHaveAttribute('tabindex', '0')
    expect(img).toHaveAttribute('aria-haspopup', 'dialog')

    img.focus()
    fireEvent.keyDown(img, { key: 'Enter' })
    const dialog = document.querySelector('.wui-image__preview')
    expect(dialog).toHaveAttribute('role', 'dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog.contains(document.activeElement)).toBe(true)

    fireEvent.keyDown(document.activeElement, { key: 'Escape' })
    expect(document.querySelector('.wui-image__preview')).not.toBeInTheDocument()
    expect(img).toHaveFocus()
  })

  it('React 失败时回退到 fallback，再失败显示错误占位', () => {
    const onError = vi.fn()
    const { container } = render(<ReactImage src="/broken.png" fallback="/fallback.png" onError={onError} />)
    const img = container.querySelector('.wui-image__img')
    fireEvent.error(img)
    expect(onError).toHaveBeenCalledTimes(1)
    expect(container.querySelector('.wui-image__img')).toHaveAttribute('src', '/fallback.png')
    fireEvent.error(container.querySelector('.wui-image__img'))
    expect(container.querySelector('.wui-image__placeholder--error')).toHaveTextContent('加载失败')
  })

  it('Vue 加载成功后键盘可开预览，Escape 关闭并归还焦点', async () => {
    const { host } = await mountVue(() => h(VueImage, { src: '/wine.png', alt: '酒庄' }))
    const img = host.querySelector('.wui-image__img')
    expect(host.querySelector('.wui-image__placeholder')).toBeInTheDocument()
    await act(async () => {
      fireEvent.load(img)
      await nextTick()
    })
    expect(host.querySelector('.wui-image__placeholder')).not.toBeInTheDocument()
    expect(img).toHaveAttribute('role', 'button')
    expect(img).toHaveAttribute('tabindex', '0')

    img.focus()
    await act(async () => {
      fireEvent.keyDown(img, { key: 'Enter' })
      await nextTick()
    })
    const dialog = document.querySelector('.wui-image__preview')
    expect(dialog).toHaveAttribute('role', 'dialog')
    expect(dialog.contains(document.activeElement)).toBe(true)

    await act(async () => {
      fireEvent.keyDown(document.activeElement, { key: 'Escape' })
      await nextTick()
    })
    expect(document.querySelector('.wui-image__preview')).not.toBeInTheDocument()
    expect(img).toHaveFocus()
  })

  it('Vue 失败时回退到 fallback，再失败显示错误占位', async () => {
    const { host } = await mountVue(() => h(VueImage, { src: '/broken.png', fallback: '/fallback.png' }))
    await act(async () => {
      fireEvent.error(host.querySelector('.wui-image__img'))
      await nextTick()
    })
    expect(host.querySelector('.wui-image__img')).toHaveAttribute('src', '/fallback.png')
    await act(async () => {
      fireEvent.error(host.querySelector('.wui-image__img'))
      await nextTick()
    })
    expect(host.querySelector('.wui-image__placeholder--error')).toHaveTextContent('加载失败')
  })
})

describe('List：容器 class、renderItem 语义、meta/actions/extra 与加载空态', () => {
  it('React 不再使用未定义的 wui-list__container，并渲染 renderItem 结果', () => {
    const { container } = render(
      <ReactList
        dataSource={[{ title: 'A' }, { title: 'B' }]}
        renderItem={(item, index) => (
          <ReactListItem key={item.title} meta={{ title: item.title, description: `第${index}项` }}>
            内容
          </ReactListItem>
        )}
        empty="没有记录"
      />
    )
    expect(container.querySelector('.wui-list__container')).toBeNull()
    expect(container.querySelector('.wui-list__body')).toBeInTheDocument()
    const items = container.querySelectorAll('.wui-list__item')
    expect(items).toHaveLength(2)
    expect(items[0].querySelector('.wui-list__item-meta-title')).toHaveTextContent('A')
    expect(items[1].querySelector('.wui-list__item-meta-description')).toHaveTextContent('第1项')
  })

  it('React 渲染 actions 与 extra，并在加载与空态之间切换', () => {
    const { container, rerender } = render(
      <ReactList
        dataSource={[{ title: 'A' }]}
        renderItem={() => (
          <ReactListItem actions={[<a key="edit" href="#edit">编辑</a>]} extra="额外">
            内容
          </ReactListItem>
        )}
      />
    )
    expect(container.querySelector('.wui-list__item-action-item')).toHaveTextContent('编辑')
    expect(container.querySelector('.wui-list__item-extra')).toHaveTextContent('额外')

    rerender(<ReactList loading dataSource={[]} />)
    expect(container.querySelector('.wui-list__loading')).toHaveAttribute('role', 'status')
    expect(container.querySelectorAll('.wui-list__skeleton')).toHaveLength(3)

    rerender(<ReactList dataSource={[]} empty="没有记录" />)
    expect(container.querySelector('.wui-list__empty')).toHaveTextContent('没有记录')
  })

  it('Vue 用 item 作用域插槽渲染列表项，结构与 React 一致', async () => {
    const { host } = await mountVue(() =>
      h(VueList, { dataSource: [{ title: 'A' }, { title: 'B' }], empty: '没有记录' }, {
        item: ({ item, index }) =>
          h(VueListItem, { meta: { title: item.title, description: `第${index}项` } }, { default: () => '内容' }),
      })
    )
    expect(host.querySelector('.wui-list__container')).toBeNull()
    expect(host.querySelector('.wui-list__body')).toBeInTheDocument()
    const items = host.querySelectorAll('.wui-list__item')
    expect(items).toHaveLength(2)
    expect(items[0].querySelector('.wui-list__item-meta-title')).toHaveTextContent('A')
    expect(items[1].querySelector('.wui-list__item-meta-description')).toHaveTextContent('第1项')
  })

  it('Vue 渲染 actions 与 extra，并在加载与空态之间切换', async () => {
    const state = reactive({ loading: false, dataSource: [{ title: 'A' }] })
    const { host } = await mountVue(() =>
      h(VueList, { loading: state.loading, dataSource: state.dataSource, empty: '没有记录' }, {
        item: () =>
          h(VueListItem, { actions: [h('a', { href: '#edit' }, '编辑')], extra: '额外' }, { default: () => '内容' }),
      })
    )
    expect(host.querySelector('.wui-list__item-action-item')).toHaveTextContent('编辑')
    expect(host.querySelector('.wui-list__item-extra')).toHaveTextContent('额外')

    state.loading = true
    await flush()
    expect(host.querySelector('.wui-list__loading')).toHaveAttribute('role', 'status')
    expect(host.querySelectorAll('.wui-list__skeleton')).toHaveLength(3)

    state.loading = false
    state.dataSource = []
    await flush()
    expect(host.querySelector('.wui-list__empty')).toHaveTextContent('没有记录')
  })
})

describe('Layout：Sider 检测、语义标签与折叠宽度', () => {
  it('React 检测 Sider 子元素并切换方向', () => {
    const { container } = render(
      <ReactLayout data-owner="caller">
        <ReactLayoutSider collapsed collapsedWidth={64}>
          侧栏
        </ReactLayoutSider>
        <ReactLayoutContent>内容</ReactLayoutContent>
      </ReactLayout>
    )
    const root = container.querySelector('.wui-layout')
    expect(root).toHaveClass('wui-layout--has-sider')
    expect(root).toHaveAttribute('data-owner', 'caller')
    expect(container.querySelector('aside').style.width).toBe('64px')
    expect(container.querySelector('main')).toHaveTextContent('内容')
  })

  it('React 渲染 header / footer 语义标签', () => {
    const { container } = render(
      <ReactLayout>
        <ReactLayoutHeader>页头</ReactLayoutHeader>
        <ReactLayoutContent>内容</ReactLayoutContent>
        <ReactLayoutFooter>页脚</ReactLayoutFooter>
      </ReactLayout>
    )
    expect(container.querySelector('header')).toHaveTextContent('页头')
    expect(container.querySelector('footer')).toHaveTextContent('页脚')
    expect(container.querySelector('.wui-layout')).not.toHaveClass('wui-layout--has-sider')
  })

  it('Vue 检测 Sider 子元素并切换方向', async () => {
    const { host } = await mountVue(() =>
      h(VueLayout, { 'data-owner': 'caller' }, {
        default: () => [
          h(VueLayoutSider, { collapsed: true, collapsedWidth: 64 }, { default: () => '侧栏' }),
          h(VueLayoutContent, null, { default: () => '内容' }),
        ],
      })
    )
    const root = host.querySelector('.wui-layout')
    expect(root).toHaveClass('wui-layout--has-sider')
    expect(root).toHaveAttribute('data-owner', 'caller')
    expect(host.querySelector('aside').style.width).toBe('64px')
    expect(host.querySelector('main')).toHaveTextContent('内容')
  })

  it('Vue 渲染 header / footer 语义标签', async () => {
    const { host } = await mountVue(() =>
      h(VueLayout, null, {
        default: () => [
          h(VueLayoutHeader, null, { default: () => '页头' }),
          h(VueLayoutContent, null, { default: () => '内容' }),
          h(VueLayoutFooter, null, { default: () => '页脚' }),
        ],
      })
    )
    expect(host.querySelector('header')).toHaveTextContent('页头')
    expect(host.querySelector('footer')).toHaveTextContent('页脚')
    expect(host.querySelector('.wui-layout')).not.toHaveClass('wui-layout--has-sider')
  })
})

describe('Typography：标题层级、语义标记与链接安全属性', () => {
  it('React 标题按 level 输出语义标签并支持 type 变体', () => {
    const { container } = render(
      <ReactTypographyTitle level={3} type="secondary" data-owner="caller">
        标题
      </ReactTypographyTitle>
    )
    const title = container.querySelector('h3')
    expect(title).toHaveClass('wui-typography-title', 'wui-typography-title--3', 'wui-typography-title--secondary')
    expect(title).toHaveAttribute('data-owner', 'caller')
  })

  it('React 文本按标记选择语义标签，段落包裹同类标记', () => {
    const { container } = render(
      <div>
        <ReactTypographyText mark>标记</ReactTypographyText>
        <ReactTypographyText code>代码</ReactTypographyText>
        <ReactTypographyText underline>下划线</ReactTypographyText>
        <ReactTypographyText delete>删除</ReactTypographyText>
        <ReactTypographyText strong>加粗</ReactTypographyText>
        <ReactTypographyParagraph strong>段落</ReactTypographyParagraph>
      </div>
    )
    expect(container.querySelector('mark')).toHaveTextContent('标记')
    expect(container.querySelector('code')).toHaveTextContent('代码')
    expect(container.querySelector('u')).toHaveTextContent('下划线')
    expect(container.querySelector('del')).toHaveTextContent('删除')
    expect(container.querySelector('strong')).toHaveTextContent('加粗')
    expect(container.querySelector('p strong')).toHaveTextContent('段落')
  })

  it('React 链接保留 href/target 并为新窗口补 rel', () => {
    const { container } = render(
      <ReactTypographyLink href="https://example.com" target="_blank" data-owner="caller">
        外链
      </ReactTypographyLink>
    )
    const link = container.querySelector('a')
    expect(link).toHaveAttribute('href', 'https://example.com')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).toHaveAttribute('data-owner', 'caller')
  })

  it('React Typography 命名空间与 Vue 根容器可用', async () => {
    const { container } = render(<ReactTypography.Title level={2}>命名空间</ReactTypography.Title>)
    expect(container.querySelector('h2')).toHaveTextContent('命名空间')
    const { host } = await mountVue(() =>
      h(VueTypography, { 'data-owner': 'caller' }, { default: () => h(VueTypographyTitle, null, { default: () => '根容器' }) })
    )
    const root = host.querySelector('.wui-typography')
    expect(root).toBeInTheDocument()
    expect(root).toHaveAttribute('data-owner', 'caller')
    expect(root.querySelector('h1')).toHaveTextContent('根容器')
  })

  it('Vue 标题、文本与链接语义与 React 一致', async () => {
    const { host } = await mountVue(() =>
      h('div', [
        h(VueTypographyTitle, { level: 3, type: 'secondary', 'data-owner': 'caller' }, { default: () => '标题' }),
        h(VueTypographyText, { mark: true }, { default: () => '标记' }),
        h(VueTypographyText, { code: true }, { default: () => '代码' }),
        h(VueTypographyText, { underline: true }, { default: () => '下划线' }),
        h(VueTypographyText, { delete: true }, { default: () => '删除' }),
        h(VueTypographyText, { strong: true }, { default: () => '加粗' }),
        h(VueTypographyParagraph, { strong: true }, { default: () => '段落' }),
        h(VueTypographyLink, { href: 'https://example.com', target: '_blank' }, { default: () => '外链' }),
      ])
    )
    const title = host.querySelector('h3')
    expect(title).toHaveClass('wui-typography-title', 'wui-typography-title--3', 'wui-typography-title--secondary')
    expect(title).toHaveAttribute('data-owner', 'caller')
    expect(host.querySelector('mark')).toHaveTextContent('标记')
    expect(host.querySelector('code')).toHaveTextContent('代码')
    expect(host.querySelector('u')).toHaveTextContent('下划线')
    expect(host.querySelector('del')).toHaveTextContent('删除')
    expect(host.querySelector('strong')).toHaveTextContent('加粗')
    expect(host.querySelector('p strong')).toHaveTextContent('段落')
    const link = host.querySelector('a')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})

describe('Statistic：数值格式化、formatter 入参与加载语义', () => {
  it('React 按 precision 与 groupSeparator 格式化，formatter 收到原始值', () => {
    const { container, rerender } = render(
      <ReactStatistic title="总量" value={1234.5} precision={2} prefix="¥" suffix="元" data-owner="caller" />
    )
    expect(container.querySelector('.wui-statistic__value')).toHaveTextContent('1,234.50')
    expect(container.querySelector('.wui-statistic__prefix')).toHaveTextContent('¥')
    expect(container.querySelector('.wui-statistic__suffix')).toHaveTextContent('元')
    expect(container.querySelector('.wui-statistic')).toHaveAttribute('data-owner', 'caller')

    rerender(<ReactStatistic value={1234.5} precision={2} formatter={(value) => `≈ ${value}`} />)
    expect(container.querySelector('.wui-statistic__value')).toHaveTextContent('≈ 1234.5')

    rerender(<ReactStatistic value={1234.5} loading />)
    expect(container.querySelector('.wui-statistic')).toHaveClass('wui-statistic--loading')
    expect(container.querySelector('.wui-statistic')).toHaveAttribute('aria-busy', 'true')
  })

  it('Vue 按同样规则格式化并暴露加载语义', async () => {
    const state = reactive({ value: 1234.5, loading: false, formatter: null })
    const { host } = await mountVue(() =>
      h(VueStatistic, {
        title: '总量',
        value: state.value,
        precision: 2,
        prefix: '¥',
        suffix: '元',
        loading: state.loading,
        formatter: state.formatter,
        'data-owner': 'caller',
      })
    )
    expect(host.querySelector('.wui-statistic__value')).toHaveTextContent('1,234.50')
    expect(host.querySelector('.wui-statistic__prefix')).toHaveTextContent('¥')
    expect(host.querySelector('.wui-statistic')).toHaveAttribute('data-owner', 'caller')

    state.formatter = (value) => `≈ ${value}`
    await flush()
    expect(host.querySelector('.wui-statistic__value')).toHaveTextContent('≈ 1234.5')

    state.formatter = null
    state.loading = true
    await flush()
    expect(host.querySelector('.wui-statistic')).toHaveClass('wui-statistic--loading')
    expect(host.querySelector('.wui-statistic')).toHaveAttribute('aria-busy', 'true')
  })
})

describe('Spin：立即显示、延时显示与包裹内容的覆盖层', () => {
  it('React 无延时立即渲染，有延时等待后再显示', async () => {
    const { container, rerender } = render(<ReactSpin />)
    expect(container.querySelector('.wui-spin')).toBeInTheDocument()
    expect(container.querySelector('.wui-spin')).toHaveAttribute('role', 'status')
    expect(container.querySelector('.wui-spin')).toHaveAttribute('aria-label', '加载中')

    rerender(<ReactSpin delay={60} />)
    expect(container.querySelector('.wui-spin')).not.toBeInTheDocument()
    await act(async () => {
      await new Promise((done) => setTimeout(done, 120))
    })
    expect(container.querySelector('.wui-spin')).toBeInTheDocument()
  })

  it('React 包裹内容时渲染覆盖层并标记 aria-busy，spinning=false 时不渲染', () => {
    const { container, rerender } = render(
      <ReactSpin spinning>
        <p>内容</p>
      </ReactSpin>
    )
    expect(container.querySelector('.wui-spin__container')).toBeInTheDocument()
    expect(container.querySelector('.wui-spin__overlay')).toBeInTheDocument()
    expect(container.querySelector('.wui-spin__container')).toHaveAttribute('aria-busy', 'true')
    expect(container.querySelector('p')).toHaveTextContent('内容')

    rerender(
      <ReactSpin spinning={false}>
        <p>内容</p>
      </ReactSpin>
    )
    expect(container.querySelector('.wui-spin__overlay')).not.toBeInTheDocument()
  })

  it('Vue 无延时立即渲染，有延时等待后再显示', async () => {
    const state = reactive({ delay: 0 })
    const { host } = await mountVue(() => h(VueSpin, { delay: state.delay }))
    expect(host.querySelector('.wui-spin')).toBeInTheDocument()
    expect(host.querySelector('.wui-spin')).toHaveAttribute('role', 'status')

    state.delay = 60
    await flush()
    expect(host.querySelector('.wui-spin')).not.toBeInTheDocument()
    await act(async () => {
      await new Promise((done) => setTimeout(done, 120))
    })
    expect(host.querySelector('.wui-spin')).toBeInTheDocument()
  })

  it('Vue 包裹内容时渲染覆盖层并标记 aria-busy', async () => {
    const state = reactive({ spinning: true })
    const { host } = await mountVue(() =>
      h(VueSpin, { spinning: state.spinning }, { default: () => h('p', '内容') })
    )
    expect(host.querySelector('.wui-spin__container')).toBeInTheDocument()
    expect(host.querySelector('.wui-spin__overlay')).toBeInTheDocument()
    expect(host.querySelector('.wui-spin__container')).toHaveAttribute('aria-busy', 'true')
    expect(host.querySelector('p')).toHaveTextContent('内容')

    state.spinning = false
    await flush()
    expect(host.querySelector('.wui-spin__overlay')).not.toBeInTheDocument()
  })
})

describe('Result：状态语义与属性透传', () => {
  it('React 输出 status 语义图标并透传属性', () => {
    const { container } = render(
      <ReactResult status="success" title="完成" subTitle="已保存" extra={<button type="button">知道了</button>} data-owner="caller" />
    )
    const root = container.querySelector('.wui-result')
    expect(root).toHaveAttribute('role', 'status')
    expect(root).toHaveAttribute('aria-live', 'polite')
    expect(root).toHaveAttribute('data-owner', 'caller')
    expect(root.querySelector('.wui-result__icon--success')).toBeInTheDocument()
    expect(root.querySelector('.wui-result__title')).toHaveTextContent('完成')
    expect(root.querySelector('.wui-result__subtitle')).toHaveTextContent('已保存')
    expect(root.querySelector('button')).toHaveTextContent('知道了')
  })

  it('React 未知状态回退到 info 图标', () => {
    const { container } = render(<ReactResult status="unknown" />)
    expect(container.querySelector('.wui-result__icon--unknown')).toHaveTextContent('ℹ')
  })

  it('Vue 输出同样的状态语义并透传属性', async () => {
    const { host } = await mountVue(() =>
      h(VueResult, {
        status: 'success',
        title: '完成',
        subTitle: '已保存',
        'data-owner': 'caller',
      }, { extra: () => h('button', { type: 'button' }, '知道了') })
    )
    const root = host.querySelector('.wui-result')
    expect(root).toHaveAttribute('role', 'status')
    expect(root).toHaveAttribute('aria-live', 'polite')
    expect(root).toHaveAttribute('data-owner', 'caller')
    expect(root.querySelector('.wui-result__icon--success')).toBeInTheDocument()
    expect(root.querySelector('.wui-result__title')).toHaveTextContent('完成')
    expect(root.querySelector('.wui-result__subtitle')).toHaveTextContent('已保存')
    expect(root.querySelector('button')).toHaveTextContent('知道了')
  })
})

describe('样式表一致性：组件里出现的静态 wui- class 必须在对应 CSS 中定义', () => {
  const components = {
    descriptions: ['components/react/descriptions.jsx', 'components/vue/descriptions.vue', 'components/vue/descriptions-item.vue'],
    image: ['components/react/image.jsx', 'components/vue/image.vue'],
    list: ['components/react/list.jsx', 'components/vue/list.vue', 'components/vue/list-item.vue'],
    layout: ['components/react/layout.jsx', 'components/vue/layout.vue', 'components/vue/layout-header.vue', 'components/vue/layout-sider.vue', 'components/vue/layout-content.vue', 'components/vue/layout-footer.vue'],
    typography: ['components/react/typography.jsx', 'components/vue/typography.vue', 'components/vue/typography-title.vue', 'components/vue/typography-text.vue', 'components/vue/typography-paragraph.vue', 'components/vue/typography-link.vue'],
    statistic: ['components/react/statistic.jsx', 'components/vue/statistic.vue'],
    spin: ['components/react/spin.jsx', 'components/vue/spin.vue'],
    result: ['components/react/result.jsx', 'components/vue/result.vue'],
  }
  const root = process.cwd()
  const read = (path) => readFileSync(resolve(root, path), 'utf8')
  for (const [name, sources] of Object.entries(components)) {
    it(`${name} 的 class 都能在 CSS 里找到`, () => {
      const css = read(`components/css/${name}.css`)
      const defined = new Set(Array.from(css.matchAll(/\.(wui-[a-z0-9_-]+)/g), (match) => match[1]))
      const missing = []
      for (const source of sources) {
        const used = new Set(Array.from(read(source).matchAll(/wui-[a-z0-9_-]+/g), (match) => match[0]))
        for (const token of used) {
          if (token.endsWith('--') || token.endsWith('__')) continue
          if (!defined.has(token)) missing.push(`${source}: ${token}`)
        }
      }
      expect(missing).toEqual([])
    })
  }
})

describe('Descriptions：column 下界与首帧一致性', () => {
  it('column={0} 时首帧与 effect 之后的列数一致（都夹取到 1 列）', () => {
    const items = [
      { label: '名称', children: '酒庄' },
      { label: '产区', children: '宁夏' },
      { label: '年份', children: '2019' },
    ]
    // 首帧：effect 还没执行，服务端渲染走的正是初始 state
    const firstFrame = renderToStaticMarkup(<ReactDescriptions column={0} items={items} />)
    const firstFrameRows = (firstFrame.match(/<tr>/g) || []).length
    const { container } = render(<ReactDescriptions column={0} items={items} />)
    const afterEffectRows = container.querySelectorAll('tbody tr').length
    expect(firstFrameRows).toBe(3)
    expect(afterEffectRows).toBe(firstFrameRows)
    expect(container.querySelectorAll('tbody tr')[0].querySelectorAll('th')).toHaveLength(1)
    expect(container.querySelectorAll('tbody tr')[0].querySelectorAll('td')).toHaveLength(1)
  })

  it('column 为 0 与 column 为 1 的分行结果相同', () => {
    const items = [
      { label: '名称', children: '酒庄' },
      { label: '产区', children: '宁夏' },
    ]
    const { container: zero } = render(<ReactDescriptions column={0} items={items} />)
    const { container: one } = render(<ReactDescriptions column={1} items={items} />)
    expect(zero.querySelectorAll('tbody tr')).toHaveLength(one.querySelectorAll('tbody tr').length)
    expect(zero.querySelectorAll('tbody tr')[0].querySelectorAll('th')).toHaveLength(1)
  })
})

describe('Statistic：precision 未定义时保留原始小数，formatter 收到原始值', () => {
  it('React 不把 1234.5 四舍五入成整数，formatter 收到原始值', () => {
    const { container } = render(<ReactStatistic value={1234.5} />)
    expect(container.querySelector('.wui-statistic__value')).toHaveTextContent('1,234.5')

    // 关掉千分位分隔符后与 antd 输出一致
    const plain = render(<ReactStatistic value={1234.5} groupSeparator="" />)
    expect(plain.container.querySelector('.wui-statistic__value')).toHaveTextContent('1234.5')

    const formatter = vi.fn((value) => `≈ ${value}`)
    render(<ReactStatistic value={1234.5} precision={2} formatter={formatter} />)
    expect(formatter).toHaveBeenCalledWith(1234.5)
  })

  it('Vue 与 React 语义一致', async () => {
    const { host } = await mountVue(() => h(VueStatistic, { value: 1234.5 }))
    expect(host.querySelector('.wui-statistic__value')).toHaveTextContent('1,234.5')

    const plain = await mountVue(() => h(VueStatistic, { value: 1234.5, groupSeparator: '' }))
    expect(plain.host.querySelector('.wui-statistic__value')).toHaveTextContent('1234.5')

    const formatter = vi.fn((value) => `≈ ${value}`)
    await mountVue(() => h(VueStatistic, { value: 1234.5, precision: 2, formatter }))
    expect(formatter).toHaveBeenCalledWith(1234.5)
  })
})
