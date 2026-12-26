import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as F from "../docs/ai/a2ui/functions.mjs";
import * as A from "../docs/ai/a2ui/adapters.mjs";

const catalog = JSON.parse(readFileSync(join(process.cwd(), "docs/ai/a2ui/catalog.json"), "utf8"));

const BS = String.fromCharCode(92);

// 不带时区后缀，日期格式化结果不随运行机器的时区变化。
const model = {
  form: { rep: "Lin", value: 1500, tags: ["a"], when: "2024-03-07T14:05:09" },
  breeds: [{ url: "x.jpg" }],
};

// jsdom 的 window.open 只会打印 "Not implemented"，测试里换成空实现保持输出干净。
const withStubbedOpen = (run) => {
  const view = globalThis.window;
  if (!view) return run();
  const original = view.open;
  view.open = () => null;
  try {
    return run();
  } finally {
    view.open = original;
  }
};

const makeCtx = (extra = {}) => {
  const events = [];
  const writes = [];
  const ctx = A.createResolver({
    dataModel: model,
    locale: "en-US",
    onEvent: (payload) => events.push(payload),
    write: (path, value) => writes.push([path, value]),
    ...extra,
  });
  return { ctx, events, writes };
};

describe("A2UI 函数", () => {
  it("required 只把 null / undefined / 空串 / 空数组判为空", () => {
    expect(F.required({ value: "x" })).toEqual({ valid: true });
    expect(F.required({ value: 0 }).valid).toBe(true);
    expect(F.required({ value: "" }).valid).toBe(false);
    expect(F.required({ value: [] }).valid).toBe(false);
    expect(F.required({ value: null }).valid).toBe(false);
  });

  it("length 按 Unicode 码点计数", () => {
    expect(F.length({ value: "中文", max: 2 }).valid).toBe(true);
    expect(F.length({ value: "中文", max: 1 }).valid).toBe(false);
    expect(F.length({ value: "中文", min: 3 }).valid).toBe(false);
  });

  it("numeric 判断区间与非法输入", () => {
    expect(F.numeric({ value: 3, min: 1, max: 4 }).valid).toBe(true);
    expect(F.numeric({ value: "5", min: 1, max: 4 }).valid).toBe(false);
    expect(F.numeric({ value: "abc" }).valid).toBe(false);
  });

  it("email 是实用级校验而非 RFC 5322", () => {
    expect(F.email({ value: "a@b.co" }).valid).toBe(true);
    expect(F.email({ value: "a@b" }).valid).toBe(false);
    expect(F.email({ value: "a b@c.co" }).valid).toBe(false);
  });

  it("regex 拒绝 A2UI 方言之外的特性", () => {
    const unsafe = ["(?<=a)b", "(?<name>a)", BS + "1", BS + "p{L}", "(a+)+"];
    for (const pattern of unsafe) {
      expect(F.regex({ value: "a", pattern }).valid, pattern).toBe(false);
    }
    expect(F.regex({ value: "a1", pattern: "[a-z][0-9]" }).valid).toBe(true);
    expect(F.regex({ value: "a", pattern: "x".repeat(257) }).valid).toBe(false);
  });

  it("formatString 解析路径、嵌套调用与转义", () => {
    const scope = { dataModel: model, locale: "en-US" };
    expect(F.formatString({ value: "Hi ${/form/rep}!" }, scope)).toBe("Hi Lin!");
    expect(F.formatString({ value: '${formatDate(value:${/form/when}, format:"yyyy-MM-dd")}' }, scope)).toBe("2024-03-07");
    expect(F.formatString({ value: '${formatString(value:"n=${/form/value}")}' }, scope)).toBe("n=1500");
    expect(F.formatString({ value: "literal " + BS + "${/form/rep} end" }, scope)).toBe("literal ${/form/rep} end");
    expect(F.formatString({ value: "[${/nope/x}]" }, scope)).toBe("[]");
    expect(F.formatString({ value: "a${/form/rep" }, scope)).toBe("a${/form/rep");
    expect(() => F.formatString({ value: "${nope(value:1)}" }, scope)).toThrow();
  });

  it("formatNumber / formatCurrency 按 locale 输出", () => {
    expect(F.formatNumber({ value: 1234.5, decimals: 2 }, { locale: "en-US" })).toBe("1,234.50");
    expect(F.formatNumber({ value: 1000, decimals: 0, grouping: false }, { locale: "en-US" })).toBe("1000");
    expect(F.formatCurrency({ value: 1234.5, currency: "USD" }, { locale: "en-US" })).toBe("$1,234.50");
    expect(F.formatCurrency({ value: 1234.5 }, { locale: "en-US" })).toBe("");
  });

  it("formatDate 覆盖 TR35 子集与单引号字面量", () => {
    const scope = { locale: "en-US" };
    expect(F.formatDate({ value: model.form.when, format: "yyyy-MM-dd HH:mm:ss" }, scope)).toBe("2024-03-07 14:05:09");
    expect(F.formatDate({ value: model.form.when, format: "h:mm a" }, scope)).toBe("2:05 PM");
    expect(F.formatDate({ value: model.form.when, format: "yyyy '年' MM" }, scope)).toBe("2024 年 03");
    expect(F.formatDate({ value: "not-a-date", format: "yyyy" }, scope)).toBe("");
  });

  it("pluralize 走 CLDR 复数类别", () => {
    const scope = { locale: "en-US" };
    expect(F.pluralize({ value: 1, one: "item", other: "items" }, scope)).toBe("item");
    expect(F.pluralize({ value: 3, one: "item", other: "items" }, scope)).toBe("items");
    expect(F.pluralize({ value: "x", one: "item", other: "items" }, scope)).toBe("items");
  });

  it("逻辑函数接受 ValidationResult 作为布尔值", () => {
    expect(F.and({ values: [true, { valid: true }] })).toBe(true);
    expect(F.or({ values: [false, { valid: false }] })).toBe(false);
    expect(F.not({ value: { valid: true } })).toBe(false);
  });

  it("coerceCheckResult 实现 CheckRule 强制规则", () => {
    expect(F.coerceCheckResult(true, "m")).toEqual({ valid: true });
    expect(F.coerceCheckResult(false, "必填")).toEqual({ valid: false, message: "必填", severity: "error" });
    expect(F.coerceCheckResult({ valid: false, message: "自定义" }, "m").message).toBe("自定义");
    expect(F.coerceCheckResult({ valid: false }, "m").message).toBe("m");
  });

  it("callFunction 对未知函数抛错", () => {
    expect(() => F.callFunction("nope", {})).toThrow();
  });

  it("openUrl 缺地址时什么都不做，有地址也不抛错", () => {
    expect(F.openUrl({})).toBeUndefined();
    expect(F.openUrl({ url: "" })).toBeUndefined();
    expect(() => withStubbedOpen(() => F.openUrl({ url: "https://example.com" }))).not.toThrow();
  });
});

describe("A2UI 适配层", () => {
  it("catalog 与适配器一一对应", () => {
    expect(catalog.counts.components).toBe(18);
    expect(catalog.counts.functions).toBe(14);
    expect(Object.keys(A.ADAPTERS).sort()).toEqual(Object.keys(catalog.components).sort());
    expect(Object.keys(catalog.functions).every((name) => catalog.functions[name].implemented)).toBe(true);
    expect(A.SUPPORTED_COMPONENTS).toHaveLength(16);
    expect(A.UNSUPPORTED_COMPONENTS.sort()).toEqual(["AudioPlayer", "Video"]);
  });

  it("图标映射是官方枚举的子集", () => {
    for (const name of Object.keys(A.ICON_MAP)) {
      expect(catalog.icon.a2uiNames, name).toContain(name);
    }
    expect(catalog.counts.iconNames).toBe(59);
    expect(catalog.counts.iconMapped).toBe(Object.keys(A.ICON_MAP).length);
  });

  it("解析 DataBinding / FunctionCall / 字面量 / @index", () => {
    const { ctx } = makeCtx();
    expect(ctx.resolve({ "@path": "/form/rep" })).toBe("Lin");
    expect(ctx.resolve({ "@call": "formatString", args: { value: "Hi ${/form/rep}" } })).toBe("Hi Lin");
    expect(ctx.resolve([1, { "@path": "/form/rep" }])).toEqual([1, "Lin"]);
    expect(ctx.resolve({ nested: { "@path": "/form/rep" } })).toEqual({ nested: "Lin" });
    expect(ctx.resolve("字面量")).toBe("字面量");

    const scoped = A.createResolver({ dataModel: model, scope: model.form });
    expect(scoped.resolve({ "@path": "rep" })).toBe("Lin");
    expect(A.createResolver({ index: 2 }).resolve({ "@call": "@index", args: { offset: 1 } })).toBe(3);
  });

  it("check 返回第一条未通过的规则", () => {
    const { ctx } = makeCtx();
    const rules = [
      { condition: { "@call": "required", args: { value: { "@path": "/form/rep" } } }, message: "必填" },
      { condition: { "@call": "numeric", args: { value: { "@path": "/form/value" }, max: 1000 } }, message: "超出范围" },
    ];
    expect(ctx.check(rules)).toEqual({ valid: false, message: "超出范围", severity: "error" });
    expect(ctx.check([])).toEqual({ valid: true });
  });

  it("Tabs 计划可以用 hydrateTabs 换成已渲染面板", () => {
    const { ctx } = makeCtx();
    const plan = A.toTabs({ component: "Tabs", id: "tb", tabs: [{ title: "一", child: "c1" }] }, ctx);
    expect(plan.props.tabs[0]).toEqual({ value: "c1", label: "一", child: "c1" });
    const hydrated = A.hydrateTabs(plan, (id) => "node:" + id);
    expect(hydrated.props.tabs[0].panel).toBe("node:c1");
  });

  it("Modal 由 createModalState 持有开关状态", () => {
    const { ctx } = makeCtx();
    const plan = A.toModal({ component: "Modal", id: "m", trigger: "b", content: "c" }, ctx);
    expect(plan.slots).toEqual({ trigger: "b", content: "c" });
    expect(plan.stateful).toBe(true);

    const state = A.createModalState();
    let hits = 0;
    const off = state.subscribe(() => { hits += 1; });
    state.set(true);
    state.set(true);
    expect(hits).toBe(1);
    state.set(false);
    expect(hits).toBe(2);
    off();
    state.set(true);
    expect(hits).toBe(2);
    expect(state.get()).toBe(true);
  });

  it("Button 把 action 变成处理器并降级 borderless", () => {
    const { ctx, events } = makeCtx();
    const plan = A.toButton({
      component: "Button",
      id: "b",
      child: "t",
      variant: "primary",
      action: { event: { name: "submit", userMessage: "提交", context: { who: { "@path": "/form/rep" } } } },
    }, ctx);
    expect(plan.props.variant).toBe("solid");
    expect(plan.children).toEqual(["t"]);
    plan.props.onClick();
    expect(events[0]).toEqual({ name: "submit", userMessage: "提交", context: { who: "Lin" } });

    const plain = A.toButton({
      component: "Button",
      id: "b2",
      child: "t",
      variant: "borderless",
      action: { functionCall: { "@call": "openUrl", args: { url: "https://example.com" } } },
    }, ctx);
    expect(plain.props.variant).toBe("outline");
    expect(plain.warnings.join("")).toContain("borderless");
    expect(() => withStubbedOpen(() => plain.props.onClick())).not.toThrow();
  });

  it("ChoicePicker 按 variant / displayStyle / filterable 分发", () => {
    const { ctx, writes } = makeCtx();
    const options = [{ label: "甲", value: "a" }, { label: "乙", value: "b" }];
    const build = (extra) => A.toChoicePicker({
      component: "ChoicePicker",
      id: "cp",
      label: "选一个",
      options,
      value: { "@path": "/form/tags" },
      ...extra,
    }, ctx);

    const radio = build({ variant: "mutuallyExclusive", displayStyle: "checkbox" });
    expect(radio.component).toBe("RadioGroup");
    expect(radio.items[0].component).toBe("Radio");
    radio.items[0].props.onChange();
    expect(writes[0]).toEqual(["/form/tags", ["a"]]);

    expect(build({ variant: "mutuallyExclusive", displayStyle: "chips" }).component).toBe("Segmented");

    const multi = build({ variant: "multipleSelection", displayStyle: "chips" });
    expect(multi.component).toBe("Group");
    expect(multi.items[0].component).toBe("Checkbox");
    expect(multi.warnings.join("")).toContain("chips");

    const filterable = build({ variant: "mutuallyExclusive", filterable: true });
    expect(filterable.component).toBe("AutoComplete");
    expect(filterable.props.onSelect("b")).toBeUndefined();
    expect(writes[writes.length - 1]).toEqual(["/form/tags", ["b"]]);

    const filterableMulti = build({ variant: "multipleSelection", filterable: true });
    expect(filterableMulti.component).toBe("Group");
    expect(filterableMulti.warnings.join("")).toContain("filterable");
  });

  it("Slider 把 steps（份数）换算成 step（步长）", () => {
    const { ctx, writes } = makeCtx();
    const plan = A.toSlider({
      component: "Slider",
      id: "s",
      label: "比例",
      min: 0,
      max: 100,
      value: { "@path": "/form/value" },
      steps: 4,
    }, ctx);
    expect(plan.props.step).toBe(25);
    expect(plan.props["aria-label"]).toBe("比例");
    plan.props.onChange(50);
    expect(writes[0]).toEqual(["/form/value", 50]);
  });

  it("TextField 映射 variant、校验消息与写回", () => {
    const { ctx, writes } = makeCtx();
    const long = A.toTextField({ component: "TextField", id: "f", label: "备注", value: "", variant: "longText" }, ctx);
    expect(long.component).toBe("Textarea");

    const field = A.toTextField({
      component: "TextField",
      id: "f2",
      label: "金额",
      value: { "@path": "/form/value" },
      variant: "number",
      "@checks": [
        { condition: { "@call": "required", args: { value: { "@path": "/form/value" } } }, message: "必填" },
        { condition: { "@call": "numeric", args: { value: { "@path": "/form/value" }, max: 1000 } }, message: "超出范围" },
      ],
    }, ctx);
    expect(field.props.type).toBe("number");
    expect(field.props.error).toBe("超出范围");
    expect(field.props.required).toBe(true);
    field.props.onChange({ target: { value: "42" } });
    expect(writes[0]).toEqual(["/form/value", "42"]);
  });

  it("DateTimeInput 覆盖只日期 / 只时间 / 两者都要", () => {
    const { ctx, writes } = makeCtx();
    const node = { component: "DateTimeInput", id: "d", value: { "@path": "/form/when" }, label: "时间" };

    const dateOnly = A.toDateTimeInput({ ...node, enableDate: true }, ctx);
    expect(dateOnly.component).toBe("DatePicker");
    expect(dateOnly.props.value).toBeInstanceOf(Date);

    const timeOnly = A.toDateTimeInput({ ...node, enableTime: true }, ctx);
    expect(timeOnly.component).toBe("TimePicker");
    expect(timeOnly.props.value).toBe("14:05");
    timeOnly.props.onChange("15:30");
    expect(writes[0]).toEqual(["/form/when", "15:30"]);

    const both = A.toDateTimeInput({ ...node, enableDate: true, enableTime: true }, ctx);
    expect(both.component).toBe("Group");
    expect(both.items.map((item) => item.component)).toEqual(["DatePicker", "TimePicker"]);
    expect(both.warnings.join("")).toContain("DatePicker + TimePicker");
    both.items[0].props.onChange(new Date(2024, 2, 8));
    expect(writes[1]).toEqual(["/form/when", "2024-03-08T14:05"]);
    both.items[1].props.onChange("09:15");
    expect(writes[2]).toEqual(["/form/when", "2024-03-08T09:15"]);
    // 先改时间再改日期，也要用上新的时间而不是初始值。
    both.items[0].props.onChange(new Date(2024, 2, 9));
    expect(writes[3]).toEqual(["/form/when", "2024-03-09T09:15"]);
  });

  it("缺失的基元返回 unsupported 计划", () => {
    const { ctx } = makeCtx();
    for (const name of A.UNSUPPORTED_COMPONENTS) {
      const plan = A.planComponent({ component: name, id: name }, ctx);
      expect(plan.unsupported, name).toBe(true);
      expect(plan.component, name).toBeNull();
      expect(plan.reason.length).toBeGreaterThan(0);
    }
    expect(A.planComponent({ component: "Nope" }, ctx).unsupported).toBe(true);
  });

  it("没有对应实现的属性会给出警告", () => {
    const { ctx } = makeCtx();
    expect(A.toText({ component: "Text", id: "t", text: "x", variant: "caption", weight: 2 }, ctx).warnings.join("")).toContain("caption");
    expect(A.toText({ component: "Text", id: "t2", text: "x", weight: 2 }, ctx).warnings.join("")).toContain("weight");
    expect(A.toDivider({ component: "Divider", id: "dv", axis: "vertical" }, ctx).warnings.join("")).toContain("vertical");
    expect(A.toList({ component: "List", id: "l", children: ["a"], direction: "horizontal" }, ctx).warnings.join("")).toContain("horizontal");
    expect(A.toIcon({ component: "Icon", id: "i", name: "shoppingCart" }, ctx).warnings.join("")).toContain("shoppingCart");
    expect(A.toIcon({ component: "Icon", id: "i2", name: "error" }, ctx).warnings.join("")).toContain("warning");
    expect(A.toIcon({ component: "Icon", id: "i3", name: { svgPath: "M0 0" } }, ctx).unsupported).toBe(true);
  });

  it("Row / Column 映射 justify / align 并收集子组件 weight", () => {
    const nodes = {
      a: { component: "Text", id: "a", text: "甲", weight: 2 },
      b: { component: "Text", id: "b", text: "乙" },
    };
    const { ctx } = makeCtx({ childNode: (id) => nodes[id] });

    const row = A.toRow({ component: "Row", id: "r", children: ["a", "b"], justify: "spaceBetween", align: "center" }, ctx);
    expect(row.component).toBe("Row");
    expect(row.unsupported).toBeUndefined();
    expect(row.props.justify).toBe("space-between");
    expect(row.props.align).toBe("center");
    expect(row.children).toEqual(["a", "b"]);
    expect(row.props.weights).toEqual([2, 0]);

    const column = A.toColumn({ component: "Column", id: "c", children: ["b", "a"] }, ctx);
    expect(column.component).toBe("Column");
    expect(column.props.justify).toBe("start");
    expect(column.props.align).toBe("stretch");
    expect(column.props.weights).toEqual([0, 2]);

    // 权重全是 0 时不传 weights：Row / Column 未给 weights 时不包 __item 层。
    const zero = A.toRow({ component: "Row", id: "r4", children: ["b"] }, ctx);
    expect(zero.props.weights).toBeUndefined();

    // 渲染器没给 ctx.childNode 时如实警告，且不传 weights。
    const { ctx: plain } = makeCtx();
    const bare = A.toRow({ component: "Row", id: "r2", children: ["a"] }, plain);
    expect(bare.props.weights).toBeUndefined();
    expect(bare.warnings.join("")).toContain("ctx.childNode");

    // 未知枚举回退并警告。
    const odd = A.toRow({ component: "Row", id: "r3", children: [], justify: "nope", align: "nope" }, plain);
    expect(odd.props.justify).toBe("start");
    expect(odd.props.align).toBe("stretch");
    expect(odd.warnings.join("")).toContain("justify=nope");
    expect(odd.warnings.join("")).toContain("align=nope");
  });

  it("Row / Column 的模板 children 给出 dataSource 与 template", () => {
    const { ctx } = makeCtx();
    const plan = A.toRow({ component: "Row", id: "r", children: { path: "/breeds", componentId: "tpl" } }, ctx);
    expect(plan.props.dataSource).toEqual([{ url: "x.jpg" }]);
    expect(plan.template).toEqual({ componentId: "tpl", path: "/breeds" });
    expect(plan.warnings.join("")).toContain("template");

    const broken = A.toColumn({ component: "Column", id: "c", children: { path: "/form/rep", componentId: "tpl" } }, ctx);
    expect(broken.props.dataSource).toEqual([]);
    expect(broken.warnings.join("")).toContain("不是数组");

    const empty = A.toRow({ component: "Row", id: "r2" }, ctx);
    expect(empty.children).toEqual([]);
    expect(empty.warnings.join("")).toContain("children");
  });

  it("提供了 ctx.childNode 时不再报 weight 警告", () => {
    const { ctx } = makeCtx({ childNode: () => null });
    expect(A.toText({ component: "Text", id: "t", text: "x", weight: 2 }, ctx).warnings.join("")).not.toContain("weight");
    const { ctx: plain } = makeCtx();
    expect(A.toText({ component: "Text", id: "t2", text: "x", weight: 2 }, plain).warnings.join("")).toContain("weight");
  });

  it("List 模板把数据路径解析成 dataSource", () => {
    const { ctx } = makeCtx();
    const plan = A.toList({ component: "List", id: "l", children: { path: "/breeds", componentId: "tpl" } }, ctx);
    expect(plan.props.dataSource).toEqual([{ url: "x.jpg" }]);
    expect(plan.template).toEqual({ componentId: "tpl", path: "/breeds" });
    expect(plan.props.rowKey({}, 3)).toBe(3);

    const broken = A.toList({ component: "List", id: "l2", children: { path: "/form/rep", componentId: "tpl" } }, ctx);
    expect(broken.props.dataSource).toEqual([]);
    expect(broken.warnings.join("")).toContain("不是数组");
  });
});
