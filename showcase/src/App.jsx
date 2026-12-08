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

export default function App() {
  return (
    <div className="showcase">
      <header className="showcase__header">
        <SectionLabel>WineryUI · Style Pack v0.2 · Editorial</SectionLabel>
        <h1 className="showcase__display">编辑杂志风</h1>
        <p className="showcase__lede">
          暖米纸上的衬线杂志版面。秩序来自留白与一条发丝线，而不是分栏装饰。
          本页所有数值均来自 --winery-* 令牌——换 data-winery-theme 即换风格，组件零改动。
        </p>
      </header>

      <section className="showcase__section">
        <SectionLabel>Button · Contrast Lockup</SectionLabel>
        <div className="showcase__row">
          <Button>Read Story</Button>
          <Button variant="outline">Subscribe</Button>
          <Button disabled>Disabled</Button>
        </div>
        <p className="showcase__hint">hover 反色 200ms · focus-visible 2px outline · 大写 0.2em 字距 · 直角</p>
      </section>

      <section className="showcase__section">
        <SectionLabel>Text Link · Underline</SectionLabel>
        <div className="showcase__row">
          <TextLink href="#" onClick={(e) => e.preventDefault()}>View All Stories</TextLink>
          <TextLink accent href="#" onClick={(e) => e.preventDefault()}>Archive 2026</TextLink>
        </div>
        <p className="showcase__hint">下划线 hover 展开 500ms emphasized · 陈玫色仅此处与选中态</p>
      </section>

      <section className="showcase__section">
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
        <SectionLabel>Pull Quote · Component</SectionLabel>
        <PullQuote cite="WineryUI Rules">风格不是画出来的，是约束出来的。</PullQuote>
      </section>

      <footer className="showcase__footer">
        <SectionLabel>WineryUI</SectionLabel>
        <span className="showcase__footer-text">tokens · styles · components · showcase · rules</span>
      </footer>
    </div>
  );
}
