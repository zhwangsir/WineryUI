// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MOTION_CATALOG, MOTION_EXTRA_BY_ID, SPRING_EASING_PRESETS } from '../showcase/src/motion-extra.js';

// C 批动效板块的静态契约检查。
// 这里只验证目录结构、契约绑定、源码路径、选择器可达与 reduced-motion 兜底；
// 不验证真实 CSS 像素、真实滚动、真实逐帧行为或 GPU/浏览器结果。
const root = process.cwd();
const source = (path) => readFileSync(resolve(root, path), 'utf8');
const sha256 = (path) => createHash('sha256').update(readFileSync(resolve(root, path))).digest('hex');

const bundle = JSON.parse(source('docs/ai/contracts/batch-c-effects.json'));
const schema = JSON.parse(source('docs/ai/contract-schema.json'));
const requiredFields = schema.properties.entries.items.required;
const effectContractFields = [
  'trigger', 'target', 'dynamicParameters', 'lifecycleCleanup',
  'reducedMotion', 'performance', 'compatibility', 'fallback',
];
const EFFECT_CONTRACT_KEYS = effectContractFields;

const frozenIds = new Set(
  JSON.parse(source('docs/ai/contracts/effects.json')).entries.map((entry) => entry.id),
);

describe('C 批动效目录结构', () => {
  it('导出 7 条动效条目且 id 唯一、不与既有目录冲突', () => {
    expect(Array.isArray(MOTION_CATALOG)).toBe(true);
    expect(MOTION_CATALOG).toHaveLength(7);
    expect(new Set(MOTION_CATALOG.map((entry) => entry.id)).size).toBe(7);
    for (const entry of MOTION_CATALOG) {
      expect(entry.id).toMatch(/^fx-[a-z-]+$/);
      expect(entry).toBe(MOTION_EXTRA_BY_ID[entry.id]);
      // 既有 24 条使用 tier-* / micro-* / glass-* 等前缀；批次内也不得撞既有契约 id。
      expect(entry.id).not.toMatch(/^(tier|micro|glass)-/);
      expect(frozenIds.has(entry.id)).toBe(false);
    }
    // 目录本身必须可序列化（AI 索引直接读取它）。
    expect(JSON.parse(JSON.stringify(MOTION_CATALOG))).toEqual(MOTION_CATALOG);
  });

  it('每条条目都带有完整的目录字段', () => {
    for (const entry of MOTION_CATALOG) {
      expect(typeof entry.kind).toBe('string');
      expect(entry.name).toBeTruthy();
      expect(entry.label).toBeTruthy();
      expect(entry.desc || entry.hint).toBeTruthy();
      expect(entry.sourceFiles.length).toBeGreaterThan(0);
      expect(entry.selectors.length).toBeGreaterThan(0);
      expect(entry.trigger.length).toBeGreaterThan(0);
      expect(entry.tokens.length).toBeGreaterThan(0);
      expect(entry.properties.length).toBeGreaterThan(0);
      expect(entry.contract.status).toBe('complete');
      expect(entry.contract.id).toBeTruthy();
      for (const path of entry.sourceFiles) expect(existsSync(resolve(root, path)), path).toBe(true);
      for (const token of entry.tokens) {
        expect(token.startsWith('--winery-') || token.startsWith('--wui-'), token).toBe(true);
      }
    }
  });

  it('七类动效各有一个可运行实现入口', () => {
    const byId = Object.fromEntries(MOTION_CATALOG.map((entry) => [entry.id, entry]));
    expect(Object.keys(byId)).toEqual([
      'fx-scroll-reveal', 'fx-number-ticker', 'fx-marquee', 'fx-layout-transition',
      'fx-spring-easing', 'fx-svg-draw', 'fx-split-text',
    ]);
    // 弹簧预设必须与 CSS 中的局部变量取值一致，避免两处漂移。
    const css = source('showcase/src/motion-extra.css');
    expect(css).toContain(SPRING_EASING_PRESETS.overshoot);
    expect(css).toContain(SPRING_EASING_PRESETS['spring-linear']);
  });
});

describe('C 批效果契约绑定', () => {
  it('每条 complete 条目的 contract.id 都命中契约包且含 effectContract', () => {
    const byId = new Map(bundle.entries.map((entry) => [entry.id, entry]));
    expect(byId.size).toBe(bundle.entries.length);
    expect(bundle.entries.length).toBe(MOTION_CATALOG.length);
    for (const entry of MOTION_CATALOG) {
      const contract = byId.get(entry.contract.id);
      expect(contract, entry.contract.id).toBeDefined();
      expect(contract.kind).toBe('effect');
      expect(contract.effectContract, entry.contract.id).toBeTruthy();
      for (const key of EFFECT_CONTRACT_KEYS) {
        expect(contract.effectContract[key], entry.contract.id + '.' + key).toBeTruthy();
      }
    }
    // 反向：契约包不得有目录之外的条目。
    for (const contract of bundle.entries) {
      expect(MOTION_CATALOG.some((entry) => entry.contract.id === contract.id), contract.id).toBe(true);
    }
  });

  it('契约条目含 schema 要求的全部字段且内容来自真实实现文件', () => {
    expect(bundle.schemaVersion).toBe(1);
    expect(bundle.platform).toBe('effects');
    expect(typeof bundle.reviewedAt).toBe('string');
    expect(bundle.reviewedRevision).toBeTruthy();
    for (const entry of bundle.entries) {
      for (const field of requiredFields) expect(entry, entry.id + '.' + field).toHaveProperty(field);
      expect(entry.verification.aiGeneratedExecution.status).toBe('not-run');
      expect(entry.verification.deviceEvidence.status).toBe('not-run');
      expect(entry.prohibited.length).toBeGreaterThan(0);
      for (const path of entry.sourceFiles) expect(existsSync(resolve(root, path)), path).toBe(true);
      for (const item of entry.imports) {
        if (item.path) expect(existsSync(resolve(root, item.path)), item.path).toBe(true);
        expect(item.syntax).toContain('import');
      }
      for (const example of entry.examples) {
        expect(example.path).toBeTruthy();
        expect(example.exportName).toBeTruthy();
        expect(existsSync(resolve(root, example.path)), example.path).toBe(true);
        const exported = new RegExp('export\\s+(async\\s+)?(function|const|let)\\s+' + example.exportName + '\\b');
        expect(exported.test(source(example.path)), example.exportName).toBe(true);
      }
    }
  });

  it('指纹覆盖全部来源文件且与实际 sha256 一致', () => {
    const hashes = bundle.reviewedSourceHashes;
    const covered = new Set(Object.keys(hashes));
    for (const entry of bundle.entries) {
      for (const path of entry.sourceFiles) expect(covered.has(path), path).toBe(true);
    }
    expect(covered.has('tokens/dist/wineryui.css')).toBe(true);
    for (const [path, hash] of Object.entries(hashes)) {
      expect(existsSync(resolve(root, path)), path).toBe(true);
      expect(hash, path).toMatch(/^[a-f0-9]{64}$/);
      expect(hash, 'Source changed; review contract before refreshing: ' + path).toBe(sha256(path));
    }
  });
});

describe('C 批实现可达与降级', () => {
  it('每条条目的选择器都能在对应 CSS 文件里找到', () => {
    for (const entry of MOTION_CATALOG) {
      const cssFiles = entry.sourceFiles.filter((path) => path.endsWith('.css'));
      expect(cssFiles.length, entry.id).toBeGreaterThan(0);
      const css = cssFiles.map(source).join('\n');
      const found = entry.selectors.filter((selector) => css.includes(selector));
      expect(found.length, entry.id + ' selectors: ' + entry.selectors.join(',')).toBeGreaterThan(0);
    }
  });

  it('每个实现都有 prefers-reduced-motion 兜底', () => {
    const css = source('showcase/src/motion-extra.css');
    const js = source('showcase/src/motion-extra.js');
    const reduceIndex = css.indexOf('@media (prefers-reduced-motion: reduce)');
    expect(reduceIndex).toBeGreaterThan(-1);
    const reduceBlock = css.slice(reduceIndex);
    const jsHasGuard = js.includes('prefers-reduced-motion: reduce');
    for (const entry of MOTION_CATALOG) {
      const covered = entry.selectors.some((selector) => reduceBlock.includes(selector));
      expect(covered || jsHasGuard, entry.id + ' 缺少 reduced-motion 兜底').toBe(true);
    }
    // 数字滚动与逐字入场在 JS 侧也必须显式判断 reduce，而不是只靠 CSS。
    expect(jsHasGuard).toBe(true);
    expect(js).toContain("matchMedia('(prefers-reduced-motion: reduce)')");
  });
});
