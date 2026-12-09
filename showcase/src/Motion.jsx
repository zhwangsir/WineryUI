import { useState } from "react";
import { SectionLabel } from "../../components/react/section-label.jsx";
import { Button } from "../../components/react/button.jsx";
import Sidebar from "./Sidebar.jsx";
import { GlassWebGL2 } from "./GlassWebGL2.jsx";

const MOTION_TIERS = [
  { name: "feedback", label: "即时反馈", duration: "160ms", easing: "ease-out", css: "cubic-bezier(0.2, 0, 0, 1)", desc: "按钮按下、开关切换等即时响应" },
  { name: "navigation", label: "导航", duration: "200ms", easing: "standard", css: "cubic-bezier(0.2, 0, 0, 1)", desc: "页面切换、菜单展开" },
  { name: "surface", label: "容器展开", duration: "280ms", easing: "emphasized", css: "cubic-bezier(0.16, 1, 0.3, 1)", desc: "Modal、Dropdown 等容器动画" },
  { name: "status", label: "状态提示", duration: "160ms", easing: "ease-out", css: "cubic-bezier(0.2, 0, 0, 1)", desc: "Toast、Alert 出现/消失" },
  { name: "underline", label: "下划线", duration: "500ms", easing: "emphasized", css: "cubic-bezier(0.16, 1, 0.3, 1)", desc: "链接下划线展开" },
  { name: "media", label: "媒体", duration: "600ms", easing: "emphasized", css: "cubic-bezier(0.16, 1, 0.3, 1)", desc: "图片缩放、视频播放" },
];

const EASING_CURVES = [
  { name: "out / standard", value: "cubic-bezier(0.2, 0, 0, 1)", path: "M 0,100 C 20,100 0,0 100,0", desc: "默认缓动，用于大多数过渡" },
  { name: "emphasized", value: "cubic-bezier(0.16, 1, 0.3, 1)", path: "M 0,100 C 16,0 30,0 100,0", desc: "强调缓动，用于大容器与下划线" },
];

const MICRO_DEMOS = [
  { label: "Button hover", hint: "反色 · 160ms ease-out", render: () => <Button>悬停我</Button> },
  { label: "Link underline", hint: "下划线展开 · 500ms emphasized", render: () => <a className="wui-link" href="#micro">悬停我</a> },
  { label: "Checkbox", hint: "勾选 · 160ms ease-out", render: () => <label className="wui-checkbox"><input type="checkbox" className="wui-checkbox__input" /><span className="wui-checkbox__box" aria-hidden="true"></span><span className="wui-checkbox__label">点击我</span></label> },
  { label: "Switch", hint: "滑块 · 160ms ease-out", render: () => <label className="wui-switch"><input type="checkbox" role="switch" className="wui-switch__input" /><span className="wui-switch__track" aria-hidden="true"><span className="wui-switch__knob"></span></span><span className="wui-switch__label">切换我</span></label> },
  { label: "Card hover", hint: "边框加深 · 500ms", render: () => <article className="wui-hairline-card" style={{ padding: "16px" }}><div className="wui-hairline-card__body"><h3 className="wui-hairline-card__title">悬停我</h3></div></article> },
  { label: "Tooltip", hint: "浮现 · 160ms ease-out", render: () => <span className="wui-tooltip"><button type="button" className="wui-btn wui-btn--outline">悬停我</button><span className="wui-tooltip__content" role="tooltip">Tooltip 内容</span><span className="wui-tooltip__arrow" aria-hidden="true"></span></span> },
  { label: "Loading spinner", hint: "旋转 · 1s linear infinite", render: () => <div className="wui-spinner" aria-label="加载中" /> },
  { label: "Pulse", hint: "脉冲 · 2s ease-in-out infinite", render: () => <div className="wui-pulse" /> },
  { label: "Shake", hint: "抖动 · 400ms ease-in-out", render: () => <div className="wui-shake-target">点我</div> },
  { label: "Bounce", hint: "弹跳 · 600ms ease-out", render: () => <div className="wui-bounce-target">点我</div> },
  { label: "Fade in", hint: "淡入 · 300ms ease-out", render: () => <button className="wui-fade-btn">点我淡入</button> },
  { label: "Slide up", hint: "上滑 · 280ms emphasized", render: () => <button className="wui-slide-btn">点我上滑</button> },
];

const GLASS_DEMOS = [
  { label: "Glass Card", desc: "毛玻璃卡片 · backdrop-filter blur", className: "wui-glass wui-glass--card" },
  { label: "Glass Button", desc: "玻璃按钮 · 半透明背景", className: "wui-glass wui-glass--button" },
  { label: "Glass Modal", desc: "玻璃模态 · 背景模糊", className: "wui-glass wui-glass--modal" },
  { label: "Glass Nav", desc: "玻璃导航 · 固定顶部", className: "wui-glass wui-glass--nav" },
];

export default function Motion() {
  const [replayKeys, setReplayKeys] = useState({});
  const [search, setSearch] = useState("");
  
  const filteredTiers = MOTION_TIERS.filter((tier) =>
    tier.label.toLowerCase().includes(search.toLowerCase()) ||
    tier.desc.toLowerCase().includes(search.toLowerCase())
  );
  const filteredGlass = GLASS_DEMOS.filter((demo) =>
    demo.label.toLowerCase().includes(search.toLowerCase()) ||
    demo.desc.toLowerCase().includes(search.toLowerCase())
  );
  const filteredMicro = MICRO_DEMOS.filter((demo) =>
    demo.label.toLowerCase().includes(search.toLowerCase()) ||
    demo.hint.toLowerCase().includes(search.toLowerCase())
  );
  const replay = (tier) => {
    setReplayKeys(prev => ({ ...prev, [tier]: (prev[tier] || 0) + 1 }));
  };
  return (
    <div className="wui-layout">
      <Sidebar active="motion" />
      <main className="wui-main">
        
      <nav className="showcase__breadcrumbs" aria-label="面包屑导航">
        <a href="/index.html">首页</a>
        <span className="showcase__breadcrumbs-sep">/</span>
        <span>动效库</span>
      </nav>
      <header className="motion-header">
        <SectionLabel>WineryUI · 动效库</SectionLabel>
        <h1 className="motion-title">六档动效令牌 · 微动效画廊</h1>
        <p className="showcase__lede">所有动效由 CSS 变量驱动，只动 transform 与 opacity，尊重 prefers-reduced-motion。点击「重放」观看每档节奏。</p>
        <nav className="motion-nav">
          <a href="/index.html">← Showcase</a>
          <a href="/docs.html">组件文档</a>
          <a href="/theme.html">主题定制器</a>
          <a href="/ecosystem.html">多生态</a>
        </nav>
        <div className="motion-search">
          <input
            type="text"
            placeholder="搜索动效…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="motion-search-input"
          />
        </div>
      </header>
      <section className="motion-section">
        <SectionLabel>01 · 动效令牌库</SectionLabel>
        <h2 className="motion-section__title">六档节奏，各司其职</h2>
        <div className="motion-grid">
          {filteredTiers.map(tier => (
            <div key={tier.name} className="motion-card">
              <div className="motion-card__head">
                <span className="motion-card__name">{tier.label}</span>
                <code className="motion-card__token">--winery-motion-{tier.name}-*</code>
              </div>
              <div className="motion-card__meta">
                <span className="motion-card__duration">{tier.duration}</span>
                <span className="motion-card__easing">{tier.easing}</span>
              </div>
              <p className="motion-card__desc">{tier.desc}</p>
              <div className="motion-card__track">
                <div key={replayKeys[tier.name] || 0} className="motion-card__box" style={{ "--replay-duration": tier.duration, "--replay-easing": tier.css }} />
              </div>
              <Button variant="outline" onClick={() => replay(tier.name)}>重放</Button>
            </div>
          ))}
        </div>
      </section>
      <section className="motion-section">
        <SectionLabel>02 · 缓动曲线</SectionLabel>
        <h2 className="motion-section__title">两条曲线，两种性格</h2>
        <div className="motion-curves">
          {EASING_CURVES.map(curve => (
            <div key={curve.name} className="motion-curve">
              <svg viewBox="0 0 100 100" className="motion-curve__svg" aria-label={curve.name}>
                <line x1="0" y1="100" x2="100" y2="100" stroke="currentColor" strokeWidth="0.5" opacity="0.2" />
                <line x1="0" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="0.5" opacity="0.2" />
                <path d={curve.path} fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
              <code className="motion-curve__value">{curve.value}</code>
              <span className="motion-curve__name">{curve.name}</span>
              <span className="motion-curve__desc">{curve.desc}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="motion-section">
        <SectionLabel>03 · 液态玻璃</SectionLabel>
        <h2 className="motion-section__title">毛玻璃质感 · backdrop-filter</h2>
        <div className="motion-glass-grid">
          {filteredGlass.map(demo => (
            <div key={demo.label} className="motion-glass-card">
              <div className={demo.className}>
                <span className="motion-glass-card__title">{demo.label}</span>
                <span className="motion-glass-card__desc">{demo.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="motion-section">
        <SectionLabel>03b · 液态玻璃 WebGL2</SectionLabel>
        <h2 className="motion-section__title">真实折射 · WebGL2 着色器</h2>
        <div className="motion-glass-webgl2-grid">
          <div className="motion-glass-webgl2-card">
            <GlassWebGL2 blurAmount={8} refractionStrength={0.12}>
              <div>
                <h3 className="motion-glass-webgl2-card__title">WebGL2 玻璃卡片</h3>
                <p className="motion-glass-webgl2-card__desc">实时折射背景 · 模糊 · 高光</p>
              </div>
            </GlassWebGL2>
          </div>
          <div className="motion-glass-webgl2-card">
            <GlassWebGL2 blurAmount={12} refractionStrength={0.18} tint={[0.9, 0.95, 1, 0.15]}>
              <div>
                <h3 className="motion-glass-webgl2-card__title">蓝色调玻璃</h3>
                <p className="motion-glass-webgl2-card__desc">冷色调折射 · 更强模糊</p>
              </div>
            </GlassWebGL2>
          </div>
        </div>
      </section>
      <section className="motion-section">
        <SectionLabel>04 · 微动效画廊</SectionLabel>
        <h2 className="motion-section__title">每一个交互都有节奏</h2>
        <div className="motion-micro-grid">
          {filteredMicro.map(demo => (
            <div key={demo.label} className="motion-micro">
              <span className="motion-micro__label">{demo.label}</span>
              <div className="motion-micro__demo">{demo.render()}</div>
              <span className="motion-micro__hint">{demo.hint}</span>
            </div>
          ))}
        </div>
      </section>
      <footer className="showcase__footer">
        <SectionLabel>WineryUI</SectionLabel>
        <span className="showcase__footer-text">motion · easing · micro</span>
      </footer>
      </main>
    </div>
  );
}