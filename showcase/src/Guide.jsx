import { useState } from "react";
import Sidebar from "./Sidebar.jsx";
import SectionLabel from "../../components/react/section-label.jsx";

const TOC = [
  { id: "installation", label: "安装" },
  { id: "quickstart", label: "快速开始" },
  { id: "theming", label: "主题定制" },
  { id: "dark-mode", label: "暗色模式" },
  { id: "i18n", label: "国际化" },
  { id: "ssr", label: "SSR" },
  { id: "transitions", label: "动效" },
  { id: "accessibility", label: "无障碍" },
  { id: "component-guide", label: "组件选择" },
  { id: "state-matrix", label: "状态矩阵" },
  { id: "style-comparison", label: "风格对比" },
  { id: "page-templates", label: "页面模板" },
];

export default function Guide() {
  const [activeSection, setActiveSection] = useState("installation");
  
  return (
    <div className="wui-layout">
      <Sidebar active="guide" />
      <main className="wui-main">
        
      <nav className="showcase__breadcrumbs" aria-label="面包屑导航">
        <a href="/index.html">首页</a>
        <span className="showcase__breadcrumbs-sep">/</span>
        <span>指南</span>
      </nav>
      
      <header className="showcase__header">
        <SectionLabel>WineryUI · Guide</SectionLabel>
        <h1 className="showcase__display">使用指南</h1>
        <p className="showcase__lede">
          WineryUI 提供四种生态的组件实现（React / Vue / Flutter / Vanilla），共享同一份 CSS 令牌配方。
        </p>
      </header>

      <div style={{ display: "flex", gap: "calc(var(--winery-layout-base-unit) * 4)" }}>
        <div style={{ flex: 1 }}>
          
          <section className="guide__section" id="installation">
            <h2 className="guide__section-title">安装</h2>
            
            <h3 className="guide__subsection-title">React</h3>
            <div className="guide__code"><code>{"npm install wineryui-react"}</code></div>
            
            <h3 className="guide__subsection-title">Vue</h3>
            <div className="guide__code"><code>{"npm install wineryui-vue"}</code></div>
            
            <h3 className="guide__subsection-title">Flutter</h3>
            <div className="guide__code"><code>{"flutter pub add wineryui_flutter"}</code></div>
            
            <h3 className="guide__subsection-title">Vanilla CSS</h3>
            <div className="guide__code"><code>{"npm install wineryui-tokens"}</code></div>
          </section>

          <section className="guide__section" id="quickstart">
            <h2 className="guide__section-title">快速开始</h2>
            
            <h3 className="guide__subsection-title">React</h3>
            <div className="guide__code"><code>{"import { Button } from 'wineryui-react';"}</code></div>
            <div className="guide__code"><code>{"function App() { return <Button>Read Story</Button>; }"}</code></div>
            
            <h3 className="guide__subsection-title">Vue</h3>
            <div className="guide__code"><code>{"<template> <WButton>Read Story</WButton> </template>"}</code></div>
            
            <h3 className="guide__subsection-title">Vanilla CSS</h3>
            <div className="guide__code"><code>{'<link rel="stylesheet" href="wineryui.css">'}</code></div>
            <div className="guide__code"><code>{'<button class="wui-btn wui-btn--solid">Read Story</button>'}</code></div>
          </section>

          <section className="guide__section" id="theming">
            <h2 className="guide__section-title">主题定制</h2>
            <p className="docs__desc">
              WineryUI 使用 CSS 变量（令牌）作为唯一真源。换肤只需替换 tokens 一层，组件零改动。
            </p>
            
            <h3 className="guide__subsection-title">令牌结构</h3>
            <div className="guide__code"><code>{":root { --winery-primary: #000000; --winery-text: #000000; }"}</code></div>
            
            <h3 className="guide__subsection-title">自定义主题</h3>
            <div className="guide__code"><code>{':root[data-winery-theme="my-theme"] { --winery-primary: #ff6b35; }'}</code></div>
          </section>

          <section className="guide__section" id="dark-mode">
            <h2 className="guide__section-title">暗色模式</h2>
            <p className="docs__desc">
              WineryUI 内置暗色主题，通过 data-winery-theme="dark-console" 切换。
            </p>
            
            <h3 className="guide__subsection-title">使用方法</h3>
            <div className="guide__code"><code>{'<html data-winery-theme="dark-console">'}</code></div>
            
            <h3 className="guide__subsection-title">自动检测</h3>
            <div className="guide__code"><code>{"const theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark-console' : 'editorial';"}</code></div>
          </section>

          <section className="guide__section" id="i18n">
            <h2 className="guide__section-title">国际化</h2>
            <p className="docs__desc">
              WineryUI 组件本身不包含文本，所有文本由使用者提供。
            </p>
            
            <h3 className="guide__subsection-title">推荐方案</h3>
            <div className="guide__code"><code>{"import { useTranslation } from 'react-i18next';"}</code></div>
            <div className="guide__code"><code>{"const { t } = useTranslation(); return <Button>{t('button.read_story')}</Button>;"}</code></div>
          </section>

          <section className="guide__section" id="ssr">
            <h2 className="guide__section-title">SSR</h2>
            <p className="docs__desc">
              WineryUI 组件是纯函数组件，支持服务端渲染。
            </p>
            
            <h3 className="guide__subsection-title">Next.js</h3>
            <div className="guide__code"><code>{"import { Button } from 'wineryui-react'; export default function Home() { return <Button>Read Story</Button>; }"}</code></div>
          </section>

          <section className="guide__section" id="transitions">
            <h2 className="guide__section-title">动效</h2>
            <p className="docs__desc">
              WineryUI 内置微动效，遵循 prefers-reduced-motion 规范。动效节奏分四档：160ms 即时反馈、200ms 导航、280ms 容器展开、500ms 强调（下划线/大容器）。缓动曲线：ease-out 用于退出，emphasized cubic-bezier(0.16, 1, 0.3, 1) 用于进入。
            </p>
            
            <h3 className="guide__subsection-title">节奏原则（源自 style-atlas）</h3>
            <table className="guide__table">
              <thead><tr><th>档位</th><th>时长</th><th>场景</th><th>缓动</th></tr></thead>
              <tbody>
                <tr><td>即时反馈</td><td>160ms</td><td>按钮按下、开关切换</td><td>ease-out</td></tr>
                <tr><td>导航</td><td>200ms</td><td>页面切换、菜单展开</td><td>standard</td></tr>
                <tr><td>容器展开</td><td>280ms</td><td>Modal、Dropdown</td><td>emphasized</td></tr>
                <tr><td>强调</td><td>500ms</td><td>链接下划线、大容器</td><td>emphasized</td></tr>
              </tbody>
            </table>
            
            <h3 className="guide__subsection-title">可用动效</h3>
            <ul className="docs__desc">
              <li>spinner - 加载旋转</li>
              <li>pulse - 脉冲闪烁</li>
              <li>shake - 抖动</li>
              <li>bounce - 弹跳</li>
              <li>fade - 淡入淡出</li>
              <li>slide - 滑动</li>
            </ul>
          </section>

          <section className="guide__section" id="accessibility">
            <h2 className="guide__section-title">无障碍</h2>
            <p className="docs__desc">
              WineryUI 遵循 WAI-ARIA 规范，所有交互组件支持完整键盘操作。焦点管理：Modal / Dropdown / Tooltip 实现焦点陷阱，Tab 键循环在可交互元素内。
            </p>
            
            <h3 className="guide__subsection-title">键盘交互规范（源自 Radix Primitives / Base UI）</h3>
            <table className="guide__table">
              <thead><tr><th>组件</th><th>按键</th><th>行为</th><th>ARIA 角色</th></tr></thead>
              <tbody>
                <tr><td>Button</td><td>Enter / Space</td><td>触发点击</td><td>button</td></tr>
                <tr><td>Modal</td><td>Escape</td><td>关闭</td><td>dialog</td></tr>
                <tr><td>Modal</td><td>Tab</td><td>焦点循环在 Modal 内</td><td>dialog</td></tr>
                <tr><td>Tabs</td><td>← / →</td><td>切换标签页</td><td>tablist / tab</td></tr>
                <tr><td>Select</td><td>↑ / ↓</td><td>移动选项</td><td>listbox / option</td></tr>
                <tr><td>Select</td><td>Enter</td><td>确认选择</td><td>listbox / option</td></tr>
                <tr><td>Tooltip</td><td>Escape</td><td>隐藏</td><td>tooltip</td></tr>
                <tr><td>Checkbox</td><td>Space</td><td>切换选中</td><td>checkbox</td></tr>
                <tr><td>Switch</td><td>Space</td><td>切换开关</td><td>switch</td></tr>
                <tr><td>Radio</td><td>↑ / ↓</td><td>移动选项</td><td>radiogroup / radio</td></tr>
              </tbody>
            </table>
            
            <h3 className="guide__subsection-title">焦点管理规则</h3>
            <ul className="docs__desc">
              <li>focus-visible：仅键盘导航时显示焦点环（2px outline offset 2px）</li>
              <li>焦点陷阱：Modal / Dropdown 打开时，Tab 键不逃出容器</li>
              <li>焦点返回：关闭弹层后，焦点回到触发元素</li>
              <li>skip-link：页面顶部提供「跳到主内容」链接</li>
            </ul>
          </section>

          <section className="guide__section" id="state-matrix">
            <h2 className="guide__section-title">状态矩阵</h2>
            <p className="docs__desc">
              每个组件覆盖完整状态：default / hover / focus / active / disabled / loading / error。（源自 Arco Design 状态矩阵）
            </p>
            
            <h3 className="guide__subsection-title">Button 状态矩阵</h3>
            <table className="guide__table">
              <thead><tr><th>状态</th><th>视觉</th><th>触发</th></tr></thead>
              <tbody>
                <tr><td>default</td><td>墨黑填充 / 纸色文字</td><td>—</td></tr>
                <tr><td>hover</td><td>反色（纸色填充 / 墨黑文字）</td><td>鼠标悬停</td></tr>
                <tr><td>focus</td><td>2px outline offset 2px</td><td>Tab 键聚焦</td></tr>
                <tr><td>active</td><td>透明度 0.9</td><td>鼠标按下</td></tr>
                <tr><td>disabled</td><td>透明度 0.5，cursor not-allowed</td><td>disabled prop</td></tr>
                <tr><td>loading</td><td>spinner 替换文字</td><td>loading prop</td></tr>
              </tbody>
            </table>
            
            <h3 className="guide__subsection-title">TextField 状态矩阵</h3>
            <table className="guide__table">
              <thead><tr><th>状态</th><th>视觉</th><th>触发</th></tr></thead>
              <tbody>
                <tr><td>default</td><td>1px 发丝线边框</td><td>—</td></tr>
                <tr><td>hover</td><td>边框加深</td><td>鼠标悬停</td></tr>
                <tr><td>focus</td><td>边框变为 accent 色</td><td>点击/Tab 聚焦</td></tr>
                <tr><td>error</td><td>边框变为 danger 色 + 错误提示</td><td>error prop</td></tr>
                <tr><td>disabled</td><td>透明度 0.5，背景灰色</td><td>disabled prop</td></tr>
              </tbody>
            </table>
            
            <h3 className="guide__subsection-title">Switch 状态矩阵</h3>
            <table className="guide__table">
              <thead><tr><th>状态</th><th>视觉</th><th>触发</th></tr></thead>
              <tbody>
                <tr><td>off</td><td>灰色轨道，滑块左侧</td><td>—</td></tr>
                <tr><td>on</td><td>accent 色轨道，滑块右侧</td><td>点击/Space</td></tr>
                <tr><td>disabled</td><td>透明度 0.5</td><td>disabled prop</td></tr>
                <tr><td>focus</td><td>2px outline offset 2px</td><td>Tab 键聚焦</td></tr>
              </tbody>
            </table>
          </section>

          <section className="guide__section" id="component-guide">
            <h2 className="guide__section-title">组件选择指南</h2>
            <p className="docs__desc">
              每个组件有明确的适用场景。选错组件比不用组件更糟。（源自 Ant Design「当为/不为」模式）
            </p>
            
            <h3 className="guide__subsection-title">Button</h3>
            <ul className="docs__desc">
              <li><strong>何时使用：</strong>主操作（solid）、次操作（outline）、需要明确触发动作的场景</li>
              <li><strong>何时不使用：</strong>导航跳转（用 Link）、切换状态（用 Switch）、选择选项（用 Radio/Select）</li>
            </ul>
            
            <h3 className="guide__subsection-title">Modal</h3>
            <ul className="docs__desc">
              <li><strong>何时使用：</strong>需要用户确认的破坏性操作、阻断式表单填写、重要信息展示</li>
              <li><strong>何时不使用：</strong>非阻断提示（用 Message/Alert）、次要信息（用 Tooltip）、可内联展示的内容</li>
            </ul>
            
            <h3 className="guide__subsection-title">Tabs</h3>
            <ul className="docs__desc">
              <li><strong>何时使用：</strong>同层级内容切换、面板式布局、减少页面滚动</li>
              <li><strong>何时不使用：</strong>步骤流程（用 Steps）、层级导航（用面包屑）、内容少于 2 个</li>
            </ul>
            
            <h3 className="guide__subsection-title">Alert</h3>
            <ul className="docs__desc">
              <li><strong>何时使用：</strong>页面级持久提示、表单错误汇总、需要用户注意的重要信息</li>
              <li><strong>何时不使用：</strong>瞬时反馈（用 Message）、单个字段错误（用 TextField error）、可关闭的提示（用 Tooltip）</li>
            </ul>
            
            <h3 className="guide__subsection-title">Tooltip</h3>
            <ul className="docs__desc">
              <li><strong>何时使用：</strong>图标/ abbreviations 的解释、辅助说明、不阻断操作的提示</li>
              <li><strong>何时不使用：</strong>重要信息（用户可能错过）、需要交互的内容、移动端（hover 不可用）</li>
            </ul>
          </section>

          <section className="guide__section" id="style-comparison">
            <h2 className="guide__section-title">风格对比</h2>
            <p className="docs__desc">
              WineryUI 支持多种视觉风格，通过令牌层切换，组件零改动。（源自 style-atlas 客户端图鉴）
            </p>
            
            <h3 className="guide__subsection-title">内置风格</h3>
            <table className="guide__table">
              <thead><tr><th>风格</th><th>色板</th><th>字体</th><th>适用场景</th></tr></thead>
              <tbody>
                <tr><td>编辑杂志风（editorial）</td><td>纸色背景 / 墨黑文字 / 酒红强调</td><td>衬线标题 + 无衬线正文</td><td>内容型网站、博客、杂志</td></tr>
                <tr><td>暗色控制台（dark-console）</td><td>深灰背景 / 亮色文字 / 蓝色强调</td><td>无衬线全局</td><td>管理后台、数据仪表盘</td></tr>
              </tbody>
            </table>
            
            <h3 className="guide__subsection-title">切换方式</h3>
            <div className="guide__code"><code>{'<html data-winery-theme="dark-console">'}</code></div>
            <div className="guide__code"><code>{"// 或运行时切换：document.documentElement.setAttribute('data-winery-theme', 'dark-console')"}</code></div>
            
            <h3 className="guide__subsection-title">自定义风格</h3>
            <p className="docs__desc">
              复制 tokens/themes/ 下的主题文件，修改语义层变量即可创建新风格。组件层和 Base 层无需改动。
            </p>
          </section>

          <section className="guide__section" id="page-templates">
            <h2 className="guide__section-title">页面模板</h2>
            <p className="docs__desc">
              WineryUI 提供常见页面模板的组件组合方案，帮助你快速搭建完整页面。（源自 shadcn/ui Blocks）
            </p>
            
            <h3 className="guide__subsection-title">登录页</h3>
            <ul className="docs__desc">
              <li><strong>组件组合：</strong>Card + TextField + Button + Divider + TextLink</li>
              <li><strong>布局：</strong>居中卡片，上下留白，表单垂直排列</li>
              <li><strong>令牌：</strong>--winery-surface（卡片背景）、--winery-accent（按钮强调）</li>
            </ul>
            
            <h3 className="guide__subsection-title">仪表盘</h3>
            <ul className="docs__desc">
              <li><strong>组件组合：</strong>Card + Progress + Badge + Tabs + Table</li>
              <li><strong>布局：</strong>网格布局，卡片等宽，响应式断点</li>
              <li><strong>令牌：</strong>--winery-layout-section-gap（卡片间距）、--winery-radius-card（卡片圆角）</li>
            </ul>
            
            <h3 className="guide__subsection-title">设置页</h3>
            <ul className="docs__desc">
              <li><strong>组件组合：</strong>Card + Switch + Select + TextField + Button</li>
              <li><strong>布局：</strong>列表式，每项一行，左侧标签右侧控件</li>
              <li><strong>令牌：</strong>--winery-border（分割线）、--winery-text-muted（辅助文字）</li>
            </ul>
            
            <h3 className="guide__subsection-title">使用原则</h3>
            <ul className="docs__desc">
              <li>模板是组件组合方案，不是预制页面——根据你的需求自由组合</li>
              <li>所有模板共享同一套令牌，换肤时模板自动响应</li>
              <li>模板中的组件均为独立组件，可单独使用</li>
            </ul>
          </section>

        </div>
        
        <aside className="guide__toc">
          <div className="guide__toc-title">目录</div>
          <ul className="guide__toc-list">
            {TOC.map((item) => (
              <li key={item.id} className="guide__toc-item">
                <a
                  href={"#" + item.id}
                  className={"guide__toc-link" + (activeSection === item.id ? " guide__toc-link--active" : "")}
                  onClick={() => setActiveSection(item.id)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <footer className="showcase__footer">
        <SectionLabel>WineryUI</SectionLabel>
        <span className="showcase__footer-text">guide · 安装 · 快速开始 · 主题 · 暗色 · i18n · SSR · 动效 · 无障碍 · 组件选择 · 状态矩阵 · 风格对比 · 页面模板</span>
      </footer>
      </main>
    </div>
  );
}