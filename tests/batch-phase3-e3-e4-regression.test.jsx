import { act } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createApp, h, nextTick, ref } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ReactTextLink from "../components/react/link.jsx";
import ReactSectionLabel from "../components/react/section-label.jsx";
import ReactHairlineCard from "../components/react/hairline-card.jsx";
import ReactPullQuote from "../components/react/pull-quote.jsx";
import ReactAutoComplete from "../components/react/autocomplete.jsx";
import ReactWatermark from "../components/react/watermark.jsx";
import {
  TypographyTitle as ReactTypographyTitle,
  TypographyLink as ReactTypographyLink,
} from "../components/react/typography.jsx";
import ReactStatistic from "../components/react/statistic.jsx";
import ReactSegmented from "../components/react/segmented.jsx";
import ReactTransfer from "../components/react/transfer.jsx";
import ReactTree from "../components/react/tree.jsx";
import ReactForm, { FormItem as ReactFormItem } from "../components/react/form.jsx";
import ReactDrawer from "../components/react/drawer.jsx";
import {
  Breadcrumb as ReactBreadcrumb,
  BreadcrumbItem as ReactBreadcrumbItem,
} from "../components/react/breadcrumb.jsx";
import { Steps as ReactSteps, Step as ReactStep } from "../components/react/steps.jsx";
import { Upload as ReactUpload } from "../components/react/upload.jsx";
import ReactAnchor from "../components/react/anchor.jsx";
import ReactAffix from "../components/react/affix.jsx";
import ReactColorPicker, { parseColor as reactParseColor } from "../components/react/color-picker.jsx";

import VueTextLink from "../components/vue/link.vue";
import VueSectionLabel from "../components/vue/section-label.vue";
import VueHairlineCard from "../components/vue/hairline-card.vue";
import VuePullQuote from "../components/vue/pull-quote.vue";
import VueDescriptions from "../components/vue/descriptions.vue";
import VueAutoComplete from "../components/vue/autocomplete.vue";
import VueWatermark from "../components/vue/watermark.vue";
import VueTypographyTitle from "../components/vue/typography-title.vue";
import VueTypographyLink from "../components/vue/typography-link.vue";
import VueStatistic from "../components/vue/statistic.vue";
import VueSegmented from "../components/vue/segmented.vue";
import VueTransfer from "../components/vue/transfer.vue";
import VueTree from "../components/vue/tree.vue";
import VueForm, { FormItem as VueFormItem } from "../components/vue/form.vue";
import VueDrawer from "../components/vue/drawer.vue";
import VueBreadcrumb from "../components/vue/breadcrumb.vue";
import VueBreadcrumbItem from "../components/vue/breadcrumb-item.vue";
import VueSteps from "../components/vue/steps.vue";
import VueStep from "../components/vue/step.vue";
import VueUpload from "../components/vue/upload.vue";
import VueAnchor from "../components/vue/anchor.vue";
import VueAffix from "../components/vue/affix.vue";
import VueColorPicker from "../components/vue/color-picker.vue";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

const vueUnmounts = [];
let rafSeq = 0;
const rafCallbacks = new Map();

const makeRect = (rect = {}) => ({
  top: 0,
  left: 0,
  width: 0,
  height: 0,
  right: rect.left !== undefined || rect.width !== undefined ? (rect.left ?? 0) + (rect.width ?? 0) : 0,
  bottom: rect.top !== undefined || rect.height !== undefined ? (rect.top ?? 0) + (rect.height ?? 0) : 0,
  ...rect,
  toJSON() {
    return this;
  },
});

function setRect(el, rect) {
  Object.defineProperty(el, "getBoundingClientRect", {
    configurable: true,
    value: () => makeRect(rect),
  });
}

function flushRaf() {
  let guard = 0;
  while (rafCallbacks.size && guard < 20) {
    const entries = [...rafCallbacks.values()];
    rafCallbacks.clear();
    entries.forEach((cb) => cb(Date.now()));
    guard += 1;
  }
}

const flush = async () => {
  await act(async () => {
    await nextTick();
  });
};

async function mountVue(renderFn) {
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp({ render: renderFn });
  app.mount(host);
  const unmount = () => {
    app.unmount();
    host.remove();
  };
  vueUnmounts.push(unmount);
  await flush();
  return {
    host,
    unmount: () => {
      const idx = vueUnmounts.indexOf(unmount);
      if (idx >= 0) vueUnmounts.splice(idx, 1);
      unmount();
    },
  };
}

async function clickVue(el) {
  await act(async () => {
    el.click();
    await nextTick();
  });
}

async function inputVue(el, value) {
  await act(async () => {
    el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    await nextTick();
  });
}

async function keydownVue(target, key) {
  await act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    await nextTick();
  });
}

beforeEach(() => {
  rafSeq = 0;
  rafCallbacks.clear();
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((cb) => {
      const id = ++rafSeq;
      rafCallbacks.set(id, cb);
      return id;
    })
  );
  vi.stubGlobal("cancelAnimationFrame", vi.fn((id) => rafCallbacks.delete(id)));
});

afterEach(() => {
  cleanup();
  vueUnmounts.splice(0).reverse().forEach((unmount) => unmount());
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Phase 3 · E3a presentational primitives", () => {
  it("TextLink wires size/underline/disabled and keeps base class on both platforms", async () => {
    const onClick = vi.fn();
    const react = render(
      <ReactTextLink size="large" underline disabled href="/x" className="c" onClick={onClick}>
        X
      </ReactTextLink>
    );
    const link = react.container.firstElementChild;
    expect(link).toHaveClass("wui-link", "wui-link--large", "wui-link--underline", "wui-link--disabled", "c");
    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAttribute("tabindex", "-1");
    fireEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
    const plain = render(<ReactTextLink size="small" accent>Y</ReactTextLink>);
    expect(plain.container.firstElementChild).toHaveClass("wui-link", "wui-link--small", "wui-link--accent");

    const vueClick = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueTextLink,
        { size: "small", underline: true, disabled: true, href: "/x", className: "vc", onClick: vueClick },
        { default: () => "V" }
      )
    );
    const vlink = host.firstElementChild;
    expect(vlink).toHaveClass("wui-link", "wui-link--small", "wui-link--underline", "wui-link--disabled", "vc");
    expect(vlink).not.toHaveAttribute("href");
    expect(vlink).toHaveAttribute("aria-disabled", "true");
    expect(vlink).toHaveAttribute("tabindex", "-1");
    await clickVue(vlink);
    expect(vueClick).not.toHaveBeenCalled();
  });

  it("SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms", async () => {
    const react = render(
      <div>
        <ReactSectionLabel size="large" tone="primary" className="sl" data-x="1">S</ReactSectionLabel>
        <ReactHairlineCard size="small" elevated bordered className="hc" data-x="2">C</ReactHairlineCard>
        <ReactPullQuote size="large" bordered centered className="pq" data-x="3">Q</ReactPullQuote>
      </div>
    );
    const [rsl, rhc, rpq] = react.container.firstElementChild.children;
    expect(rsl).toHaveClass("wui-section-label", "wui-section-label--large", "wui-section-label--primary", "sl");
    expect(rsl).toHaveAttribute("data-x", "1");
    expect(rhc).toHaveClass("wui-hairline-card", "wui-hairline-card--small", "wui-hairline-card--elevated", "wui-hairline-card--bordered", "hc");
    expect(rhc).toHaveAttribute("data-x", "2");
    expect(rpq).toHaveClass("wui-pull-quote", "wui-pull-quote--large", "wui-pull-quote--bordered", "wui-pull-quote--centered", "pq");
    expect(rpq).toHaveAttribute("data-x", "3");

    const { host } = await mountVue(() => [
      h(VueSectionLabel, { size: "small", tone: "secondary", className: "vsl", "data-x": "1" }, { default: () => "S" }),
      h(VueHairlineCard, { size: "large", elevated: true, bordered: true, className: "vhc", "data-x": "2" }, { default: () => "C" }),
      h(VuePullQuote, { size: "small", bordered: true, centered: true, className: "vpq", "data-x": "3" }, { default: () => "Q" }),
    ]);
    const [vsl, vhc, vpq] = host.children;
    expect(vsl).toHaveClass("wui-section-label", "wui-section-label--small", "wui-section-label--secondary", "vsl");
    expect(vsl).toHaveAttribute("data-x", "1");
    expect(vhc).toHaveClass("wui-hairline-card", "wui-hairline-card--large", "wui-hairline-card--elevated", "wui-hairline-card--bordered", "vhc");
    expect(vhc).toHaveAttribute("data-x", "2");
    expect(vpq).toHaveClass("wui-pull-quote", "wui-pull-quote--small", "wui-pull-quote--bordered", "wui-pull-quote--centered", "vpq");
    expect(vpq).toHaveAttribute("data-x", "3");
  });

  it("Vue Descriptions renders title slot and omits header/extra when absent", async () => {
    const withTitle = await mountVue(() =>
      h(
        VueDescriptions,
        { items: [{ label: "A", children: "1" }] },
        { title: () => h("span", { class: "ts" }, "自定义标题") }
      )
    );
    expect(withTitle.host.querySelector(".wui-descriptions__title .ts").textContent).toBe("自定义标题");
    expect(withTitle.host.querySelector(".wui-descriptions__extra")).toBeNull();

    const noHeader = await mountVue(() =>
      h(VueDescriptions, { items: [{ label: "A", children: "1" }] })
    );
    expect(noHeader.host.querySelector(".wui-descriptions__header")).toBeNull();
  });
});

describe("Phase 3 · E3b navigation and data entry", () => {
  it("AutoComplete reports open changes on both platforms", async () => {
    const onOpenChange = vi.fn();
    const react = render(<ReactAutoComplete options={["a", "b"]} onOpenChange={onOpenChange} />);
    const input = react.container.querySelector("input");
    fireEvent.focus(input);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(input, { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(onOpenChange).toHaveBeenCalledTimes(2);

    const updates = [];
    const changes = [];
    const { host } = await mountVue(() =>
      h(VueAutoComplete, {
        options: ["a", "b"],
        "onUpdate:open": (value) => updates.push(value),
        onOpenChange: (value) => changes.push(value),
      })
    );
    const vinput = host.querySelector("input");
    await act(async () => {
      vinput.dispatchEvent(new Event("focus"));
      await nextTick();
    });
    expect(updates).toEqual([true]);
    expect(changes).toEqual([true]);
    await keydownVue(vinput, "Escape");
    expect(updates).toEqual([true, false]);
    expect(changes).toEqual([true, false]);
  });

  it("Watermark guards a missing 2d context and normalizes malformed gap on both platforms", async () => {
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const react = render(<ReactWatermark content="WM" gap={[40]}>body</ReactWatermark>);
    expect(react.container.querySelector(".wui-watermark__overlay")).toBeNull();
    const { host } = await mountVue(() =>
      h(VueWatermark, { content: "WM", gap: [40] }, { default: () => "body" })
    );
    expect(host.querySelector(".wui-watermark__overlay")).toBeNull();

    const ctx = {
      translate: vi.fn(),
      rotate: vi.fn(),
      fillText: vi.fn(),
      drawImage: vi.fn(),
      fillStyle: "",
      font: "",
      textAlign: "",
      textBaseline: "",
    };
    getContext.mockReturnValue(ctx);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/png;base64,x");
    const canvases = [];
    const originalCreate = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tag) => {
      const el = originalCreate(tag);
      if (String(tag).toLowerCase() === "canvas") canvases.push(el);
      return el;
    });
    const sized = render(<ReactWatermark content="WM" width={100} height={50} gap={[40]} />);
    expect(sized.container.querySelector(".wui-watermark__overlay")).not.toBeNull();
    expect(canvases[0].width).toBe(140);
    expect(canvases[0].height).toBe(150);

    await mountVue(() => h(VueWatermark, { content: "WM", width: 100, height: 50, gap: [40] }));
    expect(canvases.at(-1).width).toBe(140);
    expect(canvases.at(-1).height).toBe(150);
  });

  it("Typography clamps Title level and merges Link rel on both platforms", async () => {
    const reactBig = render(<ReactTypographyTitle level={9}>H</ReactTypographyTitle>);
    expect(reactBig.container.firstElementChild.tagName).toBe("H5");
    expect(reactBig.container.firstElementChild).toHaveClass("wui-typography-title--5");
    const reactLow = render(<ReactTypographyTitle level={0}>H</ReactTypographyTitle>);
    expect(reactLow.container.firstElementChild.tagName).toBe("H1");
    const reactLink = render(
      <ReactTypographyLink href="/x" target="_blank" rel="noopener">x</ReactTypographyLink>
    );
    expect(reactLink.container.firstElementChild).toHaveAttribute("rel", "noopener noreferrer");
    const reactPlain = render(<ReactTypographyLink href="/x" rel="nofollow">x</ReactTypographyLink>);
    expect(reactPlain.container.firstElementChild).toHaveAttribute("rel", "nofollow");

    const vueBig = await mountVue(() => h(VueTypographyTitle, { level: 9 }, { default: () => "H" }));
    expect(vueBig.host.firstElementChild.tagName).toBe("H5");
    const vueLow = await mountVue(() => h(VueTypographyTitle, { level: 0 }, { default: () => "H" }));
    expect(vueLow.host.firstElementChild.tagName).toBe("H1");
    const vueLink = await mountVue(() =>
      h(
        VueTypographyLink,
        { href: "/x", target: "_blank", rel: "nofollow" },
        { default: () => "x" }
      )
    );
    expect(vueLink.host.firstElementChild).toHaveAttribute("rel", "nofollow noopener noreferrer");
    const vuePlain = await mountVue(() =>
      h(VueTypographyLink, { href: "/x", rel: "nofollow" }, { default: () => "x" })
    );
    expect(vuePlain.host.firstElementChild).toHaveAttribute("rel", "nofollow");
  });

  it("Statistic renders zero title/prefix/suffix and clamps precision on both platforms", async () => {
    const react = render(
      <ReactStatistic title={0} prefix={0} suffix={0} value={1.6} precision={-2} />
    );
    expect(react.container.querySelector(".wui-statistic__title").textContent).toBe("0");
    expect(react.container.querySelector(".wui-statistic__prefix").textContent).toBe("0");
    expect(react.container.querySelector(".wui-statistic__suffix").textContent).toBe("0");
    expect(react.container.querySelector(".wui-statistic__value").textContent).toBe("2");

    const { host } = await mountVue(() =>
      h(VueStatistic, { title: 0, prefix: 0, suffix: 0, value: 1.6, precision: -2 })
    );
    expect(host.querySelector(".wui-statistic__title").textContent).toBe("0");
    expect(host.querySelector(".wui-statistic__prefix").textContent).toBe("0");
    expect(host.querySelector(".wui-statistic__suffix").textContent).toBe("0");
    expect(host.querySelector(".wui-statistic__value").textContent).toBe("2");
  });

  it("Segmented ignores keyboard navigation when globally disabled on both platforms", async () => {
    const options = [
      { label: "A", value: "a" },
      { label: "B", value: "b" },
    ];
    const onChange = vi.fn();
    const react = render(<ReactSegmented options={options} disabled onChange={onChange} />);
    const buttons = react.container.querySelectorAll("button");
    fireEvent.keyDown(buttons[0], { key: "ArrowRight" });
    fireEvent.keyDown(buttons[0], { key: "End" });
    expect(onChange).not.toHaveBeenCalled();

    const onUpdate = vi.fn();
    const vueChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueSegmented, {
        options,
        disabled: true,
        "onUpdate:modelValue": onUpdate,
        onChange: vueChange,
      })
    );
    const vbuttons = host.querySelectorAll("button");
    await keydownVue(vbuttons[0], "ArrowRight");
    await keydownVue(vbuttons[0], "End");
    expect(onUpdate).not.toHaveBeenCalled();
    expect(vueChange).not.toHaveBeenCalled();
  });

  it("Transfer falls back missing titles and marks all rows disabled under root disabled", async () => {
    const dataSource = [
      { key: "1", title: "One" },
      { key: "2", title: "Two" },
    ];
    const react = render(<ReactTransfer dataSource={dataSource} titles={["左侧"]} disabled />);
    const headers = react.container.querySelectorAll(".wui-transfer__header span:first-child");
    expect(headers[0].textContent).toBe("左侧");
    expect(headers[1].textContent).toBe("Target");
    const reactItems = react.container.querySelectorAll(".wui-transfer__item");
    expect(reactItems.length).toBe(2);
    expect(reactItems[0]).toHaveClass("wui-transfer__item--disabled");

    const { host } = await mountVue(() =>
      h(VueTransfer, { dataSource, titles: ["左侧"], disabled: true })
    );
    const vheaders = host.querySelectorAll(".wui-transfer__header span:first-child");
    expect(vheaders[0].textContent).toBe("左侧");
    expect(vheaders[1].textContent).toBe("Target");
    const vueItems = host.querySelectorAll(".wui-transfer__item");
    expect(vueItems.length).toBe(2);
    expect(vueItems[0]).toHaveClass("wui-transfer__item--disabled");
  });
});

describe("Phase 3 · E4a tree, form, overlay and navigation", () => {
  it("Tree excludes disabled descendants from cascade and treats null keys as uncontrolled", async () => {
    const treeData = [
      {
        key: "p",
        title: "P",
        children: [
          { key: "a", title: "A" },
          { key: "b", title: "B", disabled: true },
        ],
      },
    ];
    const onCheck = vi.fn();
    const react = render(
      <ReactTree treeData={treeData} checkable defaultExpandedKeys={["p"]} onCheck={onCheck} />
    );
    const parentBox = react.container.querySelector('[role="treeitem"] input[type="checkbox"]');
    fireEvent.click(parentBox);
    expect(onCheck).toHaveBeenLastCalledWith(["p", "a"], expect.objectContaining({ checked: true }));

    const nullReact = render(
      <ReactTree treeData={[{ key: "x", title: "X" }]} checkable checkedKeys={null} />
    );
    const nullBox = nullReact.container.querySelector('input[type="checkbox"]');
    fireEvent.click(nullBox);
    expect(nullBox.checked).toBe(true);

    const vueCheck = vi.fn();
    const { host } = await mountVue(() =>
      h(VueTree, {
        treeData,
        checkable: true,
        defaultExpandedKeys: ["p"],
        onCheck: vueCheck,
      })
    );
    const vueParentBox = host.querySelector('[role="treeitem"] input[type="checkbox"]');
    await clickVue(vueParentBox);
    expect(vueCheck.mock.calls.at(-1)[0]).toEqual(["p", "a"]);

    const nullVue = await mountVue(() =>
      h(VueTree, { treeData: [{ key: "x", title: "X" }], checkable: true, checkedKeys: null })
    );
    const vueNullBox = nullVue.host.querySelector('input[type="checkbox"]');
    await clickVue(vueNullBox);
    expect(vueNullBox.checked).toBe(true);
  });

  it("Form dedupes aria-describedby tokens on React and Vue", async () => {
    const react = render(
      <ReactForm>
        <ReactFormItem
          id="f1"
          name="x"
          label="X"
          error="错误"
          aria-describedby="hint f1-error"
        >
          <input aria-describedby="f1-error other" />
        </ReactFormItem>
      </ReactForm>
    );
    const input = react.container.querySelector("input");
    const tokens = input.getAttribute("aria-describedby").split(/\s+/);
    expect(new Set(tokens).size).toBe(tokens.length);
    expect(tokens).toEqual(expect.arrayContaining(["f1-error", "other", "hint"]));
    expect(react.container.querySelector(".wui-form__error")).toHaveAttribute("id", "f1-error");

    const { host } = await mountVue(() =>
      h(VueForm, null, {
        default: () =>
          h(
            VueFormItem,
            { label: "X", name: "x", error: "错误" },
            {
              default: (slotProps) =>
                h("input", {
                  "aria-describedby": slotProps["aria-describedby"],
                  "data-testid": "vi",
                }),
            }
          ),
      })
    );
    const vueInput = host.querySelector('[data-testid="vi"]');
    const vueTokens = vueInput.getAttribute("aria-describedby").trim().split(/\s+/);
    expect(vueTokens).toHaveLength(1);
    expect(vueTokens[0]).toBe(host.querySelector(".wui-form__error").id);
  });

  it("Drawer protects role/aria/tabindex from rest overrides on both platforms", async () => {
    const react = render(
      <ReactDrawer
        open
        title="标题"
        role="button"
        aria-modal="false"
        aria-label="hack"
        tabIndex={5}
        data-x="1"
      >
        body
      </ReactDrawer>
    );
    const reactPanel = document.querySelector('[role="dialog"]');
    expect(reactPanel).not.toBeNull();
    expect(reactPanel).toHaveAttribute("aria-modal", "true");
    expect(reactPanel).toHaveAttribute("tabindex", "-1");
    expect(reactPanel).not.toHaveAttribute("aria-label");
    expect(reactPanel).toHaveAttribute("aria-labelledby");
    expect(reactPanel).toHaveAttribute("data-x", "1");

    const { host } = await mountVue(() =>
      h(
        VueDrawer,
        {
          open: true,
          title: "标题",
          role: "button",
          "aria-modal": "false",
          "aria-label": "hack",
          tabindex: "5",
          "data-x": "1",
        },
        { default: () => "body" }
      )
    );
    const vuePanel = host.querySelector('[role="dialog"]');
    expect(vuePanel).not.toBeNull();
    expect(vuePanel).toHaveAttribute("aria-modal", "true");
    expect(vuePanel).toHaveAttribute("tabindex", "-1");
    expect(vuePanel).not.toHaveAttribute("aria-label");
    expect(vuePanel).toHaveAttribute("aria-labelledby");
    expect(vuePanel).toHaveAttribute("data-x", "1");
  });

  it("Breadcrumb only marks the last linkless item as aria-current on both platforms", async () => {
    const react = render(
      <ReactBreadcrumb>
        <ReactBreadcrumbItem>非末项</ReactBreadcrumbItem>
        <ReactBreadcrumbItem href="/a">链接</ReactBreadcrumbItem>
        <ReactBreadcrumbItem>末项</ReactBreadcrumbItem>
      </ReactBreadcrumb>
    );
    const reactCurrents = react.container.querySelectorAll(".wui-breadcrumb__current");
    expect(reactCurrents).toHaveLength(2);
    expect(reactCurrents[0]).not.toHaveAttribute("aria-current");
    expect(reactCurrents[1]).toHaveAttribute("aria-current", "page");

    const { host } = await mountVue(() =>
      h(
        VueBreadcrumb,
        null,
        {
          default: () => [
            h(VueBreadcrumbItem, null, { default: () => "非末项" }),
            h(VueBreadcrumbItem, { href: "/a" }, { default: () => "链接" }),
            h(VueBreadcrumbItem, null, { default: () => "末项" }),
          ],
        }
      )
    );
    const vueCurrents = host.querySelectorAll(".wui-breadcrumb__current");
    expect(vueCurrents).toHaveLength(2);
    expect(vueCurrents[0]).not.toHaveAttribute("aria-current");
    expect(vueCurrents[1]).toHaveAttribute("aria-current", "page");
  });

  it("Steps falls back to derived status when status is empty on both platforms", async () => {
    const react = render(
      <ReactSteps current={1}>
        <ReactStep title="A" status="">A</ReactStep>
        <ReactStep title="B">B</ReactStep>
      </ReactSteps>
    );
    const reactSteps = react.container.querySelectorAll(".wui-step");
    expect(reactSteps[0]).toHaveClass("wui-step--finish");
    expect(reactSteps[0]).not.toHaveClass("wui-step--");

    const { host } = await mountVue(() =>
      h(
        VueSteps,
        { current: 1 },
        {
          default: () => [
            h(VueStep, { title: "A", status: "" }, { default: () => "A" }),
            h(VueStep, { title: "B" }, { default: () => "B" }),
          ],
        }
      )
    );
    const vueSteps = host.querySelectorAll(".wui-step");
    expect(vueSteps[0]).toHaveClass("wui-step--finish");
    expect(vueSteps[0]).not.toHaveClass("wui-step--");
  });
});

describe("Phase 3 · E4b interaction and positioning", () => {
  it("Anchor prevents default, falls back when container misses, scans nested items, and keeps role/aria on Vue", async () => {
    const intro = document.createElement("div");
    intro.id = "p3-intro";
    const events = document.createElement("div");
    events.id = "p3-events";
    document.body.append(intro, events);
    setRect(intro, { top: 100, left: 0, width: 10, height: 10 });
    setRect(events, { top: 0, left: 0, width: 10, height: 10 });
    const items = [
      { key: "intro", href: "#p3-intro", title: "Intro" },
      {
        key: "api",
        href: "#p3-api",
        title: "API",
        children: [{ key: "events", href: "#p3-events", title: "Events" }],
      },
    ];

    const onClick = vi.fn();
    const react = render(<ReactAnchor items={items} bounds={5} container="#p3-missing" onClick={onClick} />);
    act(() => {
      flushRaf();
    });
    const reactEventsLink = react.container.querySelector('a[href="#p3-events"]');
    expect(reactEventsLink).toHaveClass("wui-anchor__link--active");
    const introLink = react.container.querySelector('a[href="#p3-intro"]');
    const introEvent = new MouseEvent("click", { bubbles: true, cancelable: true });
    act(() => {
      introLink.dispatchEvent(introEvent);
    });
    expect(introEvent.defaultPrevented).toBe(true);
    expect(onClick).toHaveBeenCalled();

    const vueClick = vi.fn();
    const { host } = await mountVue(() =>
      h(VueAnchor, {
        items,
        bounds: 5,
        container: "#p3-missing",
        role: "button",
        "aria-label": "hack",
        onClick: vueClick,
      })
    );
    await act(async () => {
      flushRaf();
      await nextTick();
      await nextTick();
    });
    const nav = host.firstElementChild;
    expect(nav).toHaveAttribute("role", "navigation");
    expect(nav).toHaveAttribute("aria-label", "页面锚点导航");
    expect(host.querySelector('a[href="#p3-events"]')).toHaveClass("wui-anchor__link--active");
    const vueIntroLink = host.querySelector('a[href="#p3-intro"]');
    const vueEvent = new MouseEvent("click", { bubbles: true, cancelable: true });
    await act(async () => {
      vueIntroLink.dispatchEvent(vueEvent);
      await nextTick();
    });
    expect(vueEvent.defaultPrevented).toBe(true);
    expect(vueClick).toHaveBeenCalled();

    intro.remove();
    events.remove();
  });

  it("Affix marks only the active side and handles missing or changed target on both platforms", async () => {
    const react = render(<ReactAffix offsetBottom={10} target="#p3-missing">Content</ReactAffix>);
    const reactWrapper = react.container.firstElementChild;
    setRect(reactWrapper, { top: 700, left: 10, width: 100, height: 80 });
    act(() => {
      flushRaf();
    });
    const reactContent = reactWrapper.querySelector(".wui-affix__content");
    expect(reactContent).toHaveClass("wui-affix__content", "wui-affix--fixed", "wui-affix--bottom");
    expect(reactContent).not.toHaveClass("wui-affix--top");

    const targetRef = ref(null);
    const { host } = await mountVue(() =>
      h(VueAffix, { offsetBottom: 10, target: targetRef.value }, { default: () => "Content" })
    );
    const vueWrapper = host.firstElementChild;
    setRect(vueWrapper, { top: 300, left: 0, width: 100, height: 80 });
    await act(async () => {
      flushRaf();
      await nextTick();
    });
    expect(vueWrapper.querySelector(".wui-affix__content")).not.toHaveClass("wui-affix--fixed");

    const targetEl = document.createElement("div");
    document.body.append(targetEl);
    setRect(targetEl, { top: 0, left: 0, width: 100, height: 385 });
    targetRef.value = targetEl;
    await act(async () => {
      await nextTick();
      flushRaf();
      await nextTick();
    });
    const vueContent = vueWrapper.querySelector(".wui-affix__content");
    expect(vueContent).toHaveClass("wui-affix__content", "wui-affix--fixed", "wui-affix--bottom");
    expect(vueContent).not.toHaveClass("wui-affix--top");
    targetEl.remove();
  });

  it("Upload tolerates missing dataTransfer and keeps disabled input reset consistent", async () => {
    const onUpload = vi.fn();
    const react = render(<ReactUpload onUpload={onUpload} />);
    const zone = react.container.querySelector(".wui-upload__dropzone");
    const dropEvent = new Event("drop", { bubbles: true, cancelable: true });
    Object.defineProperty(dropEvent, "dataTransfer", { value: null });
    act(() => {
      zone.dispatchEvent(dropEvent);
    });
    expect(onUpload).not.toHaveBeenCalled();

    const disabled = render(<ReactUpload disabled onUpload={onUpload} />);
    const input = disabled.container.querySelector('input[type="file"]');
    Object.defineProperty(input, "value", { configurable: true, writable: true, value: "locked" });
    fireEvent.change(input);
    expect(input.value).toBe("locked");
    expect(onUpload).not.toHaveBeenCalled();

    const { host } = await mountVue(() => h(VueUpload, { onUpload }));
    const vueZone = host.querySelector(".wui-upload__dropzone");
    await act(async () => {
      const evt = new Event("drop", { bubbles: true, cancelable: true });
      Object.defineProperty(evt, "dataTransfer", { value: null });
      vueZone.dispatchEvent(evt);
      await nextTick();
    });
    expect(onUpload).not.toHaveBeenCalled();
  });

  it("ColorPicker rejects bare hex words, scopes error ids, restores focus on Escape, and watches format on both platforms", async () => {
    expect(reactParseColor("bad")).toBeNull();
    expect(reactParseColor("ff0000")).toBeNull();
    expect(reactParseColor("#f00")).toEqual({ rgb: [255, 0, 0], alpha: 1 });

    const react = render(
      <div>
        <ReactColorPicker value="#ff0000" />
        <ReactColorPicker value="#00ff00" />
      </div>
    );
    const reactRoots = react.container.querySelectorAll(".wui-color-picker");
    fireEvent.click(reactRoots[0].querySelector(".wui-color-picker__trigger"));
    fireEvent.click(reactRoots[1].querySelector(".wui-color-picker__trigger"));
    const reactInput0 = reactRoots[0].querySelector(".wui-color-picker__input");
    const reactInput1 = reactRoots[1].querySelector(".wui-color-picker__input");
    fireEvent.change(reactInput0, { target: { value: "bad" } });
    fireEvent.change(reactInput1, { target: { value: "bad" } });
    const reactErr0 = reactInput0.getAttribute("aria-errormessage");
    const reactErr1 = reactInput1.getAttribute("aria-errormessage");
    expect(reactErr0).not.toBe(reactErr1);
    expect(reactRoots[0].querySelector(`#${reactErr0}`)).not.toBeNull();
    expect(reactRoots[1].querySelector(`#${reactErr1}`)).not.toBeNull();

    const focusView = render(<ReactColorPicker value="#ff0000" />);
    const focusTrigger = focusView.container.querySelector(".wui-color-picker__trigger");
    fireEvent.click(focusTrigger);
    const focusInput = focusView.container.querySelector(".wui-color-picker__input");
    focusInput.focus();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(focusView.container.querySelector(".wui-color-picker__panel")).toBeNull();
    expect(document.activeElement).toBe(focusTrigger);

    const formatView = render(<ReactColorPicker value="#ff0000" format="hex" />);
    fireEvent.click(formatView.container.querySelector(".wui-color-picker__trigger"));
    formatView.rerender(<ReactColorPicker value="#ff0000" format="rgb" />);
    expect(formatView.container.querySelector(".wui-color-picker__input").value).toBe("rgb(255, 0, 0)");
    expect(formatView.container.textContent).toContain("切换为 HEX");

    const { host } = await mountVue(() => [
      h(VueColorPicker, { modelValue: "#ff0000" }),
      h(VueColorPicker, { modelValue: "#00ff00" }),
    ]);
    const vueRoots = host.querySelectorAll(".wui-color-picker");
    await clickVue(vueRoots[0].querySelector(".wui-color-picker__trigger"));
    await clickVue(vueRoots[1].querySelector(".wui-color-picker__trigger"));
    const vueInput0 = vueRoots[0].querySelector(".wui-color-picker__input");
    const vueInput1 = vueRoots[1].querySelector(".wui-color-picker__input");
    await inputVue(vueInput0, "bad");
    await inputVue(vueInput1, "bad");
    const vueErr0 = vueInput0.getAttribute("aria-errormessage");
    const vueErr1 = vueInput1.getAttribute("aria-errormessage");
    expect(vueErr0).not.toBe(vueErr1);
    expect(vueRoots[0].querySelector(`#${vueErr0}`)).not.toBeNull();
    expect(vueRoots[1].querySelector(`#${vueErr1}`)).not.toBeNull();

    const vueFocus = await mountVue(() => h(VueColorPicker, { modelValue: "#ff0000" }));
    const vueTrigger = vueFocus.host.querySelector(".wui-color-picker__trigger");
    await clickVue(vueTrigger);
    vueFocus.host.querySelector(".wui-color-picker__input").focus();
    await keydownVue(document, "Escape");
    expect(vueFocus.host.querySelector(".wui-color-picker__panel")).toBeNull();
    expect(document.activeElement).toBe(vueTrigger);

    const formatRef = ref("hex");
    const vueFormat = await mountVue(() =>
      h(VueColorPicker, { modelValue: "#ff0000", format: formatRef.value })
    );
    await clickVue(vueFormat.host.querySelector(".wui-color-picker__trigger"));
    formatRef.value = "rgb";
    await flush();
    expect(vueFormat.host.querySelector(".wui-color-picker__input").value).toBe("rgb(255, 0, 0)");
    expect(vueFormat.host.textContent).toContain("切换为 HEX");
  });
});
