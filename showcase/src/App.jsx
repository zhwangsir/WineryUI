import Button from "../../components/react/button.jsx";
import TextLink from "../../components/react/link.jsx";
import SectionLabel from "../../components/react/section-label.jsx";
import HairlineCard from "../../components/react/hairline-card.jsx";
import TextField from "../../components/react/text-field.jsx";
import Textarea from "../../components/react/textarea.jsx";
import Checkbox from "../../components/react/checkbox.jsx";
import Switch from "../../components/react/switch.jsx";
import Badge from "../../components/react/badge.jsx";
import PullQuote from "../../components/react/pull-quote.jsx";
import Divider from "../../components/react/divider.jsx";
import { Radio, RadioGroup } from "../../components/react/radio.jsx";
import Alert from "../../components/react/alert.jsx";
import Select from "../../components/react/select.jsx";
import Progress from "../../components/react/progress.jsx";
import Skeleton from "../../components/react/skeleton.jsx";
import Tooltip from "../../components/react/tooltip.jsx";
import Modal from "../../components/react/modal.jsx";
import Message from "../../components/react/message.jsx";
import Tabs from "../../components/react/tabs.jsx";
import Empty from "../../components/react/empty.jsx";
import { useEffect, useState, useCallback, useRef } from "react";
import Sidebar from "./Sidebar.jsx";
import { GlassWebGL2 } from "./GlassWebGL2.jsx";

const COMPONENTS = [
  { n: "button", t: "Button", c: "通用" },
  { n: "link", t: "TextLink", c: "通用" },
  { n: "section-label", t: "SectionLabel", c: "通用" },
  { n: "icon", t: "Icon", c: "通用" },
  { n: "divider", t: "Divider", c: "布局" },
  { n: "hairline-card", t: "HairlineCard", c: "数据展示" },
  { n: "badge", t: "Badge", c: "数据展示" },
  { n: "pull-quote", t: "PullQuote", c: "数据展示" },
  { n: "text-field", t: "TextField", c: "数据录入" },
  { n: "textarea", t: "Textarea", c: "数据录入" },
  { n: "checkbox", t: "Checkbox", c: "数据录入" },
  { n: "switch", t: "Switch", c: "数据录入" },
  { n: "radio", t: "Radio / RadioGroup", c: "数据录入" },
  { n: "select", t: "Select", c: "数据录入" },
  { n: "alert", t: "Alert", c: "反馈" },
  { n: "progress", t: "Progress", c: "反馈" },
  { n: "skeleton", t: "Skeleton", c: "反馈" },
  { n: "tooltip", t: "Tooltip", c: "反馈" },
  { n: "modal", t: "Modal", c: "反馈" },
  { n: "message", t: "Message", c: "反馈" },
  { n: "empty", t: "Empty", c: "反馈" },
  { n: "tabs", t: "Tabs", c: "导航" },
  { n: "table", t: "Table", c: "数据展示" },
  { n: "form", t: "Form", c: "数据录入" },
  { n: "input", t: "Input", c: "数据录入" },
];

const THEMES = [
  { slug: "editorial", name: "编辑杂志风", blurb: "暖米纸上的衬线杂志版面。秩序来自留白与一条发丝线，而不是分栏装饰。" },
  { slug: "dark-console", name: "暗色控制台", blurb: "近黑蓝灰上的单色控制台。等宽担任展示面，层次靠明度阶梯与发丝线，陈玫提亮一档做唯一暖色。" },
];

function ThemeSwitcher({ slug, setSlug }) {
  return (
    <div className="showcase__theme-switch" role="group" aria-label="主题切换">
      <button
        type="button"
        className={"showcase__theme-icon" + (slug === "editorial" ? " showcase__theme-icon--active" : "")}
        onClick={() => setSlug("editorial")}
        aria-label="浅色主题"
        title="浅色主题"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/>
          <line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/>
          <line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
      </button>
      <button
        type="button"
        className={"showcase__theme-icon" + (slug === "dark-console" ? " showcase__theme-icon--active" : "")}
        onClick={() => setSlug("dark-console")}
        aria-label="暗色主题"
        title="暗色主题"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      </button>
    </div>
  );
}

function ModalDemo() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>打开 Modal</Button>
      <Modal
        open={open}
        title="确认发布"
        onDismiss={() => setOpen(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>取消</Button>
            <Button onClick={() => setOpen(false)}>确认</Button>
          </>
        }
      >
        发布后，风格包写入 db.json，Showcase 同步刷新。
      </Modal>
    </>
  );
}

export default function App() {
  const [slug, setSlug] = useState(
    () => localStorage.getItem("winery-theme") || document.documentElement.getAttribute("data-winery-theme") || "editorial"
  );
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [search, setSearch] = useState("");
  
  const filteredComponents = COMPONENTS.filter((c) =>
    c.t.toLowerCase().includes(search.toLowerCase()) ||
    c.c.toLowerCase().includes(search.toLowerCase())
  );
  
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("showcase__fade-in--visible");
          }
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll(".showcase__fade-in").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  
  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  useEffect(() => {
    document.documentElement.setAttribute("data-winery-theme", slug);
    localStorage.setItem("winery-theme", slug);
  }, [slug]);
  const current = THEMES.find((t) => t.slug === slug) || THEMES[0];
  return (
    <div className="wui-layout">
      <Sidebar active="home" />
      <main className="wui-main">
        
      <nav className="showcase__breadcrumbs" aria-label="面包屑导航">
        <a href="/index.html">首页</a>
        <span className="showcase__breadcrumbs-sep">/</span>
        <span>组件总览</span>
      </nav>
      <header className="showcase__header showcase__hero-glass">
        <GlassWebGL2 variant="hero" blurAmount={10} refractionStrength={0.08}>
        <div className="showcase__header-top">
          <SectionLabel>{"WineryUI · Style Pack · " + current.name}</SectionLabel>
          <ThemeSwitcher slug={slug} setSlug={setSlug} />
        </div>
        <p className="showcase__eyebrow">— 2026 / 组件库</p>
        <h1 className="showcase__display">
          {current.name}<em className="showcase__display-em">，无需妥协。</em>
        </h1>
        <p className="showcase__lede">
          {current.blurb}
          本页所有数值均来自 --winery-* 令牌——换 data-winery-theme 即换风格，组件零改动。
        </p>
        <nav className="showcase__nav">
          <a href="/docs.html">组件文档</a>
          <a href="/motion.html">动效库</a>
          <a href="/ecosystem.html">多生态</a>
          <a href="/theme.html">主题定制器</a>
          <a href="/vanilla.html">Vanilla</a>
        </nav>
        </GlassWebGL2>
      </header>

      <section className="showcase__section showcase__fade-in">
        <SectionLabel>组件总览 · 25 个组件 · 6 个分类</SectionLabel>
        <div className="showcase__search">
          <input
            type="text"
            placeholder="搜索组件…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="showcase__search-input"
          />
        </div>
        <div className="showcase__bento-grid">
          {filteredComponents.map((c, i) => (
            <a 
              key={c.n} 
              href="/docs.html" 
              className={`showcase__bento-item ${
                i === 0 ? 'showcase__bento-item--large' : 
                i === 1 ? 'showcase__bento-item--wide' : 
                i === 2 ? 'showcase__bento-item--tall' : ''
              }`}
            >
              <span className="showcase__bento-name">{c.t}</span>
              <span className="showcase__bento-cat">{c.c}</span>
              {i === 0 && <span className="showcase__bento-desc">核心组件，支持所有变体与状态</span>}
            </a>
          ))}
        </div>
      </section>

      <section className="showcase__section showcase__fade-in">
        <SectionLabel>Button · Contrast Lockup</SectionLabel>
        <div className="showcase__row">
          <Button>Read Story</Button>
          <Button variant="outline">Subscribe</Button>
          <Button disabled>Disabled</Button>
        </div>
        <p className="showcase__hint">hover 反色 200ms · focus-visible 2px outline · 大写 0.2em 字距 · 直角</p>
      </section>

      <section className="showcase__section showcase__fade-in">
        <SectionLabel>Text Link · Underline</SectionLabel>
        <div className="showcase__row">
          <TextLink href="#" onClick={(e) => e.preventDefault()}>View All Stories</TextLink>
          <TextLink accent href="#" onClick={(e) => e.preventDefault()}>Archive 2026</TextLink>
        </div>
        <p className="showcase__hint">下划线 hover 展开 500ms emphasized · 陈玫色仅此处与选中态</p>
      </section>

      <section className="showcase__section showcase__fade-in">
        <SectionLabel>Hairline Card</SectionLabel>
        <div className="showcase__grid">
          <HairlineCard image="https://picsum.photos/seed/wineryui-a/640/420" imageAlt="示意图片" title="第一期 · 米与墨" meta="Editorial / Issue 01">
            <p className="showcase__card-text">卡片只有顶部一条 1px 发丝线。hover 时线从 /10 加深到 /40，图片以 1.02 倍慢速放大 600ms。</p>
          </HairlineCard>
          <HairlineCard image="https://picsum.photos/seed/wineryui-b/640/420" imageAlt="示意图片" title="第二期 · 字距与留白" meta="Editorial / Issue 02">
            <p className="showcase__card-text">层次靠字号级差与透明度建立，深度靠留白——没有阴影，没有圆角，没有渐变。</p>
          </HairlineCard>
        </div>
      </section>

      <section className="showcase__section">
        <SectionLabel>Pull Quote</SectionLabel>
        <blockquote className="showcase__quote">风格不是画出来的，是约束出来的。</blockquote>
      </section>

      <section className="showcase__section">
        <SectionLabel>Form · Hairline Fields</SectionLabel>
        <div className="showcase__form">
          <TextField label="Email" placeholder="you@example.com" hint="底部 1px 发丝线，聚焦加深 200ms" />
          <TextField label="Password" type="password" defaultValue="secret" error="必填" />
          <Textarea label="Message" placeholder="写点什么…" rows={3} />
          <div className="showcase__row">
            <Checkbox label="订阅周刊" defaultChecked />
            <Switch label="深色模式预告" />
          </div>
          <div>
            <Button>Submit</Button>
          </div>
        </div>
      </section>

      <section className="showcase__section">
        <SectionLabel>Badge · Divider</SectionLabel>
        <div className="showcase__row">
          <Badge>New Issue</Badge>
          <Badge accent>Archive</Badge>
        </div>
        <Divider />
      </section>

      <section className="showcase__section">
        <SectionLabel>Radio · P0 Batch</SectionLabel>
        <div className="showcase__form">
          <RadioGroup name="tier">
            <Radio value="daily" label="每日" />
            <Radio value="weekly" label="每周" defaultChecked />
            <Radio value="monthly" label="每月" />
          </RadioGroup>
          <RadioGroup name="plan" vertical>
            <Radio value="a" label="纵排组" />
            <Radio value="b" label="禁用项" disabled />
          </RadioGroup>
        </div>
      </section>

      <section className="showcase__section">
        <SectionLabel>Alert · Feedback</SectionLabel>
        <div className="showcase__form">
          <Alert title="Heads Up">Alert = 发丝边框 + 2px 色条；标题大写 label，正文石墨色。</Alert>
          <Alert variant="success" title="Success">成功色条取 tokens 的 success 色，四生态零字面值。</Alert>
          <Alert variant="warning" title="Warning">警告变体同配方，只换色条。</Alert>
          <Alert variant="danger" title="Error">danger 变体带 role="alert" 供读屏。</Alert>
        </div>
      </section>

      <section className="showcase__section">
        <SectionLabel>Select · Data Entry</SectionLabel>
        <div className="showcase__form">
          <Select
            label="栏目"
            placeholder="选择栏目"
            defaultValue="design"
            options={[
              { value: "design", label: "设计" },
              { value: "code", label: "工程" },
              { value: "ops", label: "运营" },
            ]}
          />
        </div>
      </section>

      <section className="showcase__section">
        <SectionLabel>Progress · Skeleton</SectionLabel>
        <div className="showcase__form">
          <Progress label="P0 组件进度" value={5} max={10} showValue />
          <Skeleton variant="title" />
          <Skeleton />
        </div>
      </section>

      <section className="showcase__section">
        <SectionLabel>Tooltip · Tabs</SectionLabel>
        <div className="showcase__form">
          <Tooltip content="发丝描边浮层，hover 浮现">
            <Button variant="outline">悬停看 Tooltip</Button>
          </Tooltip>
          <Tabs
            defaultValue="design"
            tabs={[
              { value: "design", label: "设计", panel: "编辑纪律：四色板、零圆角、零阴影。" },
              { value: "code", label: "工程", panel: "令牌单一真源；组件零字面值。" },
              { value: "ops", label: "运营", panel: "换肤只换 data-winery-theme 属性。" },
            ]}
          />
        </div>
      </section>

      <section className="showcase__section">
        <SectionLabel>Modal · Message · Empty</SectionLabel>
        <div className="showcase__row">
          <ModalDemo />
        </div>
        <Message type="success" autoClose={0}>已发布 · progress=72 落 db.json</Message>
        <Empty description="暂无数据">
          <Button>新建条目</Button>
        </Empty>
      </section>

      <section className="showcase__section">
        <SectionLabel>Pull Quote · Component</SectionLabel>
        <PullQuote cite="WineryUI Rules">风格不是画出来的，是约束出来的。</PullQuote>
      </section>

      <button
        className={"showcase__back-to-top" + (showBackToTop ? " showcase__back-to-top--visible" : "")}
        onClick={scrollToTop}
        aria-label="回到顶部"
      >
        ↑
      </button>
      
      <footer className="showcase__footer">
        <SectionLabel>WineryUI</SectionLabel>
        <span className="showcase__footer-text">tokens · styles · components · showcase · rules</span>
      </footer>
      </main>
    </div>
  );
}