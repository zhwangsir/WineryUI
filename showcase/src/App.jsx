import { useEffect, useState, useCallback, useRef } from "react";
import { motion, MotionConfig } from "motion/react";
import manifest from "../../docs/manifest.json";
import Button from "../../components/react/button.jsx";
import SectionLabel from "../../components/react/section-label.jsx";
import TextField from "../../components/react/text-field.jsx";
import Switch from "../../components/react/switch.jsx";
import Modal from "../../components/react/modal.jsx";
import Tabs from "../../components/react/tabs.jsx";
import Empty from "../../components/react/empty.jsx";
import Sidebar from "./Sidebar.jsx";
import { useHomeReducedMotion } from "./home-motion.js";
import "./home-refresh.css";

// The documentation still owns the complete catalog, order and published anchors.
const COMPONENTS = manifest.components;
const CATEGORY_COUNT = new Set(COMPONENTS.map((component) => component.category)).size;
const ENTRY_TRANSITION = { duration: 0.24, ease: [0.16, 1, 0.3, 1] };
const CORE_GUIDES = [
  { name: "button", description: "清晰的操作层级与反馈" },
  { name: "text-field", description: "输入、标签与提示信息" },
  { name: "switch", description: "明确的开关状态" },
  { name: "modal", description: "按需打开的确认流程" },
  { name: "tabs", description: "同一上下文里的信息切换" },
].map((guide) => ({ ...guide, title: COMPONENTS.find((component) => component.name === guide.name).title }));

function ModalDemo() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState("尚未打开对话框。");
  const dismiss = () => {
    setOpen(false);
    setResult("已取消演示操作。");
  };
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>打开 Modal</Button>
      <p className="home-preview__status" role="status">{result}</p>
      <Modal open={open} title="保存演示设置" onDismiss={dismiss}
        footer={<><Button variant="outline" onClick={dismiss}>取消</Button><Button onClick={() => { setOpen(false); setResult("已确认演示设置，未写入任何数据。"); }}>确认</Button></>}>
        此对话框仅用于试用焦点、键盘与关闭行为，不会发布或写入数据。
      </Modal>
    </>
  );
}

function CorePlayground() {
  const [notice, setNotice] = useState("选择一个按钮，查看即时反馈。");
  const [name, setName] = useState("");
  const [compact, setCompact] = useState(false);
  return (
    <section className="showcase__section home-workbench" id="home-playground" aria-labelledby="home-playground-title" tabIndex={-1}>
      <div className="home-workbench__bar">
        <div><span className="home-workbench__mark" aria-hidden="true">W</span><h2 id="home-playground-title">组件工作台</h2></div>
        <span className="home-workbench__live"><span aria-hidden="true" />可交互</span>
      </div>
      <div className="home-preview-grid">
        <article className="home-preview" aria-labelledby="home-button-title">
          <h3 id="home-button-title">Button</h3>
          <p className="home-preview__description">一个操作，一次明确反馈。</p>
          <div className="home-preview__controls">
            <Button onClick={() => setNotice("已记录一次演示操作，没有发送请求。")}>试一下</Button>
            <Button variant="outline" onClick={() => setNotice("已重置演示状态。")}>重置</Button>
            <Button disabled>不可用</Button>
          </div>
          <p className="home-preview__status" role="status">{notice}</p>
        </article>
        <article className="home-preview" aria-labelledby="home-field-title">
          <h3 id="home-field-title">TextField</h3>
          <p className="home-preview__description">输入内容，立即看到结果。</p>
          <TextField id="home-project-name" label="项目名称" placeholder="为你的项目命名" value={name} maxLength={32} onChange={(event) => setName(event.target.value)} hint="最多 32 个字符，仅在本页预览。" />
          <p className="home-preview__status">预览名称：{name.trim() || "未命名项目"}</p>
        </article>
        <article className="home-preview" aria-labelledby="home-switch-title">
          <h3 id="home-switch-title">Switch</h3>
          <p className="home-preview__description">状态变化，反映到布局中。</p>
          <Switch label="紧凑预览" checked={compact} onChange={(event) => setCompact(event.target.checked)} />
          <div className={"home-density-preview" + (compact ? " home-density-preview--compact" : "")}><span>组件名称</span><span>当前状态</span></div>
          <p className="home-preview__status" role="status">{compact ? "紧凑间距" : "舒展间距"}</p>
        </article>
        <article className="home-preview" aria-labelledby="home-modal-title">
          <h3 id="home-modal-title">Modal</h3>
          <p className="home-preview__description">按需打开，确认与取消都有回应。</p>
          <ModalDemo />
        </article>
        <article className="home-preview home-preview--wide" aria-labelledby="home-tabs-title">
          <h3 id="home-tabs-title">Tabs</h3>
          <Tabs defaultValue="overview" tabs={[
            { value: "overview", label: "概览", panel: "用同一套颜色、排印与圆角建立产品层级。组件保留清晰的默认态、焦点态与禁用态。" },
            { value: "usage", label: "用法", panel: "在组件手册中查看接口和示例，将所需源码与令牌带入你的项目。" },
            { value: "rules", label: "约束", panel: "交互状态来自本页组件，不连接后台。动效只解释反馈，并尊重减少动态效果偏好。" },
          ]} />
        </article>
      </div>
      <div className="home-workbench__foot"><span aria-hidden="true">↳</span> 仅本页演示 · 不连接后台</div>
    </section>
  );
}

export default function App() {
  const [slug, setSlug] = useState(() => {
    let saved;
    try { saved = localStorage.getItem("winery-theme"); } catch { /* In-memory theme remains usable. */ }
    const candidate = saved || document.documentElement.getAttribute("data-winery-theme");
    return candidate === "dark-console" ? "dark-console" : "editorial";
  });
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [search, setSearch] = useState("");
  const searchRef = useRef(null);
  const reducedMotion = useHomeReducedMotion();
  const query = search.trim().toLowerCase();
  const filteredComponents = COMPONENTS.filter((component) =>
    [component.name, component.title, component.category, component.description].some((value) => value.toLowerCase().includes(query))
  );

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 300);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [reducedMotion]);
  const clearSearch = () => { setSearch(""); searchRef.current?.focus(); };

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
      <div className="wui-layout showcase-home">
        <Sidebar active="home" theme={slug} onThemeChange={setSlug} />
        <main className="wui-main" id="main" tabIndex={-1}>
          <section className="home-product-hero" aria-labelledby="home-product-title">
            <motion.header className="showcase__header home-intro" initial={reducedMotion ? false : { y: 4 }} animate={{ y: 0 }} transition={reducedMotion ? { duration: 0 } : ENTRY_TRANSITION}>
              <p className="showcase__eyebrow"><span className="home-product-badge">WineryUI</span> Product Studio</p>
              <h1 id="home-product-title" className="showcase__display">从组件，<span>到你的产品界面。</span></h1>
              <p className="showcase__lede">一套可阅读、可组合的界面基础。先体验真实组件，再沿 React、Vue 或 AI 契约路径带入你的项目。</p>
              <nav className="showcase__nav" aria-label="探索 WineryUI">
                <a className="home-intro__primary" href="/docs.html">打开组件手册 <span aria-hidden="true">→</span></a>
                <a className="home-intro__secondary" href="#home-playground">试用核心组件</a>
              </nav>
              <dl className="home-product-facts">
                <div><dt>可直接试用</dt><dd>真实组件与状态反馈</dd></div>
                <div><dt>可读源码</dt><dd>预览、API 与实现相连</dd></div>
                <div><dt>同一套基础</dt><dd>React / Vue · 双主题</dd></div>
                <div><dt>面向 AI</dt><dd>有边界的使用契约</dd></div>
              </dl>
              <a className="home-intro__ai" href="/ai.html">让 AI 从真实接口开始 <span aria-hidden="true">↗</span></a>
            </motion.header>
            <CorePlayground />
          </section>

          <section className="home-core-guides" aria-labelledby="home-core-title">
            <div className="home-section-heading"><div><SectionLabel>从基础开始</SectionLabel><h2 id="home-core-title" className="home-section-title">从五个核心组件开始</h2></div><p>试用之后，沿着同一个组件进入文档。</p></div>
            <div className="home-core-guides__grid">
              {CORE_GUIDES.map((guide, index) => <a key={guide.name} href={`/docs.html#doc-${guide.name}`} className="home-core-guide">
                <span className="home-core-guide__index" aria-hidden="true">0{index + 1}</span><strong>{guide.title}</strong><span>{guide.description}</span><span className="home-core-guide__arrow" aria-hidden="true">↗</span>
              </a>)}
            </div>
          </section>

          <section className="home-use-paths" aria-labelledby="home-use-title">
            <div className="home-section-heading"><div><SectionLabel>开始使用</SectionLabel><h2 id="home-use-title" className="home-section-title">选择你的使用路径</h2></div><p>使用你熟悉的框架，或先阅读 AI 契约。</p></div>
            <div className="home-use-paths__grid">
              <div className="home-use-card"><span className="home-use-card__tag">React</span><h3>从交互示例到组件接口</h3><p>试用状态与键盘行为，展开源码，再查看参数与组合方式。</p><a href="/docs.html">React 组件文档 <span aria-hidden="true">→</span></a></div>
              <div className="home-use-card"><span className="home-use-card__tag">Vue</span><h3>同一套设计，Vue 实现</h3><p>查看 SFC 示例、属性与事件，让预览和实际用法保持连接。</p><a href="/vue.html">Vue 组件文档 <span aria-hidden="true">→</span></a></div>
              <div className="home-use-card home-use-card--ai"><span className="home-use-card__tag">AI</span><h3>先理解边界，再生成界面</h3><p>读取目录、使用契约与验证记录，不把未支持的能力当作 API。</p><a href="/ai.html">AI 使用入口 <span aria-hidden="true">→</span></a></div>
            </div>
          </section>

          <section className="showcase__section home-catalog" aria-labelledby="home-catalog-title">
            <div className="home-section-heading">
              <div><SectionLabel>完整目录</SectionLabel><h2 id="home-catalog-title" className="home-section-title">组件总览 · {COMPONENTS.length} 个组件 · {CATEGORY_COUNT} 个分类</h2></div>
              <p>同源文档目录，按名称、分类或用途查找。</p>
            </div>
            <div className="home-catalog__surface">
              <form className="showcase__search" role="search" aria-label="组件目录搜索" onSubmit={(event) => event.preventDefault()}>
                <label htmlFor="home-component-search" className="showcase__search-label">搜索组件</label>
                <div className="showcase__search-controls">
                  <input ref={searchRef} id="home-component-search" type="search" placeholder="试试 Button、导航、输入…" value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") clearSearch(); }} aria-describedby="home-search-status" aria-controls="home-component-results" className="showcase__search-input" />
                  <Button type="button" variant="outline" onClick={clearSearch} disabled={!search}>清空搜索</Button>
                </div>
              </form>
              <p id="home-search-status" className="showcase__search-status" role="status" aria-live="polite" aria-atomic="true">{query ? `找到 ${filteredComponents.length} 个组件，共 ${COMPONENTS.length} 个。` : `显示全部 ${COMPONENTS.length} 个组件。`}</p>
              <div id="home-component-results">
                {filteredComponents.length ? (
                  <div className="showcase__bento-grid">
                    {filteredComponents.map((component) => <motion.a key={component.name} href={`/docs.html#doc-${component.name}`} aria-label={`${component.title} 组件文档`} className="showcase__bento-item" initial={false} animate={{ y: 0 }} whileHover={reducedMotion ? { y: 0 } : { y: -2 }} transition={{ duration: reducedMotion ? 0 : 0.16, ease: "easeOut" }}>
                      <span className="showcase__bento-name">{component.title}</span><span className="showcase__bento-cat">{component.category}</span><span className="showcase__bento-desc">{component.description}</span>
                    </motion.a>)}
                  </div>
                ) : <div className="showcase__search-empty"><Empty description={`没有与“${search.trim()}”匹配的组件。试试其他名称、分类或描述。`}><Button type="button" variant="outline" onClick={clearSearch}>查看全部组件</Button></Empty></div>}
              </div>
            </div>
          </section>

          <button type="button" className={"showcase__back-to-top" + (showBackToTop ? " showcase__back-to-top--visible" : "")} onClick={scrollToTop} tabIndex={showBackToTop ? 0 : -1} aria-hidden={!showBackToTop} aria-label="回到顶部">↑</button>
          <footer className="showcase__footer"><div><strong>WineryUI</strong><span className="showcase__footer-text">组件、源码与使用路径，保持连接。</span></div><nav aria-label="更多资源"><a href="/theme.html">主题定制</a><a href="/motion.html">动效示例</a><a href="/ecosystem.html">多生态</a></nav></footer>
        </main>
      </div>
    </MotionConfig>
  );
}
