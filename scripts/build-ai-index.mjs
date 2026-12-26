#!/usr/bin/env node
// One catalog from the real registry, source-bound contracts, motion metadata and compiled examples.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
const defaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const hash = text => createHash('sha256').update(text).digest('hex');
const stringify = value => JSON.stringify(value, null, 2) + '\n';
const show = value => typeof value === 'string' ? value : JSON.stringify(value);

export async function generateAiIndex({ check = false, root = defaultRoot } = {}) {
  const read = p => readFileSync(join(root, p), 'utf8');
  const json = p => JSON.parse(read(p));
  const outputs = new Map();
  const required = json('docs/ai/contract-schema.json').properties.entries.items.required;
  const contracts = [];
  const sourceFiles = new Set(['components/registry.json', 'docs/manifest.json', 'tokens/dist/wineryui.css', 'package.json']);
  // Every bundle in docs/ai/contracts is loaded, so a batch can own its own contract file
  // instead of editing a shared bundle that other work is reviewing.
  const bundleNames = readdirSync(join(root, 'docs/ai/contracts'))
    .filter(file => file.endsWith('.json'))
    .map(file => basename(file, '.json'))
    .sort();
  const bundles = bundleNames.map(name => {
    const path = `docs/ai/contracts/${name}.json`;
    const bundle = json(path);
    if (bundle.schemaVersion !== 1 || !Array.isArray(bundle.entries)) throw new Error(`Invalid bundle: ${path}`);
    for (const [source, expected] of Object.entries(bundle.reviewedSourceHashes ?? {})) {
      if (!existsSync(join(root, source)) || hash(readFileSync(join(root, source))) !== expected) {
        throw new Error(`Contract source changed; review before updating fingerprint: ${path} -> ${source}`);
      }
    }
    for (const entry of bundle.entries) {
      for (const field of required) if (!(field in entry)) throw new Error(`${path}: ${entry.id} missing ${field}`);
      if (entry.kind === 'effect' && !entry.effectContract) throw new Error(`${entry.id}: missing effect lifecycle contract`);
      for (const source of entry.sourceFiles) {
        if (!existsSync(join(root, source))) throw new Error(`Missing source: ${source}`);
        if (!bundle.reviewedSourceHashes[source]) throw new Error(`Unreviewed source: ${path} -> ${source}`);
        sourceFiles.add(source);
      }
      contracts.push({ ...entry, platform: entry.framework || bundle.platform, bundlePath: path, documentation: `ai/${name}.md` });
    }
    outputs.set(`docs/ai/${name}.md`, renderBundle(name, bundle));
    return bundle;
  });
  const registry = json('components/registry.json');
  const manifest = json('docs/manifest.json');
  const entries = registry.items.map(item => {
    const reactFile = item.files.find(f => /^components\/react\/.*\.jsx$/.test(f.path))?.path;
    const name = reactFile ? basename(reactFile, '.jsx') : item.name;
    const doc = manifest.components.find(c => c.name === name);
    const files = item.files.map(f => f.path).filter(p => existsSync(join(root, p)));
    const vueFile = `components/vue/${name}.vue`;
    if (existsSync(join(root, vueFile)) && !files.includes(vueFile)) files.push(vueFile);
    for (const file of files) sourceFiles.add(file);
    const id = `component.${name}`;
    const refs = contracts.filter(c => c.id === id).map(contractRef);
    const reviewed = ['react', 'vue'].every(platform => refs.some(ref => ref.platform === platform));
    return { id, kind: 'component', name: item.title || doc?.title || name, registryName: item.name,
      category: doc?.category, sourceFiles: files,
      status: reviewed ? 'contract-reviewed' : refs.length ? 'partial-contract' : 'legacy-awaiting-contract',
      platforms: { react: reactFile ? 'source-present' : 'unsupported', vue: existsSync(join(root, vueFile)) ? 'source-present' : 'unsupported' },
      contracts: refs,
      note: reviewed ? 'Read each platform contract; framework coverage is not device or environment verification.' : 'Catalog presence only; do not infer mature API or AI reproduction.' };
  });
  const other = bundles.find(b => b.platform === 'other-platforms');
  for (const record of other?.inventory ?? []) {
    const entry = entries.find(e => e.id === record.id);
    if (entry) {
      entry.platforms[record.framework] = record.status;
      entry.platformSources ??= {};
      entry.platformSources[record.framework] = record.sourceFiles;
      for (const file of record.sourceFiles ?? []) if (existsSync(join(root, file))) sourceFiles.add(file);
    }
  }
  // motion-catalog.js is fingerprint-reviewed by docs/ai/contracts/effects.json; new motion work
  // lands in showcase/src/motion-extra.js so the reviewed catalog stays untouched.
  const motionCatalogs = ['showcase/src/motion-catalog.js', 'showcase/src/motion-extra.js']
    .filter(path => existsSync(join(root, path)));
  for (const catalogPath of motionCatalogs) {
    const { MOTION_CATALOG } = await import(pathToFileURL(join(root, catalogPath)).href);
    for (const item of MOTION_CATALOG) {
      const refs = contracts.filter(c => c.id === (item.contract?.id || item.id));
      entries.push({ ...item, kind: 'effect', effectKind: item.kind, name: item.name || item.label, contracts: refs.map(contractRef),
        status: refs.length ? 'contract-reviewed' : 'metadata-only' });
      for (const file of item.sourceFiles ?? []) if (existsSync(join(root, file))) sourceFiles.add(file);
    }
  }
  // Same markers as the live React copy feature. Preserve the compiled body verbatim.
  const reactSourcePath = 'showcase/src/core-examples.jsx';
  const reactSource = read(reactSourcePath);
  const importLines = reactSource.slice(0, reactSource.indexOf('// @demo')).trim().split('\n');
  for (const match of reactSource.matchAll(/\/\/ @demo ([^\n]+)\n([\s\S]*?)\/\/ @end/g)) {
    const [, key, raw] = match;
    const body = raw.trim();
    const imports = importLines.filter(line => {
      const binding = line.match(/^import (?:\{ (\w+) \}|(\w+)) from /);
      return binding && new RegExp(`\\b${binding[1] || binding[2]}\\b`).test(body);
    });
    const snippetPath = `docs/ai/examples/react/${key}.jsx`;
    outputs.set(snippetPath, `${imports.join('\n')}\n\n${body}\n`);
    const vueName = key.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join('') + '.vue';
    const vuePath = `showcase/src/vue/examples/${vueName}`;
    const files = [reactSourcePath];
    const examples = [{ platform: 'react', sourcePath: reactSourcePath, exportName: body.match(/export function (\w+)/)?.[1],
      snippet: snippetPath, relativeTo: 'showcase/src', id: key }];
    if (existsSync(join(root, vuePath))) {
      const copied = `docs/ai/examples/vue/${vueName}`;
      outputs.set(copied, read(vuePath));
      files.push(vuePath);
      examples.push({ platform: 'vue', sourcePath: vuePath, snippet: copied, relativeTo: 'showcase/src/vue/examples', id: key });
    }
    files.forEach(file => sourceFiles.add(file));
    entries.push({ id: `recipe.example.${key}`, kind: 'recipe', name: key, sourceFiles: files,
      status: 'handwritten-same-source-example', examples, aiGenerated: 'not-an-ai-generated-reproduction' });
  }
  const generatedPath = 'docs/ai/generated-compositions.json';
  if (existsSync(join(root, generatedPath))) {
    sourceFiles.add(generatedPath);
    for (const recipe of json(generatedPath).entries) {
      const refs = recipe.contractIds.map(id => {
        const entry = contracts.find(c => c.id === id && (c.platform === recipe.platform || c.platform === 'effects'));
        if (!entry) throw new Error(`Missing composition contract: ${recipe.id} -> ${id}`);
        return contractRef(entry);
      });
      for (const path of recipe.sourceFiles) {
        if (!existsSync(join(root, path))) throw new Error(`Missing generated composition source: ${path}`);
        sourceFiles.add(path);
      }
      entries.push({ ...recipe, contracts: refs, verification: '/ai/verification.json' });
    }
  }
  // Existing page compositions are inventoried, not declared reviewed merely because HTML exists.
  for (const file of readdirSync(join(root, 'showcase')).filter(f => f.endsWith('.html')).sort()) {
    // 404 is copied from public, not compiled from the retained root draft.
    const productionSource = file === '404.html' ? 'showcase/public/404.html' : null;
    const path = productionSource || `showcase/${file}`;
    const html = read(path);
    const script = html.match(/<script[^>]*src=["']([^"']+)["']/)?.[1];
    const src = script ? `showcase/${script.replace(/^\//, '')}` : null;
    const files = [path, ...(src && existsSync(join(root, src)) ? [src] : [])];
    if (productionSource) files.push(`showcase/${file}`, 'tokens/dist/wineryui.css', 'showcase/src/showcase.css', 'showcase/src/sidebar.css', 'scripts/ai-public-assets.mjs');
    files.forEach(file => sourceFiles.add(file));
    entries.push({ id: `recipe.page.${basename(file, '.html')}`, kind: 'recipe', name: html.match(/<title>(.*?)<\/title>/)?.[1] || file,
      sourceFiles: files, status: 'page-inventory-only', developmentRoute: `/${file}`, contracts: [],
      ...(productionSource ? { productionSource, productionRoute: '/404.html' } : {}),
      note: productionSource ? '生产静态404来自public；根404草稿仍保留。公开样式及发布脚本已列入来源；不代表视觉验收或未知路径部署策略已验证。' : '源码页面清单；开发路径不代表已进入生产构建，也不代表完整组合契约或运行验收。' });
  }
  const unique = new Set();
  for (const entry of entries) {
    if (unique.has(entry.id)) throw new Error(`Duplicate catalog id: ${entry.id}`);
    unique.add(entry.id);
  }
  // Make real import dependencies reachable to a reader without inventing package exports.
  for (const folder of ['components/react', 'components/vue', 'components/css']) {
    if (existsSync(join(root, folder))) for (const file of readdirSync(join(root, folder))) {
      if (/\.(jsx|vue|css|js)$/.test(file)) sourceFiles.add(`${folder}/${file}`);
    }
  }
  const sources = [...sourceFiles].sort().map(path => ({ path, sha256: hash(readFileSync(join(root, path))), url: `/ai/source/${path}.txt` }));
  const verification = existsSync(join(root, 'docs/ai/verification.json')) ? json('docs/ai/verification.json') : { aiGenerated: 'not-run', note: 'Source/schema checks are not reproduction evidence.' };
  const index = {
    schemaVersion: 1, library: { name: 'WineryUI', version: json('package.json').version, distribution: 'repository-source; no published npm package asserted' },
    revision: hash(stringify({ sources, contracts, verification })),
    entrypoints: { guide: '/ai/README.md', catalog: '/ai/CATALOG.md', machine: '/ai/index.json' },
    authorities: ['components/registry.json', 'docs/manifest.json', 'showcase/src/motion-catalog.js', 'showcase/src/motion-extra.js', 'docs/ai/contracts/*.json', 'compiled React markers and Vue SFCs'],
    counts: { components: entries.filter(e => e.kind === 'component').length, motionCatalog: entries.filter(e => e.kind === 'effect').length, recipes: entries.filter(e => e.kind === 'recipe').length },
    scope: 'Inventory coverage is not implementation, accessibility, AI reproduction or four-platform completion.',
    entries, sources, verification,
  };
  outputs.set('docs/ai/index.json', stringify(index));
  outputs.set('docs/ai/CATALOG.md', '# WineryUI AI目录\n\n由真实登记、动效目录、编译示例与页面入口生成。状态不是通过率；先打开契约再生成。\n\n| 稳定ID | 类型 | 名称 | 状态 | 契约 |\n|---|---|---|---|---|\n' + entries.map(e => `| ${e.id} | ${e.kind} | ${e.name} | ${e.status} | ${(e.contracts ?? []).map(c => `[${c.platform}](${c.documentation.replace(/^ai\//, './')}#${c.id.replaceAll('.', '-')}${['vanilla', 'flutter'].includes(c.platform) ? '-' + c.platform : ''})`).join(' / ') || '未完成'} |`).join('\n') + '\n');
  for (const [path, text] of outputs) {
    if (check) {
      if (!existsSync(join(root, path)) || read(path) !== text) throw new Error(`Generated AI artifact is stale: ${path}`);
    } else {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text, 'utf8');
    }
  }
  return { index, outputFiles: [...outputs.keys()] };
}
function contractRef(entry) {
  return { id: entry.id, platform: entry.platform, path: entry.bundlePath, documentation: entry.documentation,
    status: 'source-reviewed', verification: entry.verification };
}
function renderBundle(name, bundle) {
  let text = `# WineryUI ${name} AI契约\n\n从 contracts/${name}.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。\n`;
  const titles = { useWhen: '何时选用', avoidWhen: '何时不用', requiredContext: '所需上下文', imports: '真实导入与路径基准', dependencies: '依赖', examples: '同源最小示例与状态例', props: '属性与默认值', events: '事件签名', slots: '插槽', stateContract: '状态契约', composition: '组合约束', tokens: '设计令牌', customization: '允许定制', prohibited: '禁止做法', adaptation: '跨平台及环境适配', effectContract: '效果触发、清理与降级', verification: '验证事实与缺口' };
  for (const entry of bundle.entries) {
    text += `\n<a id="${entry.id.replaceAll('.', '-')}${entry.framework ? '-' + entry.framework : ''}"></a>\n## ${entry.name}${entry.framework ? ' / ' + entry.framework : ''}\n\n稳定ID：\`${entry.id}\`\n\n源码：${entry.sourceFiles.map(p => `[${p}](./source/${p}.txt)`).join('、')}\n`;
    for (const [key, title] of Object.entries(titles)) {
      if (!(key in entry)) continue;
      text += `\n### ${title}\n\n`;
      const value = entry[key];
      if (Array.isArray(value)) text += value.length ? value.map(v => `- ${show(v)}`).join('\n') + '\n' : '无；不暗示额外API。\n';
      else text += '```json\n' + JSON.stringify(value, null, 2) + '\n```\n';
    }
  }
  return text;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await generateAiIndex({ check: process.argv.includes('--check') });
  console.log(JSON.stringify({ mode: process.argv.includes('--check') ? 'check' : 'generate', counts: result.index.counts, revision: result.index.revision, outputFiles: result.outputFiles.length }));
}
