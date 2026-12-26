import { useEffect, useState } from "react";
import { SectionLabel } from "../../components/react/section-label.jsx";
import { Button } from "../../components/react/button.jsx";
import Sidebar from "./Sidebar.jsx";
import { GlassWebGL2 } from "./GlassWebGL2.jsx";
import { MOTION_TIERS, MICRO_DEMOS, GLASS_DEMOS, EASING_CURVES, MOTION_BY_ID } from "./motion-catalog.js";

export function LinkUnderlineExample() {
  return <a className="wui-link" href="#micro">悬停我</a>;
}
export function CardHoverExample() {
  return <article className="wui-hairline-card" style={{ padding: "16px" }}><div className="wui-hairline-card__body"><h3 className="wui-hairline-card__title">悬停我</h3></div></article>;
}

// Only render functions live here. Labels/tokens/triggers/order belong to the catalog.
export const MICRO_RENDERERS = {
  "micro-button-hover": () => <Button>悬停我</Button>,
  "micro-link-underline": LinkUnderlineExample,
  "micro-checkbox": () => <label className="wui-checkbox"><input type="checkbox" className="wui-checkbox__input" /><span className="wui-checkbox__box" aria-hidden="true"></span><span className="wui-checkbox__label">点击我</span></label>,
  "micro-switch": () => <label className="wui-switch"><input type="checkbox" role="switch" className="wui-switch__input" /><span className="wui-switch__track" aria-hidden="true"><span className="wui-switch__knob"></span></span><span className="wui-switch__label">切换我</span></label>,
  "micro-card-hover": CardHoverExample,
  "micro-tooltip": () => <span className="wui-tooltip"><button type="button" className="wui-btn wui-btn--outline">悬停我</button><span className="wui-tooltip__content" role="tooltip">Tooltip 内容</span><span className="wui-tooltip__arrow" aria-hidden="true"></span></span>,
  "micro-spinner": () => <div className="wui-spinner" aria-label="加载中" />,
  "micro-pulse": () => <div className="wui-pulse" />,
  "micro-shake": () => <div className="wui-shake-target">点我</div>,
  "micro-bounce": () => <div className="wui-bounce-target">点我</div>,
  "micro-fade": () => <button className="wui-fade-btn">点我淡入</button>,
  "micro-slide": () => <button className="wui-slide-btn">点我上滑</button>,
};

export function CssGlassPreview({ demoId = "glass-card" }) {
  const demo = MOTION_BY_ID[demoId];
  if (demo?.kind !== "glass") return null;
  return <div className="motion-glass-card" data-effect-id={demo.id}>
    <div className={demo.className}>
      <span className="motion-glass-card__title">{demo.label}</span>
      <span className="motion-glass-card__desc">{demo.desc}</span>
    </div>
  </div>;
}

export function WebGLGlassExample() {
  return <GlassWebGL2 blurAmount={8} refractionStrength={0.12}>
    <div><h3 className="motion-glass-webgl2-card__title">WebGL2 玻璃卡片</h3>
      <p className="motion-glass-webgl2-card__desc">主题背景合成 · 模糊 · 高光</p></div>
  </GlassWebGL2>;
}

function useThemeMotionValues() {
  const [values, setValues] = useState({});
  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      const css = getComputedStyle(root);
      setValues(Object.fromEntries(MOTION_TIERS.map((tier) => [tier.id, {
        duration: css.getPropertyValue(tier.durationToken).trim(),
        easing: css.getPropertyValue(tier.easingToken).trim(),
      }])));
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["data-winery-theme", "style", "class"] });
    return () => observer.disconnect();
  }, []);
  return values;
}

export default function Motion() {
  const [replayKeys, setReplayKeys] = useState({});
  const [search, setSearch] = useState("");
  const themeMotionValues = useThemeMotionValues();
  const query = search.trim().toLowerCase();
  const matches = (entry) => [entry.name, entry.label, entry.desc, entry.hint, ...entry.tokens]
    .some((value) => value?.toLowerCase().includes(query));
  const filteredTiers = MOTION_TIERS.filter(matches);
  const filteredGlass = GLASS_DEMOS.filter(matches);
  const filteredMicro = MICRO_DEMOS.filter(matches);
  const replay = (id) => setReplayKeys(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  return (
    <div className="wui-layout">
      <Sidebar active="motion" />
      <main className="wui-main">
      <nav className="showcase__breadcrumbs" aria-label="面包屑导航">
        <a href="/index.html">首页</a><span className="showcase__breadcrumbs-sep">/</span><span>动效库</span>
      </nav>
      <header className="motion-header">
        <SectionLabel>WineryUI · 动效库</SectionLabel>
        <h1 className="motion-title">六档动效令牌 · 微动效画廊</h1>
        <p className="showcase__lede">六档节奏使用当前主题 CSS 令牌；部分微动效仍有固定时长。实现还包括颜色、边线、left 与背景模糊，并非全部仅用 transform / opacity。各自遵循实现中的减少动态效果策略；点击「重放」观看节奏。</p>
        <nav className="motion-nav">
          <a href="/index.html">← Showcase</a><a href="/docs.html">组件文档</a><a href="/theme.html">主题定制器</a><a href="/ecosystem.html">多生态</a>
        </nav>
        <div className="motion-search">
          <input type="search" aria-label="搜索动效" placeholder="搜索动效…" value={search}
            onChange={(e) => setSearch(e.target.value)} className="motion-search-input" />
        </div>
      </header>
      <section className="motion-section">
        <SectionLabel>01 · 动效令牌库</SectionLabel>
        <h2 className="motion-section__title">六档节奏，各司其职</h2>
        <p>下列值来自当前主题；自定义覆盖也会影响重放。未载入令牌时不会用 editorial 数字冒充当前值。</p>
        <div className="motion-grid">
          {filteredTiers.map(tier => (
            <div key={tier.id} className="motion-card" data-effect-id={tier.id}>
              <div className="motion-card__head"><span className="motion-card__name">{tier.label}</span><code className="motion-card__token">--winery-motion-{tier.name}-*</code></div>
              <div className="motion-card__meta">
                <span className="motion-card__duration">{themeMotionValues[tier.id]?.duration || "未解析（需载入令牌）"}</span>
                <span className="motion-card__easing">{themeMotionValues[tier.id]?.easing || tier.easingToken}</span>
              </div>
              <p className="motion-card__desc">{tier.desc}</p>
              <div className="motion-card__track"><div key={replayKeys[tier.id] || 0} className="motion-card__box"
                style={{ "--replay-duration": `var(${tier.durationToken})`, "--replay-easing": `var(${tier.easingToken})` }} /></div>
              <Button variant="outline" onClick={() => replay(tier.id)}>重放</Button>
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
              <code className="motion-curve__value">{curve.value}</code><span className="motion-curve__name">{curve.name}</span><span className="motion-curve__desc">{curve.desc}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="motion-section">
        <SectionLabel>03 · 液态玻璃</SectionLabel>
        <h2 className="motion-section__title">毛玻璃质感 · backdrop-filter</h2>
        <div className="motion-glass-grid">{filteredGlass.map(demo => <CssGlassPreview key={demo.id} demoId={demo.id} />)}</div>
      </section>
      <section className="motion-section" data-effect-id="glass-webgl2">
        <SectionLabel>03b · 液态玻璃 WebGL2</SectionLabel>
        <h2 className="motion-section__title">{MOTION_BY_ID['glass-webgl2'].label}</h2>
        <p>{MOTION_BY_ID['glass-webgl2'].desc}</p>
        <div className="motion-glass-webgl2-grid">
          <div className="motion-glass-webgl2-card"><WebGLGlassExample /></div>
          <div className="motion-glass-webgl2-card">
            <GlassWebGL2 blurAmount={12} refractionStrength={0.18} tint={[0.9, 0.95, 1, 0.15]}>
              <div><h3 className="motion-glass-webgl2-card__title">蓝色调玻璃</h3><p className="motion-glass-webgl2-card__desc">冷色调合成纹理 · 更强模糊</p></div>
            </GlassWebGL2>
          </div>
        </div>
      </section>
      <section className="motion-section" id="micro">
        <SectionLabel>04 · 微动效画廊</SectionLabel>
        <h2 className="motion-section__title">每一个交互都有节奏</h2>
        <div className="motion-micro-grid">
          {filteredMicro.map(demo => {
            const Demo = MICRO_RENDERERS[demo.id];
            return <div key={demo.id} className="motion-micro" data-effect-id={demo.id}>
              <span className="motion-micro__label">{demo.label}</span><div className="motion-micro__demo"><Demo /></div><span className="motion-micro__hint">{demo.hint}</span>
            </div>;
          })}
        </div>
      </section>
      <footer className="showcase__footer"><SectionLabel>WineryUI</SectionLabel><span className="showcase__footer-text">motion · easing · micro</span></footer>
      </main>
    </div>
  );
}
