// Single serializable metadata source for Motion.jsx and the AI index.
// Complete means a bounded source-grounded contract exists, NOT AI/GPU acceptance.
const themeFiles = ['tokens/dist/wineryui.css'];
const pageFiles = ['showcase/src/Motion.jsx', 'showcase/src/motion.css'];
const metadataOnly = { status: 'metadata-only', reason: '仅检索元数据；没有完整使用契约，不表示 AI 复现或视觉验收通过。' };
const full = (id) => ({ status: 'complete', id });
const tier = (name, label, desc) => ({
  id: `tier-${name}`, kind: 'tier', name, label, desc,
  sourceFiles: [...pageFiles, ...themeFiles],
  selectors: ['.motion-card__box'], trigger: ['首次挂载', '点击重放更换元素 key'],
  durationToken: `--winery-motion-${name}-duration`, easingToken: `--winery-motion-${name}-easing`,
  tokens: [`--winery-motion-${name}-duration`, `--winery-motion-${name}-easing`],
  properties: ['left'], contract: metadataOnly,
});
const micro = (id, label, hint, css, selectors, trigger, tokens, properties, contract = metadataOnly) => ({
  id, kind: 'micro', name: label, label, hint,
  sourceFiles: ['showcase/src/Motion.jsx', css, ...(tokens.length ? themeFiles : [])],
  selectors, trigger, tokens, properties, contract,
});
const glass = (variant, label, desc, properties, tokens = []) => ({
  id: `glass-${variant}`, kind: 'glass', name: label, label, desc,
  className: `wui-glass wui-glass--${variant}`,
  sourceFiles: [...pageFiles, ...themeFiles],
  selectors: ['.wui-glass', `.wui-glass--${variant}`, ...(['modal', 'nav'].includes(variant) ? [`.motion-glass-card .wui-glass--${variant}`] : [])],
  trigger: variant === 'button' ? ['挂载', ':hover'] : ['挂载'],
  tokens: ['--winery-radius-control', '--winery-layout-base-unit', ...tokens],
  properties: ['backdrop-filter', ...properties], contract: full('effects-css-glass'),
});

export const MOTION_CATALOG = [
  tier('feedback', '即时反馈', '即时反馈节奏；Button 反色本身无渐变，Switch 仅旋钮位移使用此档'),
  tier('navigation', '导航', '导航节奏示意；不是所有页面切换的自动配置'),
  tier('surface', '容器展开', '容器节奏令牌示意；具体组件是否使用须查看其实现'),
  tier('status', '状态提示', '状态提示节奏；Tooltip 透明度使用此档'),
  tier('underline', '下划线', '链接下划线与 Hairline Card 边线过渡'),
  tier('media', '媒体', 'Hairline Card 内部图片缩放的过渡节奏'),
  micro('micro-button-hover', 'Button hover', '即时反色 · transition: none（保持文字对比）', 'components/css/button.css',
    ['.wui-btn--solid:hover:not(:disabled)', '.wui-btn--outline:hover:not(:disabled)'], [':hover，非 disabled'],
    ['--winery-text', '--winery-accent-contrast'], ['background', 'color']),
  micro('micro-link-underline', 'Link underline', '下划线展开 · underline token（随主题）', 'components/css/link.css',
    ['.wui-link::after', '.wui-link:hover::after', '.wui-link:focus-visible::after'], [':hover', ':focus-visible'],
    ['--winery-motion-underline-duration', '--winery-motion-underline-easing'], ['transform'], full('effects-link-underline')),
  micro('micro-checkbox', 'Checkbox', '勾选背景 · feedback token（随主题）', 'components/css/checkbox.css',
    ['.wui-checkbox__input:checked + .wui-checkbox__box'], ['原生 checkbox checked 改变'],
    ['--winery-motion-feedback-duration', '--winery-motion-feedback-easing'], ['background-color']),
  micro('micro-switch', 'Switch', '轨道/旋钮即时换色；位移用 feedback token（随主题）', 'components/css/switch.css',
    ['.wui-switch__knob', '.wui-switch__input:checked + .wui-switch__track .wui-switch__knob'], ['原生 checkbox checked 改变'],
    ['--winery-motion-feedback-duration', '--winery-motion-feedback-easing'], ['transform']),
  micro('micro-card-hover', 'Card hover', '边线用 underline token；有图片时缩放用 media token', 'components/css/hairline-card.css',
    ['.wui-hairline-card:hover', '.wui-hairline-card:hover .wui-hairline-card__media img'], [':hover'],
    ['--winery-motion-underline-duration', '--winery-motion-underline-easing', '--winery-motion-media-duration', '--winery-motion-media-easing'],
    ['border-top-color', 'transform'], full('effects-css-card-hover')),
  micro('micro-tooltip', 'Tooltip', '透明度浮现 · status token（随主题）', 'components/css/tooltip.css',
    ['.wui-tooltip:hover .wui-tooltip__content', '.wui-tooltip:focus-within .wui-tooltip__content'], [':hover', ':focus-within'],
    ['--winery-motion-status-duration', '--winery-motion-status-easing'], ['opacity']),
  micro('micro-spinner', 'Loading spinner', '持续旋转 · 固定 1s linear infinite', 'showcase/src/motion.css',
    ['.wui-spinner'], ['挂载后持续'], ['--winery-border', '--winery-accent'], ['transform']),
  micro('micro-pulse', 'Pulse', '持续脉冲 · 固定 2s ease-in-out infinite', 'showcase/src/motion.css',
    ['.wui-pulse'], ['挂载后持续'], ['--winery-accent'], ['transform', 'opacity']),
  micro('micro-shake', 'Shake', '按住时抖动 · 固定 400ms ease-in-out', 'showcase/src/motion.css',
    ['.wui-shake-target:active'], [':active'], [], ['transform']),
  micro('micro-bounce', 'Bounce', '按住时弹跳 · 固定 600ms ease-out', 'showcase/src/motion.css',
    ['.wui-bounce-target:active'], [':active'], [], ['transform']),
  micro('micro-fade', 'Fade in', '按住变透明、松开恢复 · 固定 300ms ease-out', 'showcase/src/motion.css',
    ['.wui-fade-btn:active'], [':active', '松开恢复'], [], ['opacity']),
  micro('micro-slide', 'Slide up', '按住上移 8px · 固定 280ms emphasized', 'showcase/src/motion.css',
    ['.wui-slide-btn:active'], [':active', '松开恢复'], [], ['transform']),
  glass('card', 'Glass Card', 'CSS 毛玻璃卡片 · 固定 blur(12px) 与阴影', ['box-shadow']),
  glass('button', 'Glass Button', 'CSS 玻璃外观 · 悬停上移；本预览不是业务按钮', ['background', 'transform'],
    ['--winery-motion-feedback-duration', '--winery-motion-feedback-easing']),
  glass('modal', 'Glass Modal', 'CSS 全屏外观 · 画廊内联展示；没有模态交互', []),
  glass('nav', 'Glass Nav', 'CSS sticky 顶部外观 · 画廊内联展示', []),
  {
    id: 'glass-webgl2', kind: 'webgl', name: 'GlassWebGL2', label: 'WebGL2 主题合成玻璃',
    desc: '主题合成纹理经 shader 扭曲；不是任意 DOM 采样；GPU 现场未验。',
    sourceFiles: ['showcase/src/GlassWebGL2.jsx', ...pageFiles, ...themeFiles],
    selectors: ['.glass-webgl2-container', '.glass-webgl2-canvas', '.glass-fallback', '.glass-content'],
    trigger: ['挂载且可见、非 reduced-motion', 'contextlost/restored', '动态 props / 主题 / 尺寸'],
    tokens: ['--winery-bg', '--winery-text', '--winery-border'], properties: ['WebGL uniforms', 'synthetic texture'],
    contract: full('effects-react-glass-webgl2'),
  },
  {
    id: 'home-motion', kind: 'home', name: 'Home motion', label: '首页入场 / 卡片悬停 / 回顶',
    desc: '首页 motion/react：入场 4px、悬停 -2px、回顶；非 CSS 六档 token 驱动。',
    sourceFiles: ['showcase/src/App.jsx', 'showcase/src/home-motion.js', 'showcase/src/showcase.css', 'package.json'],
    selectors: ['.home-intro', '.showcase__bento-item', '.showcase__back-to-top'],
    trigger: ['首次挂载', '卡片 pointer hover', 'scrollY > 300 后点击回顶', '实时 reduced-motion 变化'],
    tokens: ['--winery-motion-surface-duration', '--winery-motion-surface-easing', '--winery-motion-feedback-duration', '--winery-motion-feedback-easing'],
    properties: ['transform', 'scroll behavior', 'border-color', 'opacity'], contract: full('effects-home-motion'),
  },
];

// Derived views preserve object identity: do not add a second page/AI inventory.
export const MOTION_BY_ID = Object.fromEntries(MOTION_CATALOG.map((entry) => [entry.id, entry]));
export const MOTION_TIERS = MOTION_CATALOG.filter((entry) => entry.kind === 'tier');
export const MICRO_DEMOS = MOTION_CATALOG.filter((entry) => entry.kind === 'micro');
export const GLASS_DEMOS = MOTION_CATALOG.filter((entry) => entry.kind === 'glass');
export const EASING_CURVES = [
  { name: 'standard', value: 'cubic-bezier(0.2, 0, 0, 1)', path: 'M 0,100 C 20,100 0,0 100,0', desc: '内置 standard 曲线示意；out 实际是 CSS ease-out，不与此曲线混同' },
  { name: 'emphasized', value: 'cubic-bezier(0.16, 1, 0.3, 1)', path: 'M 0,100 C 16,0 30,0 100,0', desc: '内置 emphasized 曲线示意；覆盖 token 不会重绘本示意图' },
];
