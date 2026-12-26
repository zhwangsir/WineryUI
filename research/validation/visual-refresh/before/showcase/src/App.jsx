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

// The documentation owns the catalog, including its order and published anchors.
const COMPONENTS = manifest.components;
const CATEGORY_COUNT = new Set(COMPONENTS.map((component) => component.category)).size;
const ENTRY_TRANSITION = { duration: 0.24, ease: [0.16, 1, 0.3, 1] };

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
      <Modal
        open={open}
        title="保存演示设置"
        onDismiss={dismiss}
        footer={
          <>
            <Button variant="outline" onClick={dismiss}>取消</Button>
            <Button onClick={() => { setOpen(false); setResult("已确认演示设置，未写入任何数据。"); }}>确认</Button>
          </>
        }
      >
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
    <section className="showcase__section home-workbench" id="home-playground" aria-labelledby="home-playground-title">
      <div className="home-section-heading">
        <div>
          <SectionLabel>01 / 交互工作台</SectionLabel>
          <h2 id="home-playground-title" className="home-section-title">先试用，再带入你的界面。</h2>
        </div>
        <p>五种基础交互，直接体验状态与反馈。</p>
      </div>
      <div className="home-preview-grid">
        <article className="home-preview" aria-labelledby="home-button-title">
          <h3 id="home-button-title">Button</h3>
          <p className="home-preview__description">主次分明，操作有回应。</p>
          <div className="home-preview__controls">
            <Button onClick={() => setNotice("已记录一次演示操作，没有发送请求。")}>试一下</Button>
            <Button variant="outline" onClick={() => setNotice("已重置演示状态。")}>重置</Button>
            <Button disabled>不可用</Button>
          </div>
          <p className="home-preview__status" role="status">{notice}</p>
        </article>
        <article className="home-preview" aria-labelledby="home-field-title">
          <h3 id="home-field-title">TextField</h3>
          <p className="home-preview__description">标签、输入与提示，一眼读懂。</p>
          <TextField id="home-project-name" label="项目名称" placeholder="为你的项目命名" value={name} maxLength={32} onChange={(event) => setName(event.target.value)} hint="最多 32 个字符，仅在本页预览。" />
          <p className="home-preview__status">预览名称：{name.trim() || "未命名项目"}</p>
        </article>
        <article className="home-preview" aria-labelledby="home-switch-title">
          <h3 id="home-switch-title">Switch</h3>
          <p className="home-preview__description">一个开关，对应一个明确状态。</p>
          <Switch label="紧凑预览" checked={compact} onChange={(event) => setCompact(event.target.checked)} />
          <div className={"home-density-preview" + (compact ? " home-density-preview--compact" : "")}>
            <span>组件名称</span><span>当前状态</span>
          </div>
          <p className="home-preview__status" role="status">{compact ? "紧凑间距" : "舒展间距"}</p>
        </article>
        <article className="home-preview" aria-labelledby="home-modal-title">
          <h3 id="home-modal-title">Modal</h3>
          <p className="home-preview__description">需要确认时出现，完成后回到原处。</p>
          <ModalDemo />
        </article>
        <article className="home-preview home-preview--wide" aria-labelledby="home-tabs-title">
          <h3 id="home-tabs-title">Tabs</h3>
          <p className="home-preview__description">同一上下文，切换不同信息。</p>
          <Tabs defaultValue="overview" tabs={[
            { value: "overview", label: "概览", panel: "以纸色、墨色与发丝线组织层级。组件保留清晰的默认态、焦点态与禁用态。" },
            { value: "usage", label: "用法", panel: "在组件手册中查看接口和示例，将所需源码与令牌带入你的项目。" },
            { value: "rules", label: "约束", panel: "颜色、排印与间距由令牌驱动。动效只解释反馈，并尊重减少动态效果偏好。" },
          ]} />
        </article>
      </div>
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
    [component.name, component.title, component.category, component.description]
      .some((value) => value.toLowerCase().includes(query))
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
  const clearSearch = () => {
    setSearch("");
    searchRef.current?.focus();
  };

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
      <div className="wui-layout showcase-home">
        <Sidebar active="home" theme={slug} onThemeChange={setSlug} />
        <main className="wui-main" id="main" tabIndex={-1}>
          <motion.header className="showcase__header home-intro"
            initial={reducedMotion ? false : { y: 4 }}
            animate={{ y: 0 }}
            transition={reducedMotion ? { duration: 0 } : ENTRY_TRANSITION}
          >
            <p className="showcase__eyebrow">WineryUI / Component handbook</p>
            <h1 className="showcase__display">有秩序的界面，<span>从这里开始。</span></h1>
            <p className="showcase__lede">以纸、墨与发丝线组织界面。浏览组件接口，在真实交互中确认状态与反馈。</p>
            <nav className="showcase__nav" aria-label="探索 WineryUI">
              <a className="home-intro__primary" href="/docs.html">打开组件手册 <span aria-hidden="true">↗</span></a>
              <a href="#home-playground">试用核心组件</a>
              <a href="/motion.html">动效与玻璃</a>
            </nav>
          </motion.header>

          <CorePlayground />

          <section className="showcase__section home-catalog" aria-labelledby="home-catalog-title">
            <div className="home-section-heading">
              <div>
                <SectionLabel>02 / 组件手册</SectionLabel>
                <h2 id="home-catalog-title" className="home-section-title">组件总览 · {COMPONENTS.length} 个组件 · {CATEGORY_COUNT} 个分类</h2>
              </div>
              <p>目录与组件文档保持同源。</p>
            </div>
            <form className="showcase__search" role="search" aria-label="组件目录搜索" onSubmit={(event) => event.preventDefault()}>
              <label htmlFor="home-component-search" className="showcase__search-label">搜索组件</label>
              <div className="showcase__search-controls">
                <input ref={searchRef} id="home-component-search" type="search" placeholder="名称、分类或描述…" value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  onKeyDown={(event) => { if (event.key === "Escape") clearSearch(); }}
                  aria-describedby="home-search-status" aria-controls="home-component-results" className="showcase__search-input" />
                <Button type="button" variant="outline" onClick={clearSearch} disabled={!search}>清空搜索</Button>
              </div>
            </form>
            <p id="home-search-status" className="showcase__search-status" role="status" aria-live="polite" aria-atomic="true">
              {query ? `找到 ${filteredComponents.length} 个组件，共 ${COMPONENTS.length} 个。` : `显示全部 ${COMPONENTS.length} 个组件。`}
            </p>
            <div id="home-component-results">
              {filteredComponents.length ? (
                <div className="showcase__bento-grid">
                  {filteredComponents.map((component) => (
                    <motion.a key={component.name} href={`/docs.html#doc-${component.name}`} aria-label={`${component.title} 组件文档`}
                      className="showcase__bento-item" initial={false} animate={{ y: 0 }}
                      whileHover={reducedMotion ? { y: 0 } : { y: -2 }}
                      transition={{ duration: reducedMotion ? 0 : 0.16, ease: "easeOut" }}>
                      <span className="showcase__bento-name">{component.title}</span>
                      <span className="showcase__bento-cat">{component.category}</span>
                      <span className="showcase__bento-desc">{component.description}</span>
                    </motion.a>
                  ))}
                </div>
              ) : (
                <div className="showcase__search-empty">
                  <Empty description={`没有与“${search.trim()}”匹配的组件。试试其他名称、分类或描述。`}>
                    <Button type="button" variant="outline" onClick={clearSearch}>查看全部组件</Button>
                  </Empty>
                </div>
              )}
            </div>
          </section>

          <button type="button" className={"showcase__back-to-top" + (showBackToTop ? " showcase__back-to-top--visible" : "")}
            onClick={scrollToTop} tabIndex={showBackToTop ? 0 : -1} aria-hidden={!showBackToTop} aria-label="回到顶部">↑</button>
          <footer className="showcase__footer">
            <SectionLabel>WineryUI</SectionLabel>
            <span className="showcase__footer-text">组件 · 令牌 · 使用手册</span>
          </footer>
        </main>
      </div>
    </MotionConfig>
  );
}
