// C 批新增动效：目录条目 + 可运行实现。
//
// 约束：
// 1) 既有 showcase/src/motion-catalog.js 已被 docs/ai/contracts/effects.json 的源码指纹锁定，这里只追加、不修改。
// 2) scripts/build-ai-index.mjs 用普通 Node ESM 直接 import 本文件，而 showcase/node_modules/react 是空目录，
//    普通 Node 在 showcase/src 下解析 'react' 会失败。因此本文件顶层不做任何裸模块 import，
//    React / motion 只在下面的 loadLayoutTransitionRuntime() 里按需动态载入。
// 3) DOM 与浏览器 API 只在函数体内使用，模块顶层不触碰 document / window。
//
// 样式实现在 showcase/src/motion-extra.css；--wui-motion-* 是本批组件内局部变量，不写入 tokens/dist。

const themeFiles = ['tokens/dist/wineryui.css'];
const extraFiles = ['showcase/src/motion-extra.js', 'showcase/src/motion-extra.css'];
const full = (id) => ({ status: 'complete', id });

// 弹簧/回弹缓动预设：linear() 是阻尼弹簧的近似解，cubic-bezier 是不支持 linear() 时的回退。
// 两份取值与 showcase/src/motion-extra.css 的 --wui-motion-spring-easing 保持一致。
export const SPRING_EASING_PRESETS = {
  overshoot: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  'spring-linear': 'linear(0, 0.008, 0.032 2.2%, 0.141 6.9%, 0.281 9.7%, 0.723 16.7%, 0.938 20.8%, 1.017 24.8%, 1.077 28.4%, 1.121 31.6%, 1.149 34.4%, 1.159 37%, 1.163 39.6%, 1.161 42.3%, 1.154 45.6%, 1.129 49.3%, 1.051 55.6%, 1.017 59%, 1.001 64.2%, 0.995 69.4%, 0.997 76%, 1)',
};

export const MOTION_CATALOG = [
  {
    id: 'fx-scroll-reveal', kind: 'scroll', name: 'Scroll reveal', label: '滚动进入',
    desc: 'IntersectionObserver 只切换状态属性，位移与淡入由 CSS 过渡完成；不使用 JS 逐帧动画。',
    hint: '进入视口淡入上移；默认一次性揭示，离开视口不回退。',
    sourceFiles: [...extraFiles, ...themeFiles],
    selectors: ['.fx-reveal', '.fx-reveal[data-reveal-state="in"]'],
    trigger: ['元素进入视口（IntersectionObserver threshold 0.2）', 'prefers-reduced-motion: reduce 时直接可见', 'repeat: true 时离开视口回退到隐藏态'],
    tokens: ['--winery-motion-surface-duration', '--winery-motion-surface-easing', '--winery-layout-base-unit'],
    properties: ['transform', 'opacity'],
    contract: full('batch-c-scroll-reveal'),
  },
  {
    id: 'fx-number-ticker', kind: 'number', name: 'Number ticker', label: '数字滚动',
    desc: '元素初始文本就是终值，动画只替换中间帧；reduce 或不执行 JS 时终值始终可见。',
    hint: '从起始值滚到终值；reduce 时不滚动，直接显示终值。',
    sourceFiles: [...extraFiles, ...themeFiles],
    selectors: ['.fx-ticker', '.fx-ticker[data-ticker-state="counting"]'],
    trigger: ['调用 createNumberTicker(element)', 'prefers-reduced-motion: reduce 时跳过动画', 'destroy() 时回到终值'],
    tokens: ['--winery-motion-feedback-duration', '--winery-motion-feedback-easing', '--winery-text'],
    properties: ['textContent'],
    contract: full('batch-c-number-ticker'),
  },
  {
    id: 'fx-marquee', kind: 'marquee', name: 'Marquee', label: '循环 marquee',
    desc: '纯 CSS 无限滚动；轨道内放两份相同内容以便 translateX(-50%) 无缝循环，悬停或聚焦时暂停。',
    hint: '纯 CSS 循环滚动；hover / focus-within 暂停。',
    sourceFiles: [...extraFiles, ...themeFiles],
    selectors: ['.fx-marquee', '.fx-marquee__track', '.fx-marquee__group'],
    trigger: ['挂载后持续', ':hover 暂停', ':focus-within 暂停', 'prefers-reduced-motion: reduce 时停止滚动并允许横向滚动'],
    tokens: ['--winery-layout-base-unit', '--winery-border', '--winery-radius-control'],
    properties: ['transform', 'animation-play-state'],
    contract: full('batch-c-marquee'),
  },
  {
    id: 'fx-layout-transition', kind: 'layout', name: 'Layout transition', label: '共享元素 / 布局过渡',
    desc: 'React + motion 的 layoutId 共享元素切换；reduce 时退化为静态 DOM，不做布局动画。',
    hint: 'layoutId 共享元素过渡；reduce 时直接切换。',
    sourceFiles: [...extraFiles, 'package.json', ...themeFiles],
    selectors: ['.fx-layout', '.fx-layout__card', '.fx-layout__card--open'],
    trigger: ['点击切换按钮改变展开状态', 'prefers-reduced-motion: reduce 时不播放动画'],
    tokens: ['--winery-border', '--winery-accent', '--winery-radius-control', '--winery-layout-base-unit'],
    properties: ['transform', 'opacity'],
    contract: full('batch-c-layout-transition'),
  },
  {
    id: 'fx-spring-easing', kind: 'easing', name: 'Spring easing', label: '弹簧 / 回弹缓动',
    desc: '组件内局部变量 --wui-motion-spring-* 定义回弹曲线；支持 linear() 时用弹簧近似，否则用 cubic-bezier 回退。',
    hint: '局部 --wui-motion-spring-easing 预设；linear() 近似 + cubic-bezier 回退。',
    sourceFiles: [...extraFiles, ...themeFiles],
    selectors: ['.fx-spring'],
    trigger: [':hover', ':focus-visible', 'prefers-reduced-motion: reduce 时取消位移'],
    tokens: ['--winery-motion-feedback-duration', '--winery-motion-feedback-easing', '--winery-border', '--winery-accent'],
    properties: ['transform', 'transition-timing-function'],
    contract: full('batch-c-spring-easing'),
  },
  {
    id: 'fx-svg-draw', kind: 'svg', name: 'SVG path draw', label: 'SVG 路径描边',
    desc: 'stroke-dashoffset 描边动画；路径使用 pathLength=1 归一化长度，基础态即完整可见，描边结束后保持可见。',
    hint: 'stroke-dashoffset 描边；pathLength=1 归一化。',
    sourceFiles: [...extraFiles, ...themeFiles],
    selectors: ['.fx-draw', '.fx-draw path', '.fx-draw[data-draw-state="play"] path'],
    trigger: ['设置 data-draw-state="play"', 'prefers-reduced-motion: reduce 时直接显示完整路径'],
    tokens: ['--winery-accent', '--winery-motion-surface-duration', '--winery-motion-surface-easing'],
    properties: ['stroke-dashoffset', 'stroke-dasharray'],
    contract: full('batch-c-svg-draw'),
  },
  {
    id: 'fx-split-text', kind: 'text', name: 'Split text', label: '文字逐字入场',
    desc: '自行实现的逐字拆分：每个字包一层 span，用 --wui-motion-split-index 控制延迟；原文保留在 aria-label。',
    hint: '逐字入场，自行实现；原文保留给读屏。',
    sourceFiles: [...extraFiles, ...themeFiles],
    selectors: ['.fx-split', '.fx-split__char'],
    trigger: ['调用 splitText(element)', 'prefers-reduced-motion: reduce 时保持整段文本不拆分'],
    tokens: ['--winery-font-display', '--winery-text-heading-size', '--winery-motion-surface-duration', '--winery-motion-surface-easing'],
    properties: ['transform', 'opacity', 'animation-delay'],
    contract: full('batch-c-split-text'),
  },
];

export const MOTION_EXTRA_BY_ID = Object.fromEntries(MOTION_CATALOG.map((entry) => [entry.id, entry]));

// ---------------------------------------------------------------- 运行时工具

const prefersReducedMotion = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const toElementList = (input) => {
  if (!input) return [];
  if (Array.isArray(input)) return input.filter((item) => item && item.nodeType === 1);
  if (input.nodeType === 1) return [input];
  if (typeof input === 'string' && typeof document !== 'undefined') return Array.from(document.querySelectorAll(input));
  return [];
};

const requireDocument = () => {
  if (typeof document === 'undefined') throw new Error('WineryUI 动效示例需要 DOM 环境');
  return document;
};

// ---------------------------------------------------------------- 1. 滚动驱动进入

/**
 * IntersectionObserver + CSS 变量驱动的进入动画。
 * JS 只写状态属性与一次性 CSS 变量，实际位移/淡入由 CSS transition 完成。
 * @param {Element|Element[]|string} elements 目标元素、元素数组或选择器
 * @param {{threshold?:number, rootMargin?:string, distance?:string, repeat?:boolean}} options
 * @returns {{destroy:()=>void}} 控制器，destroy 会断开 observer 并清掉状态属性
 */
export function createScrollReveal(elements, options = {}) {
  // rootMargin 全用百分比：0% 与 0px 等价，同时避免在源码里写死像素单位。
  const { threshold = 0.2, rootMargin = '0% 0% -10% 0%', distance, repeat = false } = options;
  const list = toElementList(elements);
  const canObserve = typeof IntersectionObserver !== 'undefined' && !prefersReducedMotion();
  for (const element of list) {
    if (distance) element.style.setProperty('--wui-reveal-shift', distance);
    element.setAttribute('data-reveal-state', canObserve ? 'idle' : 'in');
  }
  if (!canObserve) {
    return {
      destroy() {
        for (const element of list) element.removeAttribute('data-reveal-state');
      },
    };
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const element = entry.target;
      if (entry.isIntersecting) element.setAttribute('data-reveal-state', 'in');
      else if (repeat) element.setAttribute('data-reveal-state', 'idle');
    }
  }, { threshold, rootMargin });
  for (const element of list) observer.observe(element);
  return {
    destroy() {
      observer.disconnect();
      for (const element of list) element.removeAttribute('data-reveal-state');
    },
  };
}

// ---------------------------------------------------------------- 2. 数字滚动

/**
 * 终值直接显示：调用前元素文本即终值，动画只替换中间帧；reduce 时不滚动。
 * @param {HTMLElement} element 元素初始文本必须是终值
 * @param {{duration?:number, start?:number, format?:(value:number)=>string}} options
 * @returns {{destroy:()=>void}} 控制器，destroy 会取消 rAF 并恢复终值
 */
export function createNumberTicker(element, options = {}) {
  const { duration = 1200, start = 0, format } = options;
  if (!element || element.nodeType !== 1) return { destroy() {} };
  const finalText = element.textContent.trim();
  const parsed = Number(finalText.replace(/[^0-9.-]/g, ''));
  const target = Number.isFinite(parsed) ? parsed : 0;
  const render = format || ((value) => String(Math.round(value)));
  // 没有 requestAnimationFrame 的环境（无 DOM 运行时、SSR、测试桩）不滚动，直接显示终值。
  if (typeof requestAnimationFrame !== 'function') {
    element.textContent = finalText;
    return { destroy() { element.textContent = finalText; } };
  }
  if (prefersReducedMotion()) {
    element.textContent = finalText;
    return { destroy() { element.textContent = finalText; } };
  }
  let frame = 0;
  let startedAt = null;
  const step = (time) => {
    if (startedAt === null) startedAt = time;
    const progress = Math.min(1, (time - startedAt) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = render(start + (target - start) * eased);
    element.setAttribute('data-ticker-state', 'counting');
    if (progress < 1) {
      frame = requestAnimationFrame(step);
    } else {
      element.textContent = finalText;
      element.removeAttribute('data-ticker-state');
    }
  };
  frame = requestAnimationFrame(step);
  return {
    destroy() {
      cancelAnimationFrame(frame);
      element.textContent = finalText;
      element.removeAttribute('data-ticker-state');
    },
  };
}

// ---------------------------------------------------------------- 3. 循环 marquee

/**
 * 纯 CSS marquee 的结构生成器：轨道内放两份相同内容，translateX(-50%) 即可无缝循环。
 * @param {string[]} items 文本片段
 * @param {{repeat?:number, label?:string}} options
 * @returns {HTMLElement}
 */
export function createMarquee(items = [], options = {}) {
  const { repeat = 2, label = '循环滚动内容' } = options;
  const doc = requireDocument();
  const root = doc.createElement('div');
  root.className = 'fx-marquee';
  root.setAttribute('tabindex', '0');
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', label);
  const track = doc.createElement('div');
  track.className = 'fx-marquee__track';
  const group = doc.createElement('div');
  group.className = 'fx-marquee__group';
  for (const item of items) {
    const span = doc.createElement('span');
    span.textContent = item;
    group.append(span);
  }
  track.append(group);
  for (let index = 1; index < repeat; index += 1) {
    const clone = group.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.append(clone);
  }
  root.append(track);
  return root;
}

// ---------------------------------------------------------------- 4. 共享元素 / 布局过渡（React + motion layoutId）

/**
 * 动态载入 React / react-dom / motion。
 * 普通 Node 解析 showcase/src 下的 'react' 会命中空的 showcase/node_modules/react 目录，
 * 因此这里只能在真正需要 React 运行时的地方按需 import（由打包器解析）。
 * @returns {Promise<{react:object, reactDom:object, motionPkg:object}>}
 */
export async function loadLayoutTransitionRuntime() {
  const [react, reactDom, motionPkg] = await Promise.all([
    import('react'),
    import('react-dom/client'),
    import('motion/react'),
  ]);
  return { react, reactDom, motionPkg };
}

/**
 * 返回使用 motion layoutId 的共享元素组件；reduce 时退化为静态 DOM。
 * @returns {Promise<Function>} React 组件
 */
export async function loadLayoutTransitionComponent() {
  const { react, motionPkg } = await loadLayoutTransitionRuntime();
  const { createElement, useState } = react;
  const { AnimatePresence, LayoutGroup, motion, useReducedMotion } = motionPkg;
  return function LayoutTransitionDemo({ label = '共享元素', expanded = false } = {}) {
    const reduced = useReducedMotion() === true;
    const [open, setOpen] = useState(expanded);
    const toggle = () => setOpen((value) => !value);
    const button = createElement(
      'button',
      { type: 'button', className: 'fx-layout__toggle', onClick: toggle, 'aria-expanded': open },
      open ? '收起' : '展开',
    );
    if (reduced) {
      return createElement(
        'div',
        { className: 'fx-layout' },
        button,
        createElement('div', { className: 'fx-layout__card' + (open ? ' fx-layout__card--open' : '') }, label),
      );
    }
    return createElement(
      LayoutGroup,
      null,
      createElement(
        'div',
        { className: 'fx-layout' },
        button,
        createElement(
          AnimatePresence,
          { mode: 'wait', initial: false },
          createElement(
            motion.div,
            {
              key: open ? 'expanded' : 'collapsed',
              layoutId: 'fx-layout-shared-card',
              className: 'fx-layout__card' + (open ? ' fx-layout__card--open' : ''),
              transition: { type: 'spring', stiffness: 260, damping: 30 },
            },
            label,
          ),
        ),
      ),
    );
  };
}

/**
 * 把共享元素示例挂载到指定容器（React 18+ createRoot）。
 * @param {HTMLElement} container
 * @param {{label?:string, expanded?:boolean}} options
 * @returns {Promise<{unmount:()=>void}>}
 */
export async function mountLayoutTransitionDemo(container, options = {}) {
  if (!container || container.nodeType !== 1) throw new Error('mountLayoutTransitionDemo 需要一个容器元素');
  const { react, reactDom } = await loadLayoutTransitionRuntime();
  const Component = await loadLayoutTransitionComponent();
  const root = reactDom.createRoot(container);
  root.render(react.createElement(Component, options));
  return { unmount: () => root.unmount() };
}

// ---------------------------------------------------------------- 5. 弹簧 / 回弹缓动

/**
 * 弹簧缓动示例结构：类名决定 CSS 变量与曲线，曲线取值见 SPRING_EASING_PRESETS。
 * @param {{label?:string}} options
 * @returns {HTMLElement}
 */
export function createSpringDemo(options = {}) {
  const { label = '回弹' } = options;
  const doc = requireDocument();
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'fx-spring';
  button.textContent = label;
  return button;
}

// ---------------------------------------------------------------- 6. SVG 路径描边

/**
 * 描边示例 SVG。path 使用 pathLength="1"，CSS 里 stroke-dasharray:1 / dashoffset:1 即可归一化。
 * @param {{path?:string, label?:string}} options
 * @returns {SVGElement}
 */
export function createSvgDrawDemo(options = {}) {
  const { path = 'M12 60 L12 20 L48 20 L48 60 Z', label = '描边路径' } = options;
  const doc = requireDocument();
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'fx-draw');
  svg.setAttribute('viewBox', '0 0 60 80');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);
  const shape = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
  shape.setAttribute('d', path);
  shape.setAttribute('pathLength', '1');
  svg.append(shape);
  return svg;
}

// ---------------------------------------------------------------- 7. 文字逐字入场

/**
 * 自行实现的逐字拆分（未使用任何第三方 split-text 实现）。
 * @param {HTMLElement} element
 * @param {{step?:number}} options step 为每个字符之间的延迟（毫秒）
 * @returns {{destroy:()=>void}} 控制器，destroy 还原原始文本
 */
export function splitText(element, options = {}) {
  const { step = 40 } = options;
  if (!element || element.nodeType !== 1) return { destroy() {} };
  const original = element.textContent;
  if (prefersReducedMotion()) return { destroy() { element.textContent = original; } };
  const doc = requireDocument();
  const fragment = doc.createDocumentFragment();
  let index = 0;
  for (const char of original) {
    if (char === ' ' || char === '\n') {
      fragment.append(doc.createTextNode(char));
      continue;
    }
    const span = doc.createElement('span');
    span.className = 'fx-split__char';
    span.setAttribute('aria-hidden', 'true');
    span.style.setProperty('--wui-motion-split-index', String(index));
    span.textContent = char;
    fragment.append(span);
    index += 1;
  }
  element.setAttribute('aria-label', original.trim());
  element.textContent = '';
  element.append(fragment);
  if (step !== 40) element.style.setProperty('--wui-motion-split-step', step + 'ms');
  return {
    destroy() {
      element.removeAttribute('aria-label');
      element.textContent = original;
    },
  };
}

/**
 * 逐字入场的示例结构：标题元素 + 拆分。
 * @param {{text?:string, step?:number}} options
 * @returns {HTMLElement}
 */
export function createSplitTextDemo(options = {}) {
  const { text = '逐字入场', step = 40 } = options;
  const doc = requireDocument();
  const heading = doc.createElement('h2');
  heading.className = 'fx-split';
  heading.textContent = text;
  splitText(heading, { step });
  return heading;
}
