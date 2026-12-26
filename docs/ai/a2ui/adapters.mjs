// A2UI Basic Catalog v1 → WineryUI 适配层（框架中立，React 与 Vue 共用）。
// 协议来源：a2ui-project/a2ui（Apache-2.0）catalogs/basic/v1/catalog.json 与
// specification/v1_0/json/common_types.json，读取日期 2026-12-12。
// 产物是「渲染计划」而不是元素，形状固定为：
//   { source, id, component, props, children, items, text, slots, template, validation, weight, unsupported, reason, warnings }
// 渲染器按 component 名称挑 React 或 Vue 实现，再把 children / slots / template 里的组件 id 递归渲染。
// 本文件不改任何 WineryUI 组件，也不引入官方代码；组件 id 一律原样透传，由渲染器解析。

import { FUNCTIONS, callFunction, coerceCheckResult, resolvePointer } from './functions.mjs';

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// A2UI 允许相对路径（列表模板里的 { '@path': 'url' }），统一补成 JSON Pointer。
const normalizePointer = (pointer) => {
  if (typeof pointer !== 'string' || pointer === '') return '/';
  return pointer.startsWith('/') ? pointer : '/' + pointer;
};

const pad = (value) => String(value).padStart(2, '0');

// 解析 ISO 日期或纯时间；非法输入返回 null。
function toDate(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value !== 'string' || value === '') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toClock(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) {
    const date = toDate(value);
    return date ? pad(date.getHours()) + ':' + pad(date.getMinutes()) : null;
  }
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] === undefined ? 0 : Number(match[3]);
  if (hour > 23 || minute > 59 || second > 59) return null;
  return pad(hour) + ':' + pad(minute) + (match[3] === undefined ? '' : ':' + pad(second));
}

const minutesOfDay = (clock) => {
  const parts = String(clock ?? '').split(':');
  if (parts.length < 2) return null;
  const hour = Number(parts[0]);
  const minute = Number(parts[1]);
  return Number.isFinite(hour) && Number.isFinite(minute) ? hour * 60 + minute : null;
};

// ---------- 解析器：DynamicString / DataBinding / FunctionCall / CheckRule ----------

export function createResolver(options = {}) {
  const { dataModel = {}, scope = null, index = 0, locale, functions = {}, onEvent, write } = options;
  const lookup = scope ?? dataModel;
  const table = { ...FUNCTIONS, ...functions };

  const resolve = (node) => {
    if (Array.isArray(node)) return node.map(resolve);
    if (!isPlainObject(node)) return node;
    if ('@path' in node) return resolvePointer(lookup, normalizePointer(node['@path']));
    if ('@call' in node) {
      const name = node['@call'];
      const args = {};
      for (const [key, value] of Object.entries(node.args ?? {})) args[key] = resolve(value);
      if (name === '@index') return index + Number(args.offset ?? 0);
      return callFunction(name, args, { dataModel, scope: lookup, locale, functions: table });
    }
    const out = {};
    for (const [key, value] of Object.entries(node)) out[key] = resolve(value);
    return out;
  };

  // DynamicBoolean 允许函数返回 ValidationResult，按 valid 折算。
  const toBoolean = (value) => (isPlainObject(value) && 'valid' in value ? Boolean(value.valid) : Boolean(value));

  // CheckRule 顺序求值，返回第一条未通过的规则；全部通过返回 { valid: true }。
  const check = (rules) => {
    for (const rule of rules ?? []) {
      const result = coerceCheckResult(resolve(rule.condition), rule.message);
      if (!result.valid) return result;
    }
    return { valid: true };
  };

  const pathOf = (node) => (isPlainObject(node) && typeof node['@path'] === 'string' ? node['@path'] : null);

  // 绑定写回：只有 DataBinding 形态的字段才写数据模型，字面量字段只读。
  const commit = (node, toValue) => {
    const path = pathOf(node);
    if (!path || typeof write !== 'function') return undefined;
    return (raw) => { write(path, toValue(raw)); };
  };

  // childNode(id) 由渲染器提供：Row / Column 靠它把子组件的 weight 解析成 weights。
  const childNode = typeof options.childNode === 'function' ? options.childNode : undefined;
  return { dataModel, scope: lookup, index, locale, resolve, toBoolean, check, pathOf, commit, onEvent, write, childNode };
}

// ---------- 通用工具 ----------

const unsupported = (source, reason) => ({
  source,
  component: null,
  props: {},
  children: [],
  unsupported: true,
  reason,
  warnings: [reason],
});

const base = (node, component, props, extra = {}) => ({
  source: node.component,
  id: node.id,
  component,
  props,
  children: [],
  warnings: [],
  // weight 原样带到计划里，父级 Row / Column 的 weights 就是从子计划或 ctx.childNode 收集的。
  ...(node.weight !== undefined ? { weight: node.weight } : {}),
  ...extra,
});

// A2UI 的 justify / align 用 camelCase，WineryUI Row / Column 用 CSS 习惯的 kebab-case；取值集合一一对应。
const JUSTIFY_MAP = {
  start: 'start',
  center: 'center',
  end: 'end',
  spaceBetween: 'space-between',
  spaceAround: 'space-around',
  spaceEvenly: 'space-evenly',
  stretch: 'stretch',
};
const ALIGN_MAP = { start: 'start', center: 'center', end: 'end', stretch: 'stretch' };

// weight 是 flex 权重，官方目录规定只有 Row / Column 的直接子组件才能设置。
// 子组件在计划里只有 id，所以要靠渲染器提供 ctx.childNode(id) 才能解析；没有它就如实警告。
function noteWeight(node, warnings, ctx) {
  if (node.weight === undefined) return;
  if (typeof ctx?.childNode === 'function') return;
  warnings.push('weight（flex 权重）需要父级 Row / Column 消费：渲染器未提供 ctx.childNode，权重不会生效');
}

function noteAccessibility(node, props, ctx, warnings) {
  const a11y = node['@accessibility'];
  if (!a11y) return;
  if (a11y.label !== undefined) props['aria-label'] = ctx.resolve(a11y.label);
  if (a11y.description !== undefined) props['aria-description'] = ctx.resolve(a11y.description);
  if (a11y.live !== undefined) props['aria-live'] = a11y.live;
  if (a11y.hidden !== undefined && ctx.toBoolean(ctx.resolve(a11y.hidden))) {
    props['aria-hidden'] = true;
    warnings.push('@accessibility.hidden 只对辅助技术隐藏；需要视觉隐藏请由宿主处理');
  }
}

// Action：agent 侧事件或渲染侧函数调用，统一成一个可调用处理器。
export function resolveAction(action, ctx) {
  if (!action) return null;
  if (action.event) {
    const payload = { name: action.event.name };
    if (action.event.userMessage !== undefined) payload.userMessage = ctx.resolve(action.event.userMessage);
    if (action.event.context !== undefined) payload.context = ctx.resolve(action.event.context);
    return () => ctx.onEvent?.(payload);
  }
  if (action.functionCall) return () => { ctx.resolve(action.functionCall); };
  return null;
}

// ---------- 图标 ----------

// A2UI 的 name 是 59 枚枚举；WineryUI 只有 16 枚细线图标，这里只映射语义等价的部分。
export const ICON_MAP = {
  accountCircle: 'user',
  add: 'plus',
  arrowBack: 'arrow-left',
  arrowForward: 'arrow-right',
  calendarToday: 'calendar',
  check: 'check',
  close: 'close',
  error: 'warning',
  event: 'calendar',
  help: 'info',
  info: 'info',
  menu: 'menu',
  person: 'user',
  search: 'search',
  warning: 'warning',
};

// 语义不完全等价、只是最接近的映射。
export const ICON_APPROXIMATE = new Set(['error', 'event', 'help']);

// ---------- 18 个组件的适配 ----------

export function toText(node, ctx) {
  const warnings = [];
  const variant = node.variant ?? 'body';
  if (variant === 'caption') warnings.push('Text.variant=caption 无对应字号，降级为正文（Typography 没有 caption 变体）');
  noteWeight(node, warnings, ctx);
  const props = {};
  noteAccessibility(node, props, ctx, warnings);
  return base(node, 'TypographyText', props, { text: ctx.resolve(node.text), warnings });
}

const FIT_MAP = { contain: 'contain', cover: 'cover', fill: 'fill', none: 'none', scaleDown: 'scale-down' };

export function toImage(node, ctx) {
  const warnings = [];
  const fit = FIT_MAP[node.fit ?? 'fill'] ?? 'fill';
  if (node.variant) warnings.push('Image.variant（icon / avatar / smallFeature / ... / header）无对应，尺寸由宿主容器决定');
  noteWeight(node, warnings, ctx);
  const props = { src: ctx.resolve(node.url), alt: ctx.resolve(node.description) ?? '', fit };
  noteAccessibility(node, props, ctx, warnings);
  return base(node, 'Image', props, { warnings });
}

export function toIcon(node, ctx) {
  const warnings = [];
  const name = node.name;
  if (isPlainObject(name) && 'svgPath' in name) {
    return unsupported('Icon', 'Icon.name 的 svgPath 形式不支持：WineryUI Icon 只接受内置图标名');
  }
  const resolved = typeof name === 'string' ? name : ctx.resolve(name);
  const target = ICON_MAP[resolved];
  if (!target) {
    warnings.push('A2UI 图标名 ' + String(resolved) + ' 不在 WineryUI 的 16 枚图标内，渲染为空');
  } else if (ICON_APPROXIMATE.has(resolved)) {
    warnings.push('A2UI 图标名 ' + resolved + ' 映射到 ' + target + '，语义只是接近');
  }
  noteWeight(node, warnings, ctx);
  const props = { name: target ?? resolved };
  noteAccessibility(node, props, ctx, warnings);
  return base(node, 'Icon', props, { warnings });
}

export function toVideo(node) {
  return unsupported('Video', 'WineryUI 没有视频组件');
}

export function toAudioPlayer(node) {
  return unsupported('AudioPlayer', 'WineryUI 没有音频播放组件');
}

// Row / Column 共用一份实现：WineryUI 的 Row / Column 消费 justify / align / gap / wrap / weights。
// children 是 id 数组时逐个收集子组件 weight；是数据模板时按 List 的做法给出 dataSource + template。
function toFlexContainer(node, ctx, component) {
  const warnings = [];
  const props = {};
  const justifyRaw = node.justify ?? 'start';
  const alignRaw = node.align ?? 'stretch';
  const justify = JUSTIFY_MAP[justifyRaw];
  const align = ALIGN_MAP[alignRaw];
  if (!justify) warnings.push(component + '.justify=' + String(justifyRaw) + ' 无对应，回退为 start');
  if (!align) warnings.push(component + '.align=' + String(alignRaw) + ' 无对应，回退为 stretch');
  props.justify = justify ?? 'start';
  props.align = align ?? 'stretch';

  const children = node.children;
  const resolveChild = typeof ctx?.childNode === 'function' ? ctx.childNode : null;
  noteAccessibility(node, props, ctx, warnings);
  noteWeight(node, warnings, ctx);

  if (Array.isArray(children)) {
    const childIds = [...children];
    if (resolveChild) {
      const weights = childIds.map((id) => {
        const child = resolveChild(id);
        if (!child || child.weight === undefined) return 0;
        const value = Number(ctx.resolve(child.weight));
        return Number.isFinite(value) ? value : 0;
      });
      // 全是 0 时不传 weights：Row / Column 未给 weights 时不包 wui-*-__item 层。
      if (weights.some((value) => value > 0)) props.weights = weights;
    } else {
      warnings.push(component + ' 无法解析子组件 weight：渲染器需提供 ctx.childNode(id)，否则子组件的 weight 不生效');
    }
    return base(node, component, props, { children: childIds, warnings });
  }

  if (isPlainObject(children) && children.componentId && children.path) {
    const data = ctx.resolve({ '@path': children.path });
    const dataSource = Array.isArray(data) ? data : [];
    if (!Array.isArray(data)) warnings.push(component + ' 模板路径 ' + children.path + ' 不是数组，按空列表渲染');
    warnings.push(component + '.children 是数据模板：Row / Column 只接收子节点，渲染器要按 template 逐项展开');
    return base(node, component, { ...props, dataSource, rowKey: (item, position) => position }, {
      template: { componentId: children.componentId, path: children.path },
      warnings,
    });
  }

  warnings.push(component + '.children 缺失或形状不合法，按空容器渲染');
  return base(node, component, props, { children: [], warnings });
}

export function toRow(node, ctx) {
  return toFlexContainer(node, ctx, 'Row');
}

export function toColumn(node, ctx) {
  return toFlexContainer(node, ctx, 'Column');
}

export function toList(node, ctx) {
  const warnings = [];
  const props = {};
  const children = node.children;
  if (node.direction === 'horizontal') warnings.push('List.direction=horizontal 无对应：WineryUI List 只有纵向流式布局');
  if (node.align) warnings.push('List.align 无对应');
  noteWeight(node, warnings, ctx);
  noteAccessibility(node, props, ctx, warnings);
  if (Array.isArray(children)) return base(node, 'List', props, { children: [...children], warnings });
  if (isPlainObject(children) && children.componentId && children.path) {
    const data = ctx.resolve({ '@path': children.path });
    const dataSource = Array.isArray(data) ? data : [];
    if (!Array.isArray(data)) warnings.push('List 模板路径 ' + children.path + ' 不是数组，按空列表渲染');
    return base(node, 'List', { ...props, dataSource, rowKey: (item, position) => position }, {
      template: { componentId: children.componentId, path: children.path },
      warnings,
    });
  }
  warnings.push('List.children 缺失或形状不合法，按空列表渲染');
  return base(node, 'List', { ...props, dataSource: [] }, { warnings });
}

export function toCard(node, ctx) {
  const warnings = [];
  const props = {};
  noteWeight(node, warnings, ctx);
  noteAccessibility(node, props, ctx, warnings);
  return base(node, 'Card', props, { children: [node.child], warnings });
}

export function toTabs(node, ctx) {
  const warnings = [];
  const props = {};
  const tabs = (node.tabs ?? []).map((tab, position) => ({
    value: tab.child ?? String(position),
    label: ctx.resolve(tab.title),
    child: tab.child,
  }));
  if (tabs.length === 0) warnings.push('Tabs.tabs 为空：catalog 要求至少 1 项');
  noteWeight(node, warnings, ctx);
  noteAccessibility(node, props, ctx, warnings);
  return base(node, 'Tabs', { ...props, tabs }, { warnings });
}

// WineryUI Tabs 的 panel 要的是已渲染节点；渲染器用这个函数把 child id 换成真实内容。
export function hydrateTabs(plan, renderChild) {
  return {
    ...plan,
    props: {
      ...plan.props,
      tabs: plan.props.tabs.map((tab) => ({ value: tab.value, label: tab.label, panel: renderChild(tab.child) })),
    },
  };
}

// Modal 在 A2UI 里是 trigger + content，WineryUI 是受控 open；开关状态由这个中立容器持有。
export function createModalState(initial = false) {
  let open = initial;
  const listeners = new Set();
  const notify = () => listeners.forEach((listener) => listener());
  return {
    get: () => open,
    set(next) {
      const value = Boolean(next);
      if (value === open) return;
      open = value;
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function toModal(node, ctx) {
  const warnings = [];
  const props = {};
  noteWeight(node, warnings, ctx);
  noteAccessibility(node, props, ctx, warnings);
  if (!node.trigger || !node.content) warnings.push('Modal 需要 trigger 与 content 两个子组件 id');
  return base(node, 'Modal', props, {
    slots: { trigger: node.trigger, content: node.content },
    stateful: true,
    warnings,
  });
}

export function toDivider(node, ctx) {
  const warnings = [];
  const props = {};
  if (node.axis === 'vertical') warnings.push('Divider.axis=vertical 无对应：WineryUI Divider 只有水平发丝线');
  noteWeight(node, warnings, ctx);
  noteAccessibility(node, props, ctx, warnings);
  return base(node, 'Divider', props, { warnings });
}

const BUTTON_VARIANT = { default: 'outline', primary: 'solid', borderless: 'outline' };

export function toButton(node, ctx) {
  const warnings = [];
  const variant = node.variant ?? 'default';
  if (variant === 'borderless') warnings.push('Button.variant=borderless 无对应，降级为 outline');
  noteWeight(node, warnings, ctx);
  const props = { variant: BUTTON_VARIANT[variant] ?? 'outline', type: 'button' };
  const handler = resolveAction(node.action, ctx);
  if (handler) props.onClick = handler;
  else warnings.push('Button.action 缺失或形状不合法，点击无效果');
  const validation = ctx.check(node['@checks']);
  if (!validation.valid) props['data-a2ui-invalid'] = 'true';
  noteAccessibility(node, props, ctx, warnings);
  return base(node, 'Button', props, { children: [node.child], validation, warnings });
}

const TEXT_VARIANT = {
  shortText: { component: 'TextField', type: 'text' },
  number: { component: 'TextField', type: 'number' },
  obscured: { component: 'TextField', type: 'password' },
  longText: { component: 'Textarea' },
};

export function toTextField(node, ctx) {
  const warnings = [];
  const target = TEXT_VARIANT[node.variant ?? 'shortText'] ?? TEXT_VARIANT.shortText;
  const props = { label: ctx.resolve(node.label) };
  if (target.type) props.type = target.type;
  const placeholder = ctx.resolve(node.placeholder);
  if (placeholder !== undefined) props.placeholder = placeholder;
  const value = ctx.resolve(node.value);
  const write = ctx.commit(node.value, (raw) => raw);
  if (write) {
    props.value = value ?? '';
    props.onChange = (event) => write(event.target.value);
  } else {
    props.defaultValue = value ?? '';
  }
  const validation = ctx.check(node['@checks']);
  if (!validation.valid) props.error = validation.message;
  // TextField 把 aria-required 绑在 required 上，外部传 aria-required 会被覆盖，所以只能传 required。
  const rules = node['@checks'] ?? [];
  if (rules.some((rule) => rule.condition?.['@call'] === 'required')) props.required = true;
  noteWeight(node, warnings, ctx);
  noteAccessibility(node, props, ctx, warnings);
  return base(node, target.component, props, { validation, warnings });
}

export function toCheckBox(node, ctx) {
  const warnings = [];
  const props = { label: ctx.resolve(node.label), checked: ctx.toBoolean(ctx.resolve(node.value)) };
  const write = ctx.commit(node.value, (raw) => raw);
  if (write) props.onChange = (event) => write(event.target.checked);
  const validation = ctx.check(node['@checks']);
  if (!validation.valid) props['data-a2ui-invalid'] = 'true';
  noteWeight(node, warnings, ctx);
  noteAccessibility(node, props, ctx, warnings);
  return base(node, 'Checkbox', props, { validation, warnings });
}

export function toChoicePicker(node, ctx) {
  const warnings = [];
  const options = (node.options ?? []).map((option) => ({ value: option.value, label: ctx.resolve(option.label) }));
  const selectedRaw = ctx.resolve(node.value);
  const selected = Array.isArray(selectedRaw) ? selectedRaw.map(String) : selectedRaw === undefined || selectedRaw === null ? [] : [String(selectedRaw)];
  const multiple = node.variant === 'multipleSelection';
  const style = node.displayStyle ?? 'checkbox';
  const label = ctx.resolve(node.label);
  const write = ctx.commit(node.value, (next) => next);
  const commit = (next) => write?.(next);
  const validation = ctx.check(node['@checks']);
  const invalid = validation.valid ? {} : { 'data-a2ui-invalid': 'true' };
  noteWeight(node, warnings, ctx);

  if (node.filterable) {
    if (multiple) {
      warnings.push('ChoicePicker.filterable + multipleSelection 无对应：AutoComplete 只支持单选，降级为 Checkbox 组');
    } else {
      return base(node, 'AutoComplete', {
        options,
        defaultValue: selected[0] ?? '',
        onSelect: (value) => commit([value]),
        placeholder: label,
        'aria-label': label,
        ...invalid,
      }, { validation, warnings });
    }
  }

  if (!multiple && style === 'chips') {
    return base(node, 'Segmented', {
      options,
      value: selected[0],
      onChange: (value) => commit([value]),
      'aria-label': label,
      ...invalid,
    }, { validation, warnings });
  }

  if (!multiple) {
    const name = 'a2ui-' + (node.id ?? 'choice');
    return base(node, 'RadioGroup', { name, 'aria-label': label, ...invalid }, {
      items: options.map((option) => ({
        component: 'Radio',
        props: {
          name,
          value: option.value,
          label: option.label,
          checked: selected[0] === String(option.value),
          onChange: () => commit([option.value]),
        },
      })),
      validation,
      warnings,
    });
  }

  if (style === 'chips') warnings.push('ChoicePicker.displayStyle=chips + multipleSelection 无对应，降级为 Checkbox 组');
  return base(node, 'Group', { role: 'group', 'aria-label': label, ...invalid }, {
    items: options.map((option) => ({
      component: 'Checkbox',
      props: {
        label: option.label,
        checked: selected.includes(String(option.value)),
        onChange: (event) => {
          const next = event.target.checked
            ? [...selected, String(option.value)]
            : selected.filter((item) => item !== String(option.value));
          commit(next);
        },
      },
    })),
    validation,
    warnings,
  });
}

export function toSlider(node, ctx) {
  const warnings = [];
  const min = Number(ctx.resolve(node.min) ?? 0);
  const max = Number(ctx.resolve(node.max));
  const value = Number(ctx.resolve(node.value));
  if (!Number.isFinite(max)) warnings.push('Slider.max 不是有限数字，catalog 要求必填');
  // A2UI 的 steps 是「把区间切成几份」，WineryUI 的 step 是「每次走多少」。
  const divisions = node.steps === undefined ? undefined : Number(ctx.resolve(node.steps));
  const step = divisions && divisions > 0 && Number.isFinite(max - min) ? (max - min) / divisions : 1;
  const props = { min, max, step, value, 'aria-label': ctx.resolve(node.label) ?? '滑块' };
  const write = ctx.commit(node.value, (next) => next);
  if (write) props.onChange = write;
  const validation = ctx.check(node['@checks']);
  if (!validation.valid) props['data-a2ui-invalid'] = 'true';
  noteWeight(node, warnings, ctx);
  noteAccessibility(node, props, ctx, warnings);
  return base(node, 'Slider', props, { validation, warnings });
}

export function toDateTimeInput(node, ctx) {
  const warnings = [];
  const enableDate = Boolean(node.enableDate);
  const enableTime = Boolean(node.enableTime);
  const raw = ctx.resolve(node.value);
  const label = ctx.resolve(node.label);
  const minRaw = ctx.resolve(node.min);
  const maxRaw = ctx.resolve(node.max);
  const write = ctx.commit(node.value, (next) => next);
  const validation = ctx.check(node['@checks']);
  const invalid = validation.valid ? {} : { 'data-a2ui-invalid': 'true' };
  noteWeight(node, warnings, ctx);

  if (!enableDate && !enableTime) warnings.push('DateTimeInput 的 enableDate 与 enableTime 都是 false，按纯日期渲染');

  const minDate = toDate(minRaw);
  const maxDate = toDate(maxRaw);
  const disabledDate = minDate || maxDate
    ? (date) => {
        const day = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
        if (minDate) {
          const floor = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate()).getTime();
          if (day < floor) return true;
        }
        if (maxDate) {
          const ceiling = new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate()).getTime();
          if (day > ceiling) return true;
        }
        return false;
      }
    : undefined;

  const minClock = minutesOfDay(toClock(minRaw));
  const maxClock = minutesOfDay(toClock(maxRaw));
  const disabledTime = minClock !== null || maxClock !== null
    ? (hour, minute) => {
        const total = hour * 60 + minute;
        if (minClock !== null && total < minClock) return true;
        if (maxClock !== null && total > maxClock) return true;
        return false;
      }
    : undefined;

  const datePlan = () => base(node, 'DatePicker', {
    value: toDate(raw),
    placeholder: label ?? '选择日期',
    disabledDate,
    onChange: (date) => write?.(date ? toIsoDate(date) : ''),
    ...invalid,
  }, { validation, warnings: [] });

  const timePlan = () => base(node, 'TimePicker', {
    value: toClock(raw),
    placeholder: label ?? '选择时间',
    disabledTime,
    onChange: (clock) => write?.(clock ?? ''),
    ...invalid,
  }, { validation, warnings: [] });

  if (enableDate && !enableTime) return { ...datePlan(), warnings };
  if (!enableDate && enableTime) return { ...timePlan(), warnings };

  // 日期与时间都要选：WineryUI 没有日期时间一体组件，拆成两个控件写回同一个 ISO 字段。
  warnings.push('DateTimeInput 同时启用日期与时间：拆成 DatePicker + TimePicker，两个控件写回同一个 ISO 字段');
  // 两个控件各记各的当前值，写回时合起来；先改时间再改日期也要得到正确结果。
  let datePart = toDate(raw);
  let timePart = toClock(raw);
  const first = datePlan();
  first.props.onChange = (date) => {
    datePart = date;
    write?.(composeIso(date, timePart));
  };
  const second = timePlan();
  second.props.onChange = (clock) => {
    timePart = clock;
    write?.(composeIso(datePart, clock));
  };
  return base(node, 'Group', { role: 'group', 'aria-label': label }, {
    items: [first, second],
    validation,
    warnings,
  });
}

function toIsoDate(date) {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

function composeIso(date, clock) {
  if (!date) return clock ?? '';
  const base = toIsoDate(date);
  return clock ? base + 'T' + clock : base;
}

export const ADAPTERS = {
  Text: toText,
  Image: toImage,
  Icon: toIcon,
  Video: toVideo,
  AudioPlayer: toAudioPlayer,
  Row: toRow,
  Column: toColumn,
  List: toList,
  Card: toCard,
  Tabs: toTabs,
  Modal: toModal,
  Divider: toDivider,
  Button: toButton,
  TextField: toTextField,
  CheckBox: toCheckBox,
  ChoicePicker: toChoicePicker,
  Slider: toSlider,
  DateTimeInput: toDateTimeInput,
};

// 目录里 18 个组件中，这 2 个在 WineryUI 没有对应实现，适配层直接返回 unsupported 计划。
export const UNSUPPORTED_COMPONENTS = ['Video', 'AudioPlayer'];

export const SUPPORTED_COMPONENTS = Object.keys(ADAPTERS).filter(
  (name) => !UNSUPPORTED_COMPONENTS.includes(name)
);

export function planComponent(node, ctx) {
  const adapter = ADAPTERS[node?.component];
  if (!adapter) return unsupported(String(node?.component), '未知的 A2UI 组件：' + String(node?.component));
  return adapter(node, ctx);
}

export default { createResolver, planComponent, ADAPTERS, ICON_MAP, resolveAction, createModalState, hydrateTabs };
