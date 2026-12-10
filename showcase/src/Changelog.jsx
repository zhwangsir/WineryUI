import { useState, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import Sidebar from "./Sidebar.jsx";
import SectionLabel from "../../components/react/section-label.jsx";
import Badge from "../../components/react/badge.jsx";
import Button from "../../components/react/button.jsx";
import TextField from "../../components/react/text-field.jsx";
import Select from "../../components/react/select.jsx";

const ENTRIES = [
  { version: "0.1.0", date: "2026-12-09", component: "Button", type: "feat", desc: "初始版本：solid / outline 两变体，disabled 态，focus-visible 2px outline" },
  { version: "0.1.0", date: "2026-12-09", component: "Modal", type: "feat", desc: "初始版本：受控 open + onDismiss，遮罩点击关闭" },
  { version: "0.1.1", date: "2026-12-10", component: "Modal", type: "fix", desc: "新增焦点陷阱：Tab 循环、Escape 关闭、焦点返回触发元素（Base UI）" },
  { version: "0.1.0", date: "2026-12-09", component: "Tabs", type: "feat", desc: "初始版本：受控 defaultValue，支持无面板模式" },
  { version: "0.1.0", date: "2026-12-09", component: "Select", type: "feat", desc: "初始版本：label / placeholder / options，支持禁用选项" },
  { version: "0.1.0", date: "2026-12-09", component: "Alert", type: "feat", desc: "初始版本：default / success / warning / error 四变体" },
  { version: "0.1.0", date: "2026-12-09", component: "Tooltip", type: "feat", desc: "初始版本：hover 浮现，发丝描边浮层" },
  { version: "0.1.0", date: "2026-12-09", component: "Progress", type: "feat", desc: "初始版本：value / label / showValue" },
  { version: "0.1.0", date: "2026-12-09", component: "Skeleton", type: "feat", desc: "初始版本：title / text / circle 三变体" },
  { version: "0.1.0", date: "2026-12-09", component: "Message", type: "feat", desc: "初始版本：success / error / warning 三类型，autoClose 支持" },
  { version: "0.1.0", date: "2026-12-09", component: "Empty", type: "feat", desc: "初始版本：description + 可选 children" },
  { version: "0.1.0", date: "2026-12-09", component: "TextField", type: "feat", desc: "初始版本：label / placeholder / hint / error" },
  { version: "0.1.0", date: "2026-12-09", component: "Textarea", type: "feat", desc: "初始版本：label / placeholder / hint / error" },
  { version: "0.1.0", date: "2026-12-09", component: "Checkbox", type: "feat", desc: "初始版本：defaultChecked / disabled" },
  { version: "0.1.0", date: "2026-12-09", component: "Switch", type: "feat", desc: "初始版本：defaultChecked / disabled" },
  { version: "0.1.0", date: "2026-12-09", component: "Radio", type: "feat", desc: "初始版本：defaultChecked / disabled" },
  { version: "0.1.0", date: "2026-12-09", component: "Badge", type: "feat", desc: "初始版本" },
  { version: "0.1.0", date: "2026-12-09", component: "PullQuote", type: "feat", desc: "初始版本" },
  { version: "0.1.0", date: "2026-12-09", component: "HairlineCard", type: "feat", desc: "初始版本" },
  { version: "0.1.0", date: "2026-12-09", component: "Divider", type: "feat", desc: "初始版本" },
  { version: "0.1.0", date: "2026-12-09", component: "SectionLabel", type: "feat", desc: "初始版本" },
  { version: "0.1.0", date: "2026-12-09", component: "Icon", type: "feat", desc: "初始版本" },
  { version: "0.1.0", date: "2026-12-09", component: "Link", type: "feat", desc: "初始版本" },
];

const COMPONENT_OPTIONS = [
  { value: "", label: "全部组件" },
  ...[...new Set(ENTRIES.map((e) => e.component))].sort().map((c) => ({ value: c, label: c })),
];

const TYPE_LABEL = { feat: "feat", fix: "fix", breaking: "breaking" };

function groupByMonth(entries) {
  const groups = new Map();
  for (const entry of entries) {
    const key = entry.date.slice(0, 7);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  return [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]));
}

function formatMonth(key) {
  const [year, month] = key.split("-");
  return year + " 年 " + parseInt(month, 10) + " 月";
}

export default function Changelog() {
  const reduced = useReducedMotion();
  const [component, setComponent] = useState("");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return ENTRIES.filter((e) => {
      if (component && e.component !== component) return false;
      if (query) {
        const q = query.toLowerCase();
        return (
          e.component.toLowerCase().includes(q) ||
          e.desc.toLowerCase().includes(q) ||
          e.version.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [component, query]);

  const groups = useMemo(() => groupByMonth(filtered), [filtered]);

  return (
    <div className="wui-layout">
      <Sidebar active="changelog" />
      <main className="wui-main">
        <nav className="showcase__breadcrumbs" aria-label="面包屑导航">
          <a href="/index.html">首页</a>
          <span className="showcase__breadcrumbs-sep">/</span>
          <span>变更日志</span>
        </nav>

        <header className="showcase__header">
          <SectionLabel>WineryUI · Changelog</SectionLabel>
          <h1 className="showcase__display">组件变更日志</h1>
          <p className="showcase__lede">
            按时间线浏览 WineryUI 组件的所有更新记录。
          </p>
          <a className="wui-changelog__rss" href="/changelog.xml" aria-label="订阅 RSS 源">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 11a9 9 0 0 1 9 9" />
              <path d="M4 4a16 16 0 0 1 16 16" />
              <circle cx="5" cy="19" r="1" />
            </svg>
            RSS 订阅
          </a>
        </header>

        <div className="wui-changelog__toolbar">
          <Select
            label="组件筛选"
            options={COMPONENT_OPTIONS}
            value={component}
            onChange={setComponent}
            placeholder="全部组件"
          />
          <TextField
            label="搜索"
            placeholder="搜索组件、版本或变更内容"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {groups.length === 0 ? (
          <div className="wui-changelog__empty">没有匹配的变更记录</div>
        ) : (
          groups.map(([month, entries]) => (
            <motion.section
              key={month}
              className="wui-changelog__group"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="wui-changelog__group-title">{formatMonth(month)}</h2>
              <div className="wui-changelog__timeline">
                {entries.map((entry, i) => (
                  <motion.article
                    key={entry.component + entry.version + entry.date}
                    className={"wui-changelog__entry" + (entry.type === "breaking" ? " wui-changelog__entry--accent" : "")}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: reduced ? 0 : 0.25, delay: reduced ? 0 : i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="wui-changelog__entry-head">
                      <span className="wui-changelog__version">v{entry.version}</span>
                      <span className={"wui-changelog__type--" + entry.type}>{TYPE_LABEL[entry.type]}</span>
                      <span className="wui-changelog__component">{entry.component}</span>
                      <span className="wui-changelog__date">{entry.date}</span>
                    </div>
                    <p className="wui-changelog__desc">{entry.desc}</p>
                  </motion.article>
                ))}
              </div>
            </motion.section>
          ))
        )}
      </main>
    </div>
  );
}
