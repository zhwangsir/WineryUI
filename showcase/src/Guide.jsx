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
              WineryUI 内置微动效，遵循 prefers-reduced-motion 规范。
            </p>
            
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
        <span className="showcase__footer-text">guide · 安装 · 快速开始 · 主题 · 暗色 · i18n · SSR · 动效</span>
      </footer>
      </main>
    </div>
  );
}