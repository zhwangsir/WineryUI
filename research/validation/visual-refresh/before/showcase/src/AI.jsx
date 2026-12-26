import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import TextField from '../../components/react/text-field.jsx';
import Switch from '../../components/react/switch.jsx';
import catalog from '../../docs/ai/index.json';
import './ai.css';

const statusLabel = {
  'contract-reviewed': '契约已复核', 'partial-contract': '部分平台契约',
  'metadata-only': '仅检索元数据', 'legacy-awaiting-contract': '旧版待补契约',
  'ai-generated-composition': 'AI新生成组合（验证单列）',
  'handwritten-same-source-example': '既有同源示例', 'page-inventory-only': '页面清单，待复核',
};
const platformLabel = { react: 'React', vue: 'Vue', vanilla: 'Vanilla', flutter: 'Flutter', effects: '效果' };
export default function AI() {
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState('all');
  const [reviewedOnly, setReviewedOnly] = useState(true);
  const results = catalog.entries.filter(entry => {
    const text = `${entry.id} ${entry.name} ${entry.category || ''}`.toLowerCase();
    return text.includes(search.trim().toLowerCase()) && (kind === 'all' || entry.kind === kind)
      && (!reviewedOnly || entry.status === 'contract-reviewed');
  });
  return <div className="wui-layout">
    <Sidebar active="ai" />
    <main id="main" className="wui-main ai-manual" tabIndex={-1}>
      <header className="ai-header">
        <p className="ai-eyebrow">WINERYUI / AI IMPLEMENTATION HANDBOOK</p>
        <h1>让设计可检索，<br />让实现可验证。</h1>
        <p className="ai-lead">不要照着截图猜 API。从真实来源与平台契约出发，选择组件、组合状态，再生成可运行界面。</p>
        <nav className="ai-links" aria-label="AI使用入口">
          <a href="/ai/README.md">任务式使用指南 ↗</a>
          <a href="/ai/index.json">机器索引 JSON ↗</a>
          <a href="/llms.txt">llms.txt ↗</a>
          <a href="/ai/verification.json">验证与缺口 ↗</a>
        </nav>
      </header>
      <section className="ai-workflow" aria-label="使用流程">
        {['检索来源', '按端选型', '组合状态', '生成实现', '运行验证'].map((text, i) => <p key={text}><span>0{i + 1}</span>{text}</p>)}
      </section>
      <section className="ai-scope" aria-labelledby="ai-scope-title">
        <h2 id="ai-scope-title">目录覆盖，不是完成率。</h2>
        <p>{catalog.counts.components} 个登记组件 · {catalog.counts.motionCatalog} 个动效与效果条目 · {catalog.counts.recipes} 个示例与页面组合。首批聚焦五核心与有界高价值效果；其余项明确标记，不把源码存在当运行通过。</p>
        <p>React / Vue 的事件和插槽分别读取。Vanilla / Flutter 的实际能力、运行条件与未验证项单列；共享 CSS 不代表四端同像素。</p>
      </section>
      <section aria-labelledby="ai-catalog-title">
        <h2 id="ai-catalog-title">找到本次任务需要的契约</h2>
        <div className="ai-tools">
          <TextField id="ai-search" label="查找组件、效果或配方" value={search} onChange={event => setSearch(event.target.value)} placeholder="例如 Modal、Switch、glass" />
          <label className="ai-kind">目录类型<select value={kind} onChange={event => setKind(event.target.value)}><option value="all">全部类型</option><option value="component">组件</option><option value="effect">动效与效果</option><option value="recipe">组合与示例</option></select></label>
          <Switch label="只显示已复核契约" checked={reviewedOnly} onChange={event => setReviewedOnly(event.target.checked)} />
        </div>
        <p className="ai-results" role="status">当前显示 {results.length} 项；筛选不改变实现或验证状态。</p>
        {results.length === 0 && <p className="ai-empty">没有匹配条目。清空关键词，或关闭“只显示已复核契约”查看仍待补齐的目录。</p>}
        <div className="ai-catalog">
          {results.map(entry => <article className="ai-card" key={entry.id}>
            <p className="ai-status">{statusLabel[entry.status] || entry.status}</p>
            <h3>{entry.name}</h3>
            <code>{entry.id}</code>
            <p>{entry.hint || entry.desc || entry.note || '查看同源示例与具体平台边界。'}</p>
            <div className="ai-card-links">
              {(entry.contracts || []).map(ref => <a key={`${ref.platform}-${ref.id}`} href={`/${ref.documentation}#${ref.id.replaceAll('.', '-')}${['vanilla', 'flutter'].includes(ref.platform) ? '-' + ref.platform : ''}`}>{platformLabel[ref.platform] || ref.platform} 契约</a>)}
              {(entry.sourceFiles || []).slice(0, 1).map(path => <a key={path} href={catalog.sources.find(source => source.path === path)?.url}>实际源码</a>)}
            </div>
          </article>)}
        </div>
      </section>
      <section className="ai-reproduction" aria-labelledby="ai-reproduction-title">
        <h2 id="ai-reproduction-title">按公开说明生成，不复用旧演示冒充。</h2>
        <p>设置草稿组合：Button + TextField + Switch + Modal + Tabs，加真实 CSS 文字链接效果。输入、确认、键盘与焦点路径要在两端分别运行。</p>
        <nav className="ai-links" aria-label="AI生成组合复现"><a href="/ai-react.html">React 生成用例 ↗</a><a href="/ai-vue.html">Vue 生成用例 ↗</a><a href="/ai/verification.json">生成尝试与验收状态 ↗</a></nav>
        <p>当前声明：{catalog.verification.aiGenerated?.status || 'not-run'}。手写示例、资料校验、AI生成行为和真实设备证据分开记录；未测尺寸、减少动态现场、读屏及Flutter不自动通过。</p>
      </section>
    </main>
  </div>;
}
