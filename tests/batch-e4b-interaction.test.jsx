import { act } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createApp, h, nextTick, ref as vueRef } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as ReactStepsModule from "../components/react/steps.jsx";
import * as ReactTimelineModule from "../components/react/timeline.jsx";
import * as ReactUploadModule from "../components/react/upload.jsx";
import ReactDatePickerDefault, { DatePicker as ReactDatePicker, RangePicker as ReactRangePicker } from "../components/react/date-picker.jsx";
import ReactAnchorDefault, { Anchor as ReactAnchor } from "../components/react/anchor.jsx";
import ReactCascaderDefault, { Cascader as ReactCascader } from "../components/react/cascader.jsx";
import ReactAffixDefault, { Affix as ReactAffix } from "../components/react/affix.jsx";
import ReactColorPickerDefault, { ColorPicker as ReactColorPicker, parseColor } from "../components/react/color-picker.jsx";

import VueSteps from "../components/vue/steps.vue";
import VueStep from "../components/vue/step.vue";
import VueTimeline from "../components/vue/timeline.vue";
import VueTimelineItem from "../components/vue/timeline-item.vue";
import VueUpload from "../components/vue/upload.vue";
import VueDatePicker from "../components/vue/date-picker.vue";
import VueRangePicker from "../components/vue/range-picker.vue";
import VueAnchor from "../components/vue/anchor.vue";
import VueCascader from "../components/vue/cascader.vue";
import VueAffix from "../components/vue/affix.vue";
import VueColorPicker from "../components/vue/color-picker.vue";

const { Steps: ReactSteps, Step: ReactStep } = ReactStepsModule;
const { Timeline: ReactTimeline, TimelineItem: ReactTimelineItem } = ReactTimelineModule;
const { Upload: ReactUpload } = ReactUploadModule;

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const originalGetRect = Element.prototype.getBoundingClientRect;
let rectMap = new Map();
let rafSeq = 0;
let rafCallbacks = new Map();

const ZERO_RECT = { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 };
const makeRect = (rect) => {
  const base = { ...ZERO_RECT, ...rect };
  base.right = rect.right ?? base.left + base.width;
  base.bottom = rect.bottom ?? base.top + base.height;
  return {
    ...base,
    toJSON() {
      return this;
    },
  };
};

function setRect(el, rect) {
  rectMap.set(el, rect);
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

const runRaf = () => {
  act(() => {
    flushRaf();
  });
};

const vueUnmounts = [];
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

async function keydownVue(el, key, init = {}) {
  await act(async () => {
    el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));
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

async function changeVue(el, value) {
  await act(async () => {
    el.value = value;
    el.dispatchEvent(new Event("change", { bubbles: true }));
    await nextTick();
  });
}

async function blurVue(el) {
  await act(async () => {
    el.dispatchEvent(new Event("blur"));
    await nextTick();
  });
}

function fireDrop(el, files) {
  const event = new Event("drop", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "dataTransfer", { value: { files } });
  fireEvent(el, event);
}

function fireMousedown(target, init = {}) {
  const event = new MouseEvent("mousedown", { bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
}

function appendTarget(id) {
  const el = document.createElement("div");
  el.id = id;
  el.setAttribute("data-e4b-target", "");
  document.body.append(el);
  return el;
}

function findButtonByText(root, text) {
  return Array.from(root.querySelectorAll("button")).find((btn) => btn.textContent.trim() === text);
}

function optionByLabel(root, label) {
  return Array.from(root.querySelectorAll(".wui-cascader__option")).find((el) => el.textContent.includes(label));
}

function dayCell(root, label) {
  return root.querySelector(`.wui-date-picker__day[aria-label="${label}"]`);
}

function defineOffsets(el, width, height) {
  Object.defineProperty(el, "offsetWidth", { configurable: true, value: width });
  Object.defineProperty(el, "offsetHeight", { configurable: true, value: height });
}

const pad2 = (value) => String(value).padStart(2, "0");
const formatToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
};

const CASCADER_OPTIONS = [
  {
    value: "zj",
    label: "浙江",
    children: [
      { value: "hz", label: "杭州" },
      { value: "nb", label: "宁波", disabled: true },
    ],
  },
  {
    value: "js",
    label: "江苏",
    children: [{ value: "nj", label: "南京" }],
  },
  { value: "lazy", label: "懒加载", isLeaf: false },
];

const ANCHOR_ITEMS = [
  { key: "intro", href: "#intro", title: "介绍" },
  {
    key: "api",
    title: "API",
    children: [
      { key: "props", href: "#props", title: "Props" },
      { key: "events", title: "Events" },
    ],
  },
];

beforeEach(() => {
  rectMap = new Map();
  rafSeq = 0;
  rafCallbacks = new Map();
  Element.prototype.getBoundingClientRect = function mockRect() {
    return makeRect(rectMap.get(this) || {});
  };
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((cb) => {
      const id = ++rafSeq;
      rafCallbacks.set(id, cb);
      return id;
    })
  );
  vi.stubGlobal(
    "cancelAnimationFrame",
    vi.fn((id) => {
      rafCallbacks.delete(id);
    })
  );
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  );
});

afterEach(() => {
  cleanup();
  vueUnmounts.splice(0).reverse().forEach((unmount) => unmount());
  document.querySelectorAll("[data-e4b-target]").forEach((el) => el.remove());
  Element.prototype.getBoundingClientRect = originalGetRect;
  rectMap = new Map();
  vi.unstubAllGlobals();
});

describe("Steps (React + Vue)", () => {
  it("React Steps and Step export named only and derive statuses from current", () => {
    expect(ReactStepsModule.default).toBeUndefined();
    expect(typeof ReactSteps).toBe("function");
    expect(typeof ReactStep).toBe("function");
    const { container } = render(
      <ReactSteps current={1} direction="vertical" size="small" className="extra" data-testid="steps">
        <ReactStep title="第一步" description="说明一" />
        <ReactStep title="第二步" />
        <ReactStep title="第三步" />
      </ReactSteps>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-steps", "wui-steps--vertical", "wui-steps--small", "extra");
    expect(root).toHaveAttribute("role", "list");
    expect(root).toHaveAttribute("data-testid", "steps");
    const steps = Array.from(root.querySelectorAll(".wui-step"));
    expect(steps).toHaveLength(3);
    steps.forEach((step) => expect(step).toHaveAttribute("role", "listitem"));
    expect(steps[0]).toHaveClass("wui-step--finish");
    expect(steps[0].querySelector(".wui-step__indicator").textContent).toBe("✓");
    expect(steps[0].querySelector(".wui-step__indicator")).toHaveAttribute("aria-hidden", "true");
    expect(steps[0]).not.toHaveAttribute("aria-current");
    expect(steps[1]).toHaveClass("wui-step--process");
    expect(steps[1]).toHaveAttribute("aria-current", "step");
    expect(steps[1].querySelector(".wui-step__indicator").textContent).toBe("2");
    expect(steps[2]).toHaveClass("wui-step--wait");
    expect(steps[2].querySelector(".wui-step__indicator").textContent).toBe("3");
    expect(steps[0].querySelector(".wui-step__title").textContent).toBe("第一步");
    expect(steps[0].querySelector(".wui-step__description").textContent).toBe("说明一");
    expect(steps[1].querySelector(".wui-step__description")).toBeNull();
  });

  it("React Step honors explicit status, optional title/description, and rest props", () => {
    const { container } = render(
      <ReactSteps current={0}>
        <ReactStep title="错误步骤" status="error" className="err" data-step="1">
          <span className="custom-child">附加内容</span>
        </ReactStep>
      </ReactSteps>
    );
    const step = container.querySelector(".wui-step");
    expect(step).toHaveClass("wui-step", "wui-step--error", "err");
    expect(step).toHaveAttribute("data-step", "1");
    expect(step.querySelector(".wui-step__indicator").textContent).toBe("×");
    expect(step.querySelector(".wui-step__title").textContent).toBe("错误步骤");
    expect(step.querySelector(".wui-step__description")).toBeNull();
    expect(step.querySelector(".custom-child").textContent).toBe("附加内容");
    expect(step).not.toHaveAttribute("aria-current");
  });

  it("React Step recomputes index when a step is inserted before it", async () => {
    const { container } = render(
      <ReactSteps current={2}>
        <ReactStep title="A" />
        <ReactStep title="B" />
      </ReactSteps>
    );
    const first = container.querySelectorAll(".wui-step")[0];
    const second = container.querySelectorAll(".wui-step")[1];
    expect(first.querySelector(".wui-step__indicator").textContent).toBe("✓");
    expect(second.querySelector(".wui-step__indicator").textContent).toBe("✓");
    expect(second).toHaveClass("wui-step--finish");
    const inserted = document.createElement("div");
    inserted.className = "wui-step";
    first.parentElement.insertBefore(inserted, second);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    const updatedSecond = container.querySelectorAll(".wui-step")[2];
    expect(updatedSecond.querySelector(".wui-step__indicator").textContent).toBe("3");
    expect(updatedSecond).toHaveClass("wui-step--process");
    expect(updatedSecond).toHaveAttribute("aria-current", "step");
  });

  it("Vue Steps and Step render roles, classes, attrs, and derived statuses", async () => {
    const { host } = await mountVue(() =>
      h(
        VueSteps,
        { current: 1, direction: "vertical", size: "small", class: "extra", className: "cls", "data-testid": "vsteps" },
        {
          default: () => [
            h(VueStep, { title: "第一步", description: "说明一" }),
            h(VueStep, { title: "第二步" }),
            h(VueStep, { title: "第三步" }),
          ],
        }
      )
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-steps", "wui-steps--vertical", "wui-steps--small", "cls", "extra");
    expect(root).toHaveAttribute("role", "list");
    expect(root).toHaveAttribute("data-testid", "vsteps");
    const steps = Array.from(root.querySelectorAll(".wui-step"));
    expect(steps).toHaveLength(3);
    expect(steps[0]).toHaveClass("wui-step--finish");
    expect(steps[0].querySelector(".wui-step__indicator").textContent).toBe("✓");
    expect(steps[1]).toHaveClass("wui-step--process");
    expect(steps[1]).toHaveAttribute("aria-current", "step");
    expect(steps[1].querySelector(".wui-step__indicator").textContent).toBe("2");
    expect(steps[2]).toHaveClass("wui-step--wait");
    expect(steps[0].querySelector(".wui-step__description").textContent).toBe("说明一");
    expect(steps[1].querySelector(".wui-step__description")).toBeNull();
  });

  it("Vue Step reacts to current changes, explicit status, and default slot content", async () => {
    const current = vueRef(0);
    const { host } = await mountVue(() =>
      h(
        VueSteps,
        { current: current.value },
        {
          default: () => [
            h(VueStep, { title: "A", className: "first" }, { default: () => h("span", { class: "slot-note" }, "备注") }),
            h(VueStep, { title: "B", status: "error" }),
          ],
        }
      )
    );
    let steps = host.querySelectorAll(".wui-step");
    expect(steps[0]).toHaveClass("wui-step--process");
    expect(steps[0].querySelector(".slot-note").textContent).toBe("备注");
    expect(steps[1]).toHaveClass("wui-step--error");
    expect(steps[1].querySelector(".wui-step__indicator").textContent).toBe("×");
    await act(async () => {
      current.value = 1;
      await nextTick();
    });
    steps = host.querySelectorAll(".wui-step");
    expect(steps[0]).toHaveClass("wui-step--finish");
    expect(steps[1]).toHaveClass("wui-step--error");
    expect(steps[1].querySelector(".wui-step__indicator").textContent).toBe("×");
  });
});

describe("Timeline (React + Vue)", () => {
  it("React Timeline exports named only and renders list/listitem with color and label", () => {
    expect(ReactTimelineModule.default).toBeUndefined();
    const { container } = render(
      <ReactTimeline className="extra" data-testid="tl">
        <ReactTimelineItem color="green" label="5 月" className="item-extra" data-x="1">
          内容 A
        </ReactTimelineItem>
        <ReactTimelineItem>无标签</ReactTimelineItem>
      </ReactTimeline>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-timeline", "extra");
    expect(root).toHaveAttribute("role", "list");
    expect(root).toHaveAttribute("data-testid", "tl");
    const items = root.querySelectorAll(".wui-timeline__item");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveClass("wui-timeline__item--green", "item-extra");
    expect(items[0]).toHaveAttribute("role", "listitem");
    expect(items[0]).toHaveAttribute("data-x", "1");
    expect(items[0].querySelector(".wui-timeline__dot")).toHaveAttribute("aria-hidden", "true");
    expect(items[0].querySelector(".wui-timeline__label").textContent).toBe("5 月");
    expect(items[0].querySelector(".wui-timeline__body").textContent).toBe("内容 A");
    expect(items[1]).toHaveClass("wui-timeline__item--blue");
    expect(items[1].querySelector(".wui-timeline__label")).toBeNull();
    expect(items[1].querySelector(".wui-timeline__body").textContent).toBe("无标签");
  });

  it("React TimelineItem forwards rest props and omits label when empty", () => {
    const onClick = vi.fn();
    const { container } = render(
      <ReactTimeline>
        <ReactTimelineItem label="" onClick={onClick}>
          <strong>加粗内容</strong>
        </ReactTimelineItem>
      </ReactTimeline>
    );
    const item = container.querySelector(".wui-timeline__item");
    expect(item.querySelector(".wui-timeline__label")).toBeNull();
    expect(item.querySelector(".wui-timeline__body strong").textContent).toBe("加粗内容");
    fireEvent.click(item);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("Vue Timeline and TimelineItem render list roles, classes, slot, and attrs", async () => {
    const { host } = await mountVue(() =>
      h(
        VueTimeline,
        { class: "extra", className: "cls", "data-testid": "vtl" },
        {
          default: () => [
            h(VueTimelineItem, { color: "red", label: "事故", className: "item-cls", "data-x": "2" }, { default: () => "明细" }),
            h(VueTimelineItem, null, { default: () => "无标签" }),
          ],
        }
      )
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-timeline", "cls", "extra");
    expect(root).toHaveAttribute("role", "list");
    expect(root).toHaveAttribute("data-testid", "vtl");
    const items = root.querySelectorAll(".wui-timeline__item");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveClass("wui-timeline__item--red", "item-cls");
    expect(items[0]).toHaveAttribute("data-x", "2");
    expect(items[0]).toHaveAttribute("role", "listitem");
    expect(items[0].querySelector(".wui-timeline__dot")).toHaveAttribute("aria-hidden", "true");
    expect(items[0].querySelector(".wui-timeline__label").textContent).toBe("事故");
    expect(items[0].querySelector(".wui-timeline__body").textContent).toBe("明细");
    expect(items[1]).toHaveClass("wui-timeline__item--blue");
    expect(items[1].querySelector(".wui-timeline__label")).toBeNull();
    expect(items[1].querySelector(".wui-timeline__body").textContent).toBe("无标签");
  });
});

describe("Upload (React + Vue)", () => {
  it("React Upload has no default export and renders dropzone, hint, and hidden input", () => {
    expect(ReactUploadModule.default).toBeUndefined();
    const { container } = render(<ReactUpload className="extra" data-testid="up" />);
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-upload", "extra");
    expect(root).not.toHaveClass("wui-upload--dragging");
    expect(root).not.toHaveClass("wui-upload--disabled");
    expect(root).toHaveAttribute("data-testid", "up");
    const zone = root.querySelector(".wui-upload__dropzone");
    expect(zone).toHaveAttribute("role", "button");
    expect(zone).toHaveAttribute("tabindex", "0");
    expect(zone).not.toHaveAttribute("aria-disabled");
    expect(zone.querySelector(".wui-upload__hint").textContent).toBe("点击或拖拽文件到此处上传");
    const input = root.querySelector('input[type="file"]');
    expect(input).not.toBeNull();
    expect(input.style.display).toBe("none");
    expect(input.multiple).toBe(false);
    expect(input).not.toHaveAttribute("accept");
    expect(root.querySelector(".wui-upload__list")).toBeNull();
    const clickSpy = vi.spyOn(input, "click").mockImplementation(() => {});
    fireEvent.click(zone);
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it("React Upload filters accept rules, appends or replaces files, formats sizes, and removes files", () => {
    const onUpload = vi.fn();
    const onRemove = vi.fn();
    const filePng = { name: "a.png", type: "application/octet-stream", size: 512 };
    const fileJpg = { name: "photo.jpg", type: "image/jpeg", size: 2048 };
    const fileTxt = { name: "note.txt", type: "text/plain", size: 1500 };
    const { container } = render(<ReactUpload accept=".png,image/*" multiple onUpload={onUpload} onRemove={onRemove} />);
    const input = container.querySelector('input[type="file"]');
    Object.defineProperty(input, "files", { configurable: true, value: [filePng, fileJpg, fileTxt] });
    fireEvent.change(input);
    expect(onUpload).toHaveBeenCalledTimes(1);
    expect(onUpload.mock.calls[0][0]).toEqual([filePng, fileJpg]);
    let items = Array.from(container.querySelectorAll(".wui-upload__file"));
    expect(items).toHaveLength(2);
    expect(items[0].querySelector(".wui-upload__file-name").textContent).toBe("a.png");
    expect(items[0].querySelector(".wui-upload__file-size").textContent).toBe("512 B");
    expect(items[1].querySelector(".wui-upload__file-size").textContent).toBe("2 KB");
    fireEvent.click(items[0].querySelector(".wui-upload__remove"));
    expect(onRemove).toHaveBeenCalledWith(filePng);
    items = Array.from(container.querySelectorAll(".wui-upload__file"));
    expect(items).toHaveLength(1);
    expect(items[0].querySelector(".wui-upload__file-name").textContent).toBe("photo.jpg");
    const fileSecond = { name: "b.png", type: "image/png", size: 1048576 };
    Object.defineProperty(input, "files", { configurable: true, value: [fileSecond] });
    fireEvent.change(input);
    expect(onUpload).toHaveBeenCalledTimes(2);
    items = Array.from(container.querySelectorAll(".wui-upload__file"));
    expect(items).toHaveLength(2);
    expect(items[1].querySelector(".wui-upload__file-size").textContent).toBe("1 MB");

    const singleUpload = vi.fn();
    const single = render(<ReactUpload accept="image/*" onUpload={singleUpload} />);
    const singleInput = single.container.querySelector('input[type="file"]');
    Object.defineProperty(singleInput, "files", { configurable: true, value: [fileJpg] });
    fireEvent.change(singleInput);
    Object.defineProperty(singleInput, "files", { configurable: true, value: [fileSecond] });
    fireEvent.change(singleInput);
    expect(singleUpload).toHaveBeenCalledTimes(2);
    expect(singleUpload.mock.calls[1][0]).toEqual([fileSecond]);
    const singleItems = Array.from(single.container.querySelectorAll(".wui-upload__file"));
    expect(singleItems).toHaveLength(1);
    expect(singleItems[0].querySelector(".wui-upload__file-name").textContent).toBe("b.png");

    const unmatchedUpload = vi.fn();
    const unmatched = render(<ReactUpload accept=".png" onUpload={unmatchedUpload} />);
    const unmatchedInput = unmatched.container.querySelector('input[type="file"]');
    Object.defineProperty(unmatchedInput, "files", { configurable: true, value: [fileTxt] });
    fireEvent.change(unmatchedInput);
    expect(unmatchedUpload).not.toHaveBeenCalled();
    expect(unmatched.container.querySelector(".wui-upload__list")).toBeNull();
  });

  it("React Upload disabled state blocks picker and drop while drag adds dragging class", () => {
    const onUpload = vi.fn();
    const disabledView = render(<ReactUpload disabled onUpload={onUpload} />);
    const disabledRoot = disabledView.container.firstElementChild;
    expect(disabledRoot).toHaveClass("wui-upload--disabled");
    const disabledZone = disabledRoot.querySelector(".wui-upload__dropzone");
    expect(disabledZone).toHaveAttribute("tabindex", "-1");
    expect(disabledZone).toHaveAttribute("aria-disabled", "true");
    const disabledInput = disabledRoot.querySelector('input[type="file"]');
    expect(disabledInput).toBeDisabled();
    const disabledClick = vi.spyOn(disabledInput, "click").mockImplementation(() => {});
    fireEvent.click(disabledZone);
    fireEvent.keyDown(disabledZone, { key: "Enter" });
    expect(disabledClick).not.toHaveBeenCalled();
    fireDrop(disabledZone, [{ name: "x.png", type: "image/png", size: 10 }]);
    expect(onUpload).not.toHaveBeenCalled();
    expect(disabledRoot.querySelector(".wui-upload__list")).toBeNull();

    const activeUpload = vi.fn();
    const activeView = render(<ReactUpload onUpload={activeUpload} />);
    const activeRoot = activeView.container.firstElementChild;
    const activeZone = activeRoot.querySelector(".wui-upload__dropzone");
    const file = { name: "drag.png", type: "image/png", size: 10 };
    fireEvent.dragOver(activeZone);
    expect(activeRoot).toHaveClass("wui-upload--dragging");
    fireEvent.dragLeave(activeZone);
    expect(activeRoot).not.toHaveClass("wui-upload--dragging");
    fireEvent.dragOver(activeZone);
    fireDrop(activeZone, [file]);
    expect(activeRoot).not.toHaveClass("wui-upload--dragging");
    expect(activeUpload).toHaveBeenCalledWith([file]);
    expect(activeRoot.querySelector(".wui-upload__list")).not.toBeNull();
  });

  it("React Upload keyboard Enter/Space opens picker and custom children replace hint", () => {
    const { container } = render(<ReactUpload />);
    const root = container.firstElementChild;
    const zone = root.querySelector(".wui-upload__dropzone");
    const input = root.querySelector('input[type="file"]');
    const clickSpy = vi.spyOn(input, "click").mockImplementation(() => {});
    expect(fireEvent.keyDown(zone, { key: "Enter" })).toBe(false);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(fireEvent.keyDown(zone, { key: " " })).toBe(false);
    expect(clickSpy).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(zone, { key: "a" });
    expect(clickSpy).toHaveBeenCalledTimes(2);

    const custom = render(
      <ReactUpload>
        <strong>自定义上传区</strong>
      </ReactUpload>
    );
    const customZone = custom.container.querySelector(".wui-upload__dropzone");
    expect(custom.container.querySelector(".wui-upload__hint")).toBeNull();
    expect(customZone.querySelector("strong").textContent).toBe("自定义上传区");
  });

  it("Vue Upload renders hint fallback, accepts files via change, and emits upload/remove", async () => {
    const onUpload = vi.fn();
    const onRemove = vi.fn();
    const { host } = await mountVue(() =>
      h(VueUpload, {
        accept: ".png,image/*",
        multiple: true,
        class: "extra",
        className: "cls",
        "data-testid": "vup",
        onUpload,
        onRemove,
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-upload", "cls", "extra");
    expect(root).toHaveAttribute("data-testid", "vup");
    const zone = root.querySelector(".wui-upload__dropzone");
    expect(zone.textContent).toBe("点击或拖拽文件到此处上传");
    expect(zone.querySelector(".wui-upload__hint")).toBeNull();
    expect(zone).toHaveAttribute("role", "button");
    expect(zone).toHaveAttribute("tabindex", "0");
    const input = root.querySelector('input[type="file"]');
    expect(input).toHaveAttribute("accept", ".png,image/*");
    expect(input.multiple).toBe(true);
    const filePng = { name: "a.png", type: "image/png", size: 512 };
    const fileJpg = { name: "b.jpg", type: "image/jpeg", size: 2048 };
    const fileTxt = { name: "c.txt", type: "text/plain", size: 5 };
    await act(async () => {
      Object.defineProperty(input, "files", { configurable: true, value: [filePng, fileTxt] });
      input.dispatchEvent(new Event("change", { bubbles: true }));
      await nextTick();
    });
    expect(onUpload).toHaveBeenCalledTimes(1);
    expect(onUpload.mock.calls[0][0]).toEqual([filePng]);
    await act(async () => {
      Object.defineProperty(input, "files", { configurable: true, value: [fileJpg] });
      input.dispatchEvent(new Event("change", { bubbles: true }));
      await nextTick();
    });
    expect(onUpload).toHaveBeenCalledTimes(2);
    const items = Array.from(root.querySelectorAll(".wui-upload__file"));
    expect(items).toHaveLength(2);
    expect(items[0].querySelector(".wui-upload__file-name").textContent).toBe("a.png");
    expect(items[1].querySelector(".wui-upload__file-size").textContent).toBe("2 KB");
    await clickVue(items[0].querySelector(".wui-upload__remove"));
    expect(onRemove).toHaveBeenCalledWith(filePng);
    expect(root.querySelectorAll(".wui-upload__file")).toHaveLength(1);
  });

  it("Vue Upload drag/drop toggles dragging, supports custom slot, and forwards attrs", async () => {
    const onUpload = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueUpload,
        { onUpload, class: "extra" },
        { default: () => h("strong", null, "自定义上传区") }
      )
    );
    const root = host.firstElementChild;
    const zone = root.querySelector(".wui-upload__dropzone");
    expect(root).toHaveClass("wui-upload", "extra");
    expect(zone.querySelector("strong").textContent).toBe("自定义上传区");
    expect(zone.textContent).not.toContain("点击或拖拽");
    await act(async () => {
      zone.dispatchEvent(new Event("dragover", { bubbles: true, cancelable: true }));
      await nextTick();
    });
    expect(root).toHaveClass("wui-upload--dragging");
    await act(async () => {
      zone.dispatchEvent(new Event("dragleave", { bubbles: true }));
      await nextTick();
    });
    expect(root).not.toHaveClass("wui-upload--dragging");
    await act(async () => {
      zone.dispatchEvent(new Event("dragover", { bubbles: true, cancelable: true }));
      await nextTick();
    });
    const file = { name: "drop.png", type: "image/png", size: 10 };
    await act(async () => {
      const event = new Event("drop", { bubbles: true, cancelable: true });
      Object.defineProperty(event, "dataTransfer", { value: { files: [file] } });
      zone.dispatchEvent(event);
      await nextTick();
    });
    expect(root).not.toHaveClass("wui-upload--dragging");
    expect(onUpload).toHaveBeenCalledWith([file]);

    const disabledUpload = vi.fn();
    const disabledMount = await mountVue(() => h(VueUpload, { disabled: true, onUpload: disabledUpload }));
    const disabledRoot = disabledMount.host.firstElementChild;
    expect(disabledRoot).toHaveClass("wui-upload--disabled");
    const disabledZone = disabledRoot.querySelector(".wui-upload__dropzone");
    expect(disabledZone).toHaveAttribute("tabindex", "-1");
    expect(disabledZone).toHaveAttribute("aria-disabled", "true");
    const disabledInput = disabledRoot.querySelector('input[type="file"]');
    const clickSpy = vi.spyOn(disabledInput, "click").mockImplementation(() => {});
    await clickVue(disabledZone);
    expect(clickSpy).not.toHaveBeenCalled();
    await act(async () => {
      const event = new Event("drop", { bubbles: true, cancelable: true });
      Object.defineProperty(event, "dataTransfer", { value: { files: [{ name: "x.png", type: "image/png", size: 1 }] } });
      disabledZone.dispatchEvent(event);
      await nextTick();
    });
    expect(disabledUpload).not.toHaveBeenCalled();
  });
});

describe("DatePicker & RangePicker (React + Vue)", () => {
  it("React DatePicker exports default and RangePicker, opens panel, selects day, and emits date plus formatted text", () => {
    expect(ReactDatePickerDefault).toBe(ReactDatePicker);
    expect(typeof ReactRangePicker).toBe("function");
    const onChange = vi.fn();
    const { container } = render(
      <ReactDatePicker defaultValue={new Date(2026, 4, 15)} onChange={onChange} className="extra" data-testid="dp" />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-date-picker", "extra");
    expect(root).toHaveAttribute("data-testid", "dp");
    const input = root.querySelector("input");
    expect(input.readOnly).toBe(true);
    expect(input.value).toBe("2026-05-15");
    expect(input).toHaveAttribute("aria-haspopup", "dialog");
    expect(input).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    const panel = root.querySelector(".wui-date-picker__panel");
    expect(panel).not.toBeNull();
    expect(panel).toHaveAttribute("role", "dialog");
    expect(panel).toHaveAttribute("aria-label", "日期选择器");
    expect(panel).toHaveAttribute("aria-modal", "false");
    expect(input).toHaveAttribute("aria-controls", panel.id);
    expect(panel.querySelector(".wui-date-picker__header-title").textContent).toBe("2026年 5月");
    const grid = panel.querySelector('[role="grid"]');
    expect(grid).not.toBeNull();
    expect(grid.querySelectorAll('[role="columnheader"]')).toHaveLength(7);
    const day20 = dayCell(panel, "2026-05-20");
    expect(day20).not.toBeNull();
    fireEvent.click(day20);
    expect(onChange).toHaveBeenCalledTimes(1);
    const [dateArg, textArg] = onChange.mock.calls[0];
    expect(dateArg).toBeInstanceOf(Date);
    expect([dateArg.getFullYear(), dateArg.getMonth(), dateArg.getDate()]).toEqual([2026, 4, 20]);
    expect(textArg).toBe("2026-05-20");
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();
    expect(input.value).toBe("2026-05-20");
  });

  it("React DatePicker controlled value does not self-update, supports format, disabledDate, and clear", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <ReactDatePicker
        value={new Date(2026, 4, 15)}
        onChange={onChange}
        format="YYYY/MM/DD"
        disabledDate={(date) => date.getDate() === 10}
      />
    );
    const root = container.firstElementChild;
    const input = root.querySelector("input");
    expect(input.value).toBe("2026/05/15");
    const clearBtn = root.querySelector(".wui-date-picker__clear");
    expect(clearBtn).not.toBeNull();
    expect(clearBtn).toHaveAttribute("aria-label", "清除日期");
    fireEvent.click(clearBtn);
    expect(onChange).toHaveBeenCalledWith(null, "");
    expect(input.value).toBe("2026/05/15");
    onChange.mockClear();
    fireEvent.click(input);
    const disabledDay = dayCell(root, "2026/05/10");
    expect(disabledDay).toBeDisabled();
    expect(disabledDay).toHaveClass("wui-date-picker__day--disabled");
    const selectedDay = dayCell(root, "2026/05/15");
    expect(selectedDay).toHaveClass("wui-date-picker__day--selected");
    expect(selectedDay).toHaveAttribute("aria-selected", "true");
    fireEvent.click(disabledDay);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(dayCell(root, "2026/05/16"));
    expect(onChange).toHaveBeenCalledTimes(1);
    const [dateArg, textArg] = onChange.mock.calls[0];
    expect([dateArg.getFullYear(), dateArg.getMonth(), dateArg.getDate()]).toEqual([2026, 4, 16]);
    expect(textArg).toBe("2026/05/16");
    expect(input.value).toBe("2026/05/15");
    rerender(
      <ReactDatePicker
        value={new Date(2026, 5, 1)}
        onChange={onChange}
        format="YYYY/MM/DD"
        disabledDate={(date) => date.getDate() === 10}
      />
    );
    expect(input.value).toBe("2026/06/01");
    fireEvent.click(input);
    expect(root.querySelector(".wui-date-picker__header-title").textContent).toBe("2026年 6月");
    rerender(
      <ReactDatePicker value={null} onChange={onChange} format="YYYY/MM/DD" disabledDate={(date) => date.getDate() === 10} />
    );
    expect(input.value).toBe("");
    expect(input).toHaveClass("wui-date-picker__input--placeholder");
    expect(root.querySelector(".wui-date-picker__clear")).toBeNull();
  });

  it("React DatePicker keyboard navigation, view switching, presets, Escape, and outside close", () => {
    const onChange = vi.fn();
    const presets = [{ label: "五一", value: () => new Date(2026, 4, 1) }];
    const { container } = render(
      <ReactDatePicker defaultValue={new Date(2026, 4, 15)} presets={presets} onChange={onChange} />
    );
    const root = container.firstElementChild;
    const input = root.querySelector("input");
    fireEvent.click(input);
    const presetBtn = findButtonByText(root, "五一");
    expect(presetBtn).not.toBeNull();
    fireEvent.click(presetBtn);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][1]).toBe("2026-05-01");
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();
    expect(input.value).toBe("2026-05-01");

    fireEvent.click(input);
    const monthViewBtn = findButtonByText(root, "月");
    expect(monthViewBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(monthViewBtn);
    expect(monthViewBtn).toHaveAttribute("aria-pressed", "true");
    expect(root.querySelector(".wui-date-picker__header-title").textContent).toBe("2026年");
    expect(root.querySelectorAll(".wui-date-picker__month")).toHaveLength(12);
    fireEvent.click(findButtonByText(root, "6月"));
    expect(root.querySelector(".wui-date-picker__header-title").textContent).toBe("2026年 6月");
    fireEvent.click(findButtonByText(root, "年"));
    expect(root.querySelectorAll(".wui-date-picker__year")).toHaveLength(12);
    fireEvent.click(findButtonByText(root, "2027"));
    expect(root.querySelector(".wui-date-picker__header-title").textContent).toBe("2027年");
    fireEvent.click(findButtonByText(root, "1月"));
    expect(root.querySelector(".wui-date-picker__header-title").textContent).toBe("2027年 1月");

    const kb = render(<ReactDatePicker defaultValue={new Date(2026, 4, 15)} />);
    const kbRoot = kb.container.firstElementChild;
    const kbInput = kbRoot.querySelector("input");
    fireEvent.click(kbInput);
    let days = kbRoot.querySelector(".wui-date-picker__days");
    expect(dayCell(kbRoot, "2026-05-15")).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(days, { key: "ArrowRight" });
    expect(dayCell(kbRoot, "2026-05-16")).toHaveAttribute("tabindex", "0");
    expect(dayCell(kbRoot, "2026-05-15")).toHaveAttribute("tabindex", "-1");
    days = kbRoot.querySelector(".wui-date-picker__days");
    fireEvent.keyDown(days, { key: "PageDown" });
    expect(kbRoot.querySelector(".wui-date-picker__header-title").textContent).toBe("2026年 6月");
    expect(dayCell(kbRoot, "2026-06-16")).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(kbRoot.querySelector(".wui-date-picker__panel")).toBeNull();
    expect(document.activeElement).toBe(kbInput);
    fireEvent.click(kbInput);
    expect(kbRoot.querySelector(".wui-date-picker__panel")).not.toBeNull();
    fireEvent.mouseDown(document.body);
    expect(kbRoot.querySelector(".wui-date-picker__panel")).toBeNull();
  });

  it("React RangePicker selects range across two clicks, normalizes reversed order, and clears", () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactRangePicker
        defaultValue={[new Date(2026, 4, 10), new Date(2026, 4, 20)]}
        onChange={onChange}
        className="rng"
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-date-picker", "wui-date-picker--range", "rng");
    let inputs = root.querySelectorAll("input");
    expect(inputs).toHaveLength(2);
    expect(inputs[0].value).toBe("2026-05-10");
    expect(inputs[1].value).toBe("2026-05-20");
    expect(inputs[1].placeholder).toBe("结束日期");
    const separator = root.querySelector(".wui-date-picker__separator");
    expect(separator.textContent).toBe(" ~ ");
    expect(separator).toHaveAttribute("aria-hidden", "true");
    const clearBtn = root.querySelector(".wui-date-picker__clear");
    expect(clearBtn).not.toBeNull();
    expect(clearBtn).toHaveAttribute("aria-label", "清除日期范围");
    fireEvent.click(clearBtn);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([null, null]);
    expect(onChange.mock.calls[0][1]).toEqual(["", ""]);
    expect(inputs[0].value).toBe("");
    expect(inputs[1].value).toBe("");
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();

    const onChange2 = vi.fn();
    const pick = render(<ReactRangePicker defaultValue={[new Date(2026, 4, 10), null]} onChange={onChange2} />);
    const pickRoot = pick.container.firstElementChild;
    inputs = pickRoot.querySelectorAll("input");
    expect(inputs[1]).toHaveClass("wui-date-picker__input--placeholder");
    fireEvent.click(inputs[0]);
    const panel = pickRoot.querySelector(".wui-date-picker__panel");
    expect(panel).not.toBeNull();
    expect(panel).toHaveAttribute("aria-label", "日期范围选择器");
    expect(panel).toHaveClass("wui-date-picker__panel--range");
    fireEvent.click(dayCell(pickRoot, "2026-05-20"));
    expect(onChange2).not.toHaveBeenCalled();
    expect(pickRoot.querySelector(".wui-date-picker__panel")).not.toBeNull();
    expect(inputs[0].value).toBe("2026-05-20");
    expect(dayCell(pickRoot, "2026-05-20")).toHaveClass("wui-date-picker__day--range-start");
    expect(dayCell(pickRoot, "2026-05-20")).toHaveAttribute("aria-selected", "true");
    fireEvent.click(dayCell(pickRoot, "2026-05-12"));
    expect(onChange2).toHaveBeenCalledTimes(1);
    const [datesArg, formattedArg] = onChange2.mock.calls[0];
    expect(datesArg).toHaveLength(2);
    expect([datesArg[0].getDate(), datesArg[1].getDate()]).toEqual([12, 20]);
    expect(formattedArg).toEqual(["2026-05-12", "2026-05-20"]);
    expect(pickRoot.querySelector(".wui-date-picker__panel")).toBeNull();
    expect(inputs[0].value).toBe("2026-05-12");
    expect(inputs[1].value).toBe("2026-05-20");
  });

  it("React RangePicker presets, today, pending start classes, and Escape close", () => {
    const onChange = vi.fn();
    const presets = [{ label: "本周", value: () => [new Date(2026, 4, 4), new Date(2026, 4, 10)] }];
    const { container } = render(
      <ReactRangePicker
        defaultValue={[new Date(2026, 4, 10), null]}
        presets={presets}
        onChange={onChange}
      />
    );
    const root = container.firstElementChild;
    const inputs = root.querySelectorAll("input");
    fireEvent.click(inputs[0]);
    fireEvent.click(findButtonByText(root, "本周"));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][1]).toEqual(["2026-05-04", "2026-05-10"]);
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();
    expect(inputs[0].value).toBe("2026-05-04");
    expect(inputs[1].value).toBe("2026-05-10");

    fireEvent.click(inputs[0]);
    const todayBtn = findButtonByText(root, "今天");
    expect(todayBtn).not.toBeDisabled();
    fireEvent.click(todayBtn);
    const todayText = formatToday();
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange.mock.calls[1][1]).toEqual([todayText, todayText]);
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();

    fireEvent.click(inputs[0]);
    fireEvent.click(findButtonByText(root, "清除"));
    expect(onChange).toHaveBeenLastCalledWith([null, null], ["", ""]);
    expect(inputs[0].value).toBe("");

    fireEvent.click(inputs[0]);
    expect(root.querySelector(".wui-date-picker__panel")).not.toBeNull();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();
    expect(document.activeElement).toBe(inputs[0]);
  });

  it("Vue DatePicker mounts defaultValue, selects day emitting update:modelValue/change, and clears", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueDatePicker, {
        defaultValue: new Date(2026, 4, 15),
        class: "extra",
        className: "cls",
        "data-testid": "vdp",
        "onUpdate:modelValue": onUpdate,
        onChange,
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-date-picker", "cls", "extra");
    expect(root).toHaveAttribute("data-testid", "vdp");
    const input = root.querySelector("input");
    expect(input.readOnly).toBe(true);
    expect(input.value).toBe("2026-05-15");
    await clickVue(input);
    const panel = root.querySelector(".wui-date-picker__panel");
    expect(panel).not.toBeNull();
    expect(panel).toHaveAttribute("role", "dialog");
    expect(panel).toHaveAttribute("aria-label", "日期选择器");
    expect(panel.querySelector(".wui-date-picker__header-title").textContent).toBe("2026年 5月");
    await clickVue(dayCell(root, "2026-05-20"));
    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
    const dateArg = onUpdate.mock.calls[0][0];
    expect(dateArg).toBeInstanceOf(Date);
    expect([dateArg.getFullYear(), dateArg.getMonth(), dateArg.getDate()]).toEqual([2026, 4, 20]);
    expect(onUpdate.mock.calls[0]).toHaveLength(1);
    expect(onChange.mock.calls[0]).toHaveLength(1);
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();
    expect(input.value).toBe("2026-05-20");
    const clearBtn = root.querySelector(".wui-date-picker__clear");
    expect(clearBtn).not.toBeNull();
    expect(clearBtn).toHaveAttribute("aria-label", "清除日期");
    await clickVue(clearBtn);
    expect(onUpdate.mock.calls.at(-1)[0]).toBeNull();
    expect(onChange.mock.calls.at(-1)[0]).toBeNull();
    expect(input.value).toBe("");
    expect(input).toHaveClass("wui-date-picker__input--placeholder");
  });

  it("Vue DatePicker keyboard grid, view switch, presets, disabledDate, Escape, and attrs", async () => {
    const onChange = vi.fn();
    const presets = [{ label: "元旦", value: () => new Date(2026, 0, 1) }];
    const { host } = await mountVue(() =>
      h(VueDatePicker, {
        defaultValue: new Date(2026, 4, 15),
        format: "YYYY/MM/DD",
        presets,
        disabledDate: (date) => date.getDate() === 10,
        onChange,
        class: "extra",
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-date-picker", "extra");
    const input = root.querySelector("input");
    expect(input.value).toBe("2026/05/15");
    await clickVue(input);
    expect(dayCell(root, "2026/05/10")).toBeDisabled();
    expect(dayCell(root, "2026/05/10")).toHaveClass("wui-date-picker__day--disabled");
    expect(dayCell(root, "2026/05/15")).toHaveClass("wui-date-picker__day--selected");
    const days = root.querySelector(".wui-date-picker__days");
    await keydownVue(days, "ArrowRight");
    await flush();
    expect(dayCell(root, "2026/05/16")).toHaveAttribute("tabindex", "0");
    expect(dayCell(root, "2026/05/15")).toHaveAttribute("tabindex", "-1");
    await keydownVue(root.querySelector(".wui-date-picker__days"), "PageDown");
    await flush();
    expect(root.querySelector(".wui-date-picker__header-title").textContent).toBe("2026年 6月");
    expect(dayCell(root, "2026/06/16")).toHaveAttribute("tabindex", "0");
    await clickVue(findButtonByText(root, "月"));
    expect(root.querySelectorAll(".wui-date-picker__month")).toHaveLength(12);
    await clickVue(findButtonByText(root, "6月"));
    expect(root.querySelector(".wui-date-picker__header-title").textContent).toBe("2026年 6月");
    await clickVue(findButtonByText(root, "元旦"));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBeInstanceOf(Date);
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();
    expect(input.value).toBe("2026/01/01");
    await clickVue(input);
    expect(root.querySelector(".wui-date-picker__panel")).not.toBeNull();
    await keydownVue(document, "Escape");
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();
    expect(document.activeElement).toBe(input);
    await clickVue(input);
    expect(root.querySelector(".wui-date-picker__panel")).not.toBeNull();
    await act(async () => {
      fireMousedown(document.body);
      await nextTick();
    });
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();
  });

  it("Vue RangePicker selects ordered range, emits arrays, and supports presets/today/clear", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const presets = [{ label: "整周", value: () => [new Date(2026, 4, 4), new Date(2026, 4, 10)] }];
    const { host } = await mountVue(() =>
      h(VueRangePicker, {
        defaultValue: [new Date(2026, 4, 10), null],
        class: "rng",
        className: "cls",
        presets,
        "onUpdate:modelValue": onUpdate,
        onChange,
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-date-picker", "wui-date-picker--range", "cls", "rng");
    const inputs = root.querySelectorAll("input");
    expect(inputs).toHaveLength(2);
    expect(inputs[0].value).toBe("2026-05-10");
    expect(inputs[1].value).toBe("");
    expect(inputs[1]).toHaveClass("wui-date-picker__input--placeholder");
    await clickVue(inputs[0]);
    const panel = root.querySelector(".wui-date-picker__panel");
    expect(panel).not.toBeNull();
    expect(panel).toHaveAttribute("aria-label", "日期范围选择器");
    expect(panel).toHaveClass("wui-date-picker__panel--range");
    await clickVue(dayCell(root, "2026-05-20"));
    expect(onUpdate).not.toHaveBeenCalled();
    expect(root.querySelector(".wui-date-picker__panel")).not.toBeNull();
    expect(inputs[0].value).toBe("2026-05-20");
    expect(dayCell(root, "2026-05-20")).toHaveClass("wui-date-picker__day--range-start");
    await clickVue(dayCell(root, "2026-05-12"));
    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
    const emittedRange = onUpdate.mock.calls[0][0];
    expect(emittedRange).toHaveLength(2);
    expect([emittedRange[0].getDate(), emittedRange[1].getDate()]).toEqual([12, 20]);
    expect(onUpdate.mock.calls[0]).toHaveLength(1);
    expect(onChange.mock.calls[0]).toHaveLength(1);
    expect(onChange.mock.calls[0][0]).toBe(emittedRange);
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();
    expect(inputs[0].value).toBe("2026-05-12");
    expect(inputs[1].value).toBe("2026-05-20");
    const clearBtn = root.querySelector(".wui-date-picker__clear");
    expect(clearBtn).toHaveAttribute("aria-label", "清除日期范围");
    await clickVue(clearBtn);
    expect(onUpdate.mock.calls.at(-1)[0]).toEqual([null, null]);
    expect(inputs[0].value).toBe("");

    await clickVue(inputs[0]);
    await clickVue(findButtonByText(root, "整周"));
    expect(onUpdate.mock.calls.at(-1)[0][0].getDate()).toBe(4);
    expect(onUpdate.mock.calls.at(-1)[0][1].getDate()).toBe(10);
    expect(inputs[0].value).toBe("2026-05-04");
    expect(inputs[1].value).toBe("2026-05-10");
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();

    await clickVue(inputs[0]);
    await clickVue(findButtonByText(root, "今天"));
    const todayText = formatToday();
    const todayRange = onUpdate.mock.calls.at(-1)[0];
    expect(todayRange).toHaveLength(2);
    expect(todayRange[0].getDate()).toBe(todayRange[1].getDate());
    expect(inputs[0].value).toBe(todayText);
    expect(inputs[1].value).toBe(todayText);
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();

    await clickVue(inputs[0]);
    await keydownVue(document, "Escape");
    expect(root.querySelector(".wui-date-picker__panel")).toBeNull();
    expect(document.activeElement).toBe(inputs[0]);
  });
});

describe("Anchor (React + Vue)", () => {
  it("React Anchor exports default and named, renders nav entries/sublinks, and forwards rest and className", () => {
    expect(ReactAnchorDefault).toBe(ReactAnchor);
    const { container } = render(
      <ReactAnchor
        items={ANCHOR_ITEMS}
        direction="horizontal"
        className="extra"
        data-testid="anchor"
        style={{ color: "red" }}
      />
    );
    const nav = container.firstElementChild;
    expect(nav.tagName).toBe("NAV");
    expect(nav).toHaveClass("wui-anchor", "wui-anchor--horizontal", "extra");
    expect(nav).toHaveAttribute("role", "navigation");
    expect(nav).toHaveAttribute("aria-label", "页面锚点导航");
    expect(nav).toHaveAttribute("data-testid", "anchor");
    expect(nav.style.color).toBe("red");
    const indicator = nav.querySelector(".wui-anchor__indicator");
    expect(indicator).not.toBeNull();
    expect(indicator).toHaveAttribute("aria-hidden", "true");
    const entries = nav.querySelectorAll(".wui-anchor__entry");
    expect(entries).toHaveLength(2);
    const links = nav.querySelectorAll("a");
    expect(links).toHaveLength(4);
    expect(links[0]).toHaveAttribute("href", "#intro");
    expect(links[0]).toHaveClass("wui-anchor__link--active");
    expect(links[0]).toHaveAttribute("aria-current", "location");
    expect(links[1]).toHaveAttribute("href", "#api");
    expect(links[1]).not.toHaveAttribute("aria-current");
    expect(links[2]).toHaveAttribute("href", "#props");
    expect(links[3]).toHaveAttribute("href", "#events");
    expect(entries[1].querySelector(".wui-anchor__sub")).not.toBeNull();
    const affix = render(<ReactAnchor items={ANCHOR_ITEMS} affix offsetTop={24} className="affixed" />);
    const affixNav = affix.container.firstElementChild;
    expect(affixNav).toHaveClass("wui-anchor--affix");
    expect(affixNav.style.top).toBe("24px");
  });

  it("React Anchor click emits item/event, scrolls target with offset margin, and updates active link", () => {
    const onClick = vi.fn();
    const target = appendTarget("events");
    const scrollSpy = vi.fn();
    target.scrollIntoView = scrollSpy;
    const { container } = render(
      <ReactAnchor items={ANCHOR_ITEMS} targetOffset={24} onClick={onClick} />
    );
    const nav = container.firstElementChild;
    setRect(nav, { top: 0, left: 0, width: 200, height: 300 });
    const links = nav.querySelectorAll("a");
    const childLink = links[3];
    setRect(childLink, { top: 60, left: 0, width: 100, height: 30 });
    fireEvent.click(childLink);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0]).toBe(ANCHOR_ITEMS[1].children[1]);
    expect(onClick.mock.calls[0][1]).toBeTruthy();
    expect(target.style.scrollMarginTop).toBe("24px");
    expect(scrollSpy).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    expect(childLink).toHaveClass("wui-anchor__link--active");
    expect(childLink).toHaveAttribute("aria-current", "location");
    expect(links[0]).not.toHaveClass("wui-anchor__link--active");
    expect(links[0]).not.toHaveAttribute("aria-current");
  });

  it("React Anchor computes active key from scroll container and getCurrentAnchor with rAF and indicator styles", () => {
    const containerEl = document.createElement("div");
    containerEl.setAttribute("data-e4b-target", "");
    document.body.append(containerEl);
    setRect(containerEl, { top: 0, left: 0, width: 300, height: 400 });
    const introTarget = appendTarget("intro");
    const apiTarget = appendTarget("api");
    const propsTarget = appendTarget("props");
    const eventsTarget = appendTarget("events");
    setRect(introTarget, { top: 100, left: 0, width: 100, height: 100 });
    setRect(apiTarget, { top: 300, left: 0, width: 100, height: 100 });
    setRect(propsTarget, { top: 320, left: 0, width: 100, height: 100 });
    setRect(eventsTarget, { top: 360, left: 0, width: 100, height: 100 });
    const { container } = render(<ReactAnchor items={ANCHOR_ITEMS} container={containerEl} bounds={5} />);
    const nav = container.firstElementChild;
    const links = nav.querySelectorAll("a");
    setRect(nav, { top: 0, left: 0, width: 200, height: 300 });
    setRect(links[0], { top: 10, left: 0, width: 100, height: 30 });
    setRect(links[1], { top: 50, left: 0, width: 100, height: 30 });
    setRect(links[2], { top: 80, left: 0, width: 100, height: 30 });
    setRect(links[3], { top: 110, left: 0, width: 100, height: 30 });
    containerEl.scrollTop = 0;
    runRaf();
    expect(links[0]).toHaveClass("wui-anchor__link--active");
    containerEl.scrollTop = 300;
    act(() => {
      containerEl.dispatchEvent(new Event("scroll"));
      flushRaf();
    });
    expect(links[1]).toHaveClass("wui-anchor__link--active");
    expect(links[1]).toHaveAttribute("aria-current", "location");
    expect(links[2]).not.toHaveClass("wui-anchor__link--active");
    expect(nav.querySelector(".wui-anchor__indicator").style.top).toBe("50px");
    expect(nav.querySelector(".wui-anchor__indicator").style.height).toBe("30px");

    const custom = render(
      <ReactAnchor items={ANCHOR_ITEMS} getCurrentAnchor={() => "events"} direction="horizontal" />
    );
    const customNav = custom.container.firstElementChild;
    const customLinks = customNav.querySelectorAll("a");
    setRect(customNav, { top: 0, left: 0, width: 300, height: 200 });
    setRect(customLinks[3], { top: 0, left: 40, width: 90, height: 30 });
    runRaf();
    expect(customLinks[3]).toHaveClass("wui-anchor__link--active");
    const customIndicator = customNav.querySelector(".wui-anchor__indicator");
    expect(customIndicator.style.left).toBe("40px");
    expect(customIndicator.style.width).toBe("90px");
  });

  it("React Anchor affix applies top style and horizontal direction uses left/width indicator", () => {
    const { container } = render(
      <ReactAnchor
        items={ANCHOR_ITEMS}
        affix
        offsetTop={32}
        direction="horizontal"
        style={{ color: "blue" }}
        getCurrentAnchor={() => "intro"}
      />
    );
    const nav = container.firstElementChild;
    expect(nav).toHaveClass("wui-anchor--horizontal", "wui-anchor--affix");
    expect(nav.style.top).toBe("32px");
    expect(nav.style.color).toBe("blue");
    const links = nav.querySelectorAll("a");
    setRect(nav, { top: 0, left: 0, width: 300, height: 200 });
    setRect(links[0], { top: 0, left: 24, width: 64, height: 30 });
    runRaf();
    const indicator = nav.querySelector(".wui-anchor__indicator");
    expect(indicator.style.left).toBe("24px");
    expect(indicator.style.width).toBe("64px");
    expect(links[0]).toHaveClass("wui-anchor__link--active");
    expect(links[0]).toHaveAttribute("aria-current", "location");
  });

  it("Vue Anchor renders entries/sublinks, emits click, scrolls target, and merges attrs", async () => {
    const onAnchorClick = vi.fn();
    const target = appendTarget("events");
    const scrollSpy = vi.fn();
    target.scrollIntoView = scrollSpy;
    const { host } = await mountVue(() =>
      h(VueAnchor, {
        items: ANCHOR_ITEMS,
        targetOffset: 16,
        class: "extra",
        className: "cls",
        style: { color: "red" },
        "data-testid": "vanchor",
        onClick: onAnchorClick,
      })
    );
    const nav = host.firstElementChild;
    expect(nav.tagName).toBe("NAV");
    expect(nav).toHaveClass("wui-anchor", "wui-anchor--vertical", "cls", "extra");
    expect(nav).toHaveAttribute("role", "navigation");
    expect(nav).toHaveAttribute("aria-label", "页面锚点导航");
    expect(nav).toHaveAttribute("data-testid", "vanchor");
    expect(nav.style.color).toBe("red");
    const links = nav.querySelectorAll("a");
    expect(links).toHaveLength(4);
    expect(links[0]).toHaveClass("wui-anchor__link--active");
    expect(links[0]).toHaveAttribute("aria-current", "location");
    expect(links[3]).toHaveAttribute("href", "#events");
    await clickVue(links[3]);
    expect(onAnchorClick).toHaveBeenCalledTimes(1);
    expect(onAnchorClick.mock.calls[0][0]).toBe(ANCHOR_ITEMS[1].children[1]);
    expect(onAnchorClick.mock.calls[0][1]).toBeTruthy();
    expect(target.style.scrollMarginTop).toBe("16px");
    expect(scrollSpy).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    await flush();
    expect(links[3]).toHaveClass("wui-anchor__link--active");
    expect(links[3]).toHaveAttribute("aria-current", "location");
    expect(links[0]).not.toHaveClass("wui-anchor__link--active");
  });

  it("Vue Anchor computes active key on scroll, supports getCurrentAnchor, affix style, and preserves active item on items watch", async () => {
    const containerEl = document.createElement("div");
    containerEl.setAttribute("data-e4b-target", "");
    document.body.append(containerEl);
    setRect(containerEl, { top: 0, left: 0, width: 300, height: 400 });
    const introTarget = appendTarget("intro");
    const apiTarget = appendTarget("api");
    setRect(introTarget, { top: 100, left: 0, width: 100, height: 100 });
    setRect(apiTarget, { top: 300, left: 0, width: 100, height: 100 });
    const { host } = await mountVue(() =>
      h(VueAnchor, { items: ANCHOR_ITEMS, container: containerEl, bounds: 5 })
    );
    const nav = host.firstElementChild;
    const links = nav.querySelectorAll("a");
    setRect(nav, { top: 0, left: 0, width: 200, height: 300 });
    setRect(links[0], { top: 10, left: 0, width: 100, height: 30 });
    setRect(links[1], { top: 50, left: 0, width: 100, height: 30 });
    setRect(links[2], { top: 80, left: 0, width: 100, height: 30 });
    await act(async () => {
      flushRaf();
      await nextTick();
    });
    expect(links[0]).toHaveClass("wui-anchor__link--active");
    containerEl.scrollTop = 300;
    await act(async () => {
      containerEl.dispatchEvent(new Event("scroll"));
      flushRaf();
      await nextTick();
      await nextTick();
    });
    expect(links[1]).toHaveClass("wui-anchor__link--active");
    expect(links[2]).not.toHaveClass("wui-anchor__link--active");
    expect(nav.querySelector(".wui-anchor__indicator").style.top).toBe("50px");
    expect(nav.querySelector(".wui-anchor__indicator").style.height).toBe("30px");

    const itemsRef = vueRef(ANCHOR_ITEMS);
    const custom = await mountVue(() =>
      h(VueAnchor, {
        items: itemsRef.value,
        affix: true,
        offsetTop: 30,
        direction: "horizontal",
        style: { color: "green" },
        getCurrentAnchor: () => "events",
      })
    );
    const customNav = custom.host.firstElementChild;
    const customLinks = customNav.querySelectorAll("a");
    setRect(customNav, { top: 0, left: 0, width: 300, height: 200 });
    setRect(customLinks[3], { top: 0, left: 40, width: 90, height: 30 });
    await act(async () => {
      flushRaf();
      await nextTick();
      await nextTick();
    });
    expect(customNav).toHaveClass("wui-anchor--affix", "wui-anchor--horizontal");
    expect(customNav.style.top).toBe("30px");
    expect(customNav.style.color).toBe("green");
    expect(customLinks[3]).toHaveClass("wui-anchor__link--active");
    expect(customNav.querySelector(".wui-anchor__indicator").style.left).toBe("40px");
    expect(customNav.querySelector(".wui-anchor__indicator").style.width).toBe("90px");
    await act(async () => {
      itemsRef.value = [{ key: "new-first", title: "新首项" }, ...ANCHOR_ITEMS];
      await nextTick();
    });
    const afterLinks = customNav.querySelectorAll("a");
    // items 变化后当前激活项仍存在时保持激活，不被重置为首项
    expect(afterLinks[0]).not.toHaveClass("wui-anchor__link--active");
    expect(afterLinks[4]).toHaveClass("wui-anchor__link--active");
  });
});

describe("Cascader (React + Vue)", () => {
  it("React Cascader exports default and named, expands columns, selects leaf path, and renders displayRender", () => {
    expect(ReactCascaderDefault).toBe(ReactCascader);
    const onChange = vi.fn();
    const { container } = render(
      <ReactCascader
        options={CASCADER_OPTIONS}
        onChange={onChange}
        placeholder="请选择地区"
        className="extra"
        data-testid="cas"
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-cascader", "extra");
    expect(root).toHaveAttribute("data-testid", "cas");
    const input = root.querySelector("input");
    expect(input).toHaveAttribute("role", "combobox");
    expect(input.readOnly).toBe(true);
    expect(input.placeholder).toBe("请选择地区");
    expect(input.value).toBe("");
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).toHaveClass("wui-cascader__input--placeholder");
    fireEvent.click(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    const dialog = root.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog).toHaveAttribute("aria-label", "级联选择器");
    expect(dialog.querySelectorAll('[role="listbox"]')).toHaveLength(1);
    expect(dialog.querySelector('[role="listbox"]')).toHaveAttribute("aria-label", "第1级");
    fireEvent.click(optionByLabel(root, "浙江"));
    expect(onChange).not.toHaveBeenCalled();
    expect(dialog.querySelectorAll('[role="listbox"]')).toHaveLength(2);
    expect(dialog.querySelectorAll('[role="listbox"]')[1]).toHaveAttribute("aria-label", "第2级");
    const disabledOption = optionByLabel(root, "宁波");
    expect(disabledOption).toBeDisabled();
    expect(disabledOption).toHaveClass("wui-cascader__option--disabled");
    fireEvent.click(disabledOption);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(optionByLabel(root, "杭州"));
    expect(onChange).toHaveBeenCalledTimes(1);
    const [valueArg, pathArg] = onChange.mock.calls[0];
    expect(valueArg).toBe("hz");
    expect(pathArg.map((node) => node.value)).toEqual(["zj", "hz"]);
    expect(root.querySelector('[role="dialog"]')).toBeNull();
    expect(input.value).toBe("浙江 / 杭州");
    expect(input).not.toHaveClass("wui-cascader__input--placeholder");

    const custom = render(
      <ReactCascader
        options={CASCADER_OPTIONS}
        value="hz"
        displayRender={(labels) => labels.join(" > ")}
      />
    );
    expect(custom.container.querySelector("input").value).toBe("浙江 > 杭州");
  });

  it("React Cascader supports showSearch filter, loading state, clearable, disabled, and empty column", () => {
    const search = render(<ReactCascader options={CASCADER_OPTIONS} showSearch />);
    const searchRoot = search.container.firstElementChild;
    const searchInput = searchRoot.querySelector("input");
    fireEvent.click(searchInput);
    const queryInput = searchRoot.querySelector(".wui-cascader__search-input");
    expect(queryInput).not.toBeNull();
    expect(queryInput.placeholder).toBe("搜索...");
    fireEvent.change(queryInput, { target: { value: "江苏" } });
    expect(Array.from(searchRoot.querySelectorAll(".wui-cascader__option")).map((el) => el.textContent.trim())).toEqual(["江苏›"]);
    fireEvent.change(queryInput, { target: { value: "南京" } });
    expect(Array.from(searchRoot.querySelectorAll(".wui-cascader__option")).map((el) => el.textContent.trim())).toEqual(["南京", "江苏›"]);
    expect(optionByLabel(searchRoot, "南京")).toBeDefined();
    fireEvent.change(queryInput, { target: { value: "不存在" } });
    expect(searchRoot.querySelector(".wui-cascader__empty").textContent).toBe("无匹配数据");

    const onClear = vi.fn();
    const loading = render(<ReactCascader options={CASCADER_OPTIONS} loading value="hz" onChange={onClear} />);
    const loadingRoot = loading.container.firstElementChild;
    const loadingInput = loadingRoot.querySelector("input");
    expect(loadingInput).toHaveAttribute("aria-busy", "true");
    expect(loadingInput.value).toBe("浙江 / 杭州");
    fireEvent.click(loadingInput);
    expect(loadingRoot.querySelector('[role="status"]').textContent).toBe("加载中...");
    expect(loadingRoot.querySelector('[role="listbox"]')).toBeNull();
    const clearBtn = loadingRoot.querySelector(".wui-cascader__clear");
    expect(clearBtn).toHaveAttribute("aria-label", "清除选择");
    fireEvent.click(clearBtn);
    expect(onClear).toHaveBeenCalledWith(null, []);
    expect(loadingInput.value).toBe("");
    expect(loadingRoot.querySelector('[role="dialog"]')).toBeNull();

    const disabled = render(<ReactCascader options={CASCADER_OPTIONS} disabled value="hz" />);
    const disabledRoot = disabled.container.firstElementChild;
    const disabledInput = disabledRoot.querySelector("input");
    expect(disabledInput).toBeDisabled();
    fireEvent.click(disabledInput);
    expect(disabledRoot.querySelector('[role="dialog"]')).toBeNull();
    expect(disabledRoot.querySelector(".wui-cascader__clear")).toBeNull();

    const empty = render(<ReactCascader options={[]} />);
    const emptyRoot = empty.container.firstElementChild;
    fireEvent.click(emptyRoot.querySelector("input"));
    expect(emptyRoot.querySelector(".wui-cascader__empty").textContent).toBe("无匹配数据");
  });

  it("React Cascader supports changeOnSelect, lazy onLoad children, and controlled value updates", async () => {
    const onChange = vi.fn();
    const selectView = render(<ReactCascader options={CASCADER_OPTIONS} changeOnSelect onChange={onChange} />);
    const selectRoot = selectView.container.firstElementChild;
    fireEvent.click(selectRoot.querySelector("input"));
    fireEvent.click(optionByLabel(selectRoot, "浙江"));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBe("zj");
    expect(onChange.mock.calls[0][1].map((node) => node.value)).toEqual(["zj"]);
    expect(selectRoot.querySelector('[role="dialog"]')).not.toBeNull();
    fireEvent.click(optionByLabel(selectRoot, "杭州"));
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange.mock.calls[1][0]).toBe("hz");
    expect(onChange.mock.calls[1][1].map((node) => node.value)).toEqual(["zj", "hz"]);
    expect(selectRoot.querySelector('[role="dialog"]')).not.toBeNull();

    let resolveLoad;
    const onLoad = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveLoad = resolve;
        })
    );
    const lazyOptions = [{ value: "lazy", label: "懒加载", isLeaf: false }];
    const lazyOnChange = vi.fn();
    const lazy = render(
      <ReactCascader options={lazyOptions} onLoad={onLoad} changeOnSelect onChange={lazyOnChange} />
    );
    const lazyRoot = lazy.container.firstElementChild;
    fireEvent.click(lazyRoot.querySelector("input"));
    const lazyOption = optionByLabel(lazyRoot, "懒加载");
    expect(lazyOption.querySelector(".wui-cascader__option-arrow")).not.toBeNull();
    await act(async () => {
      fireEvent.click(lazyOption);
      await Promise.resolve();
    });
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(onLoad.mock.calls[0][0].value).toBe("lazy");
    const busyOption = optionByLabel(lazyRoot, "懒加载");
    expect(busyOption).toHaveAttribute("aria-busy", "true");
    expect(busyOption.querySelector(".wui-cascader__option-loading")).not.toBeNull();
    await act(async () => {
      resolveLoad([{ value: "c1", label: "子项" }]);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(lazyRoot.querySelectorAll('[role="listbox"]')).toHaveLength(2);
    expect(optionByLabel(lazyRoot, "子项")).toBeDefined();
    expect(lazyOnChange.mock.calls.at(-1)[0]).toBe("lazy");
    fireEvent.click(optionByLabel(lazyRoot, "子项"));
    expect(lazyOnChange.mock.calls.at(-1)[0]).toBe("c1");
    expect(lazyOnChange.mock.calls.at(-1)[1].map((node) => node.value)).toEqual(["lazy", "c1"]);

    const { container, rerender } = render(<ReactCascader options={CASCADER_OPTIONS} value="hz" />);
    const controlledInput = container.querySelector("input");
    expect(controlledInput.value).toBe("浙江 / 杭州");
    rerender(<ReactCascader options={CASCADER_OPTIONS} value="nj" />);
    expect(controlledInput.value).toBe("江苏 / 南京");
    rerender(<ReactCascader options={CASCADER_OPTIONS} value={null} />);
    expect(controlledInput.value).toBe("");
    expect(controlledInput).toHaveClass("wui-cascader__input--placeholder");
  });

  it("React Cascader keyboard navigation in columns, input open keys, Escape, and outside mousedown", () => {
    const { container } = render(<ReactCascader options={CASCADER_OPTIONS} />);
    const root = container.firstElementChild;
    const input = root.querySelector("input");
    expect(fireEvent.keyDown(input, { key: "ArrowDown" })).toBe(false);
    const dialog = root.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    const listbox = dialog.querySelector('[role="listbox"]');
    let options = Array.from(listbox.querySelectorAll('[role="option"]'));
    expect(options[0]).toHaveAttribute("tabindex", "0");
    expect(options[1]).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(listbox, { key: "ArrowDown" });
    options = Array.from(listbox.querySelectorAll('[role="option"]'));
    expect(options[1]).toHaveAttribute("tabindex", "0");
    expect(options[0]).toHaveAttribute("tabindex", "-1");
    expect(document.activeElement).toBe(options[1]);
    fireEvent.keyDown(listbox, { key: "ArrowUp" });
    expect(listbox.querySelectorAll('[role="option"]')[0]).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(listbox, { key: "End" });
    expect(listbox.querySelectorAll('[role="option"]')[2]).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(listbox, { key: "Home" });
    expect(listbox.querySelectorAll('[role="option"]')[0]).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(root.querySelector('[role="dialog"]')).toBeNull();
    fireEvent.click(input);
    expect(root.querySelector('[role="dialog"]')).not.toBeNull();
    fireEvent.mouseDown(document.body);
    expect(root.querySelector('[role="dialog"]')).toBeNull();
  });

  it("Vue Cascader opens columns, selects leaf emitting value and path, clears, and merges attrs", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueCascader, {
        options: CASCADER_OPTIONS,
        class: "extra",
        className: "cls",
        "data-testid": "vcas",
        displayRender: (labels) => labels.join(" > "),
        "onUpdate:modelValue": onUpdate,
        onChange,
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-cascader", "cls", "extra");
    expect(root).toHaveAttribute("data-testid", "vcas");
    const input = root.querySelector("input");
    expect(input).toHaveAttribute("role", "combobox");
    expect(input.readOnly).toBe(true);
    expect(input.placeholder).toBe("请选择");
    expect(input).toHaveClass("wui-cascader__input--placeholder");
    await clickVue(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    const dialog = root.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog).toHaveAttribute("aria-label", "级联选择器");
    expect(dialog.querySelectorAll('[role="listbox"]')).toHaveLength(1);
    await clickVue(optionByLabel(root, "浙江"));
    expect(onUpdate).not.toHaveBeenCalled();
    expect(dialog.querySelectorAll('[role="listbox"]')).toHaveLength(2);
    expect(optionByLabel(root, "宁波")).toBeDisabled();
    await clickVue(optionByLabel(root, "杭州"));
    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(onUpdate.mock.calls[0]).toEqual(["hz"]);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBe("hz");
    expect(onChange.mock.calls[0][1].map((node) => node.value)).toEqual(["zj", "hz"]);
    expect(root.querySelector('[role="dialog"]')).toBeNull();
    expect(input.value).toBe("浙江 > 杭州");
    await clickVue(root.querySelector(".wui-cascader__clear"));
    expect(onUpdate.mock.calls.at(-1)[0]).toBeNull();
    expect(onChange.mock.calls.at(-1)[0]).toBeNull();
    expect(input.value).toBe("");
    expect(input).toHaveClass("wui-cascader__input--placeholder");
  });

  it("Vue Cascader supports search filter, loading, empty, disabled, and keyboard selection", async () => {
    const search = await mountVue(() => h(VueCascader, { options: CASCADER_OPTIONS, showSearch: true }));
    const searchRoot = search.host.firstElementChild;
    await clickVue(searchRoot.querySelector("input"));
    const queryInput = searchRoot.querySelector(".wui-cascader__search-input");
    expect(queryInput).not.toBeNull();
    await inputVue(queryInput, "江苏");
    expect(Array.from(searchRoot.querySelectorAll(".wui-cascader__option")).map((el) => el.textContent.trim())).toEqual(["江苏›"]);
    await inputVue(queryInput, "不存在");
    expect(searchRoot.querySelector(".wui-cascader__empty").textContent).toBe("无匹配数据");

    const onClear = vi.fn();
    const loading = await mountVue(() =>
      h(VueCascader, { options: CASCADER_OPTIONS, loading: true, modelValue: "hz", onChange: onClear })
    );
    const loadingRoot = loading.host.firstElementChild;
    const loadingInput = loadingRoot.querySelector("input");
    expect(loadingInput).toHaveAttribute("aria-busy", "true");
    expect(loadingInput.value).toBe("浙江 / 杭州");
    await clickVue(loadingInput);
    expect(loadingRoot.querySelector('[role="status"]').textContent).toBe("加载中...");
    expect(loadingRoot.querySelector('[role="listbox"]')).toBeNull();
    await clickVue(loadingRoot.querySelector(".wui-cascader__clear"));
    expect(onClear.mock.calls.at(-1)).toEqual([null, []]);
    expect(loadingInput.value).toBe("");

    const disabled = await mountVue(() => h(VueCascader, { options: CASCADER_OPTIONS, disabled: true, modelValue: "hz" }));
    const disabledRoot = disabled.host.firstElementChild;
    const disabledInput = disabledRoot.querySelector("input");
    expect(disabledInput).toBeDisabled();
    await clickVue(disabledInput);
    expect(disabledRoot.querySelector('[role="dialog"]')).toBeNull();
    expect(disabledRoot.querySelector(".wui-cascader__clear")).toBeNull();

    const empty = await mountVue(() => h(VueCascader, { options: [] }));
    await clickVue(empty.host.querySelector("input"));
    expect(empty.host.querySelector(".wui-cascader__empty").textContent).toBe("无匹配数据");

    const kb = await mountVue(() => h(VueCascader, { options: CASCADER_OPTIONS }));
    const kbRoot = kb.host.firstElementChild;
    const kbInput = kbRoot.querySelector("input");
    await keydownVue(kbInput, "Enter");
    expect(kbRoot.querySelector('[role="dialog"]')).not.toBeNull();
    const listbox = kbRoot.querySelector('[role="listbox"]');
    expect(listbox.querySelectorAll('[role="option"]')[0]).toHaveAttribute("tabindex", "0");
    await keydownVue(listbox, "ArrowDown");
    await flush();
    expect(listbox.querySelectorAll('[role="option"]')[1]).toHaveAttribute("tabindex", "0");
    expect(document.activeElement).toBe(listbox.querySelectorAll('[role="option"]')[1]);
    await keydownVue(document, "Escape");
    expect(kbRoot.querySelector('[role="dialog"]')).toBeNull();
  });

  it("Vue Cascader supports lazy onLoad and changeOnSelect, and watches modelValue changes", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const select = await mountVue(() =>
      h(VueCascader, {
        options: CASCADER_OPTIONS,
        changeOnSelect: true,
        "onUpdate:modelValue": onUpdate,
        onChange,
      })
    );
    const selectRoot = select.host.firstElementChild;
    await clickVue(selectRoot.querySelector("input"));
    await clickVue(optionByLabel(selectRoot, "浙江"));
    expect(onUpdate.mock.calls[0]).toEqual(["zj"]);
    expect(onChange.mock.calls[0][0]).toBe("zj");
    expect(selectRoot.querySelector('[role="dialog"]')).not.toBeNull();
    await clickVue(optionByLabel(selectRoot, "杭州"));
    expect(onUpdate.mock.calls.at(-1)).toEqual(["hz"]);
    expect(onChange.mock.calls.at(-1)[1].map((node) => node.value)).toEqual(["zj", "hz"]);
    expect(selectRoot.querySelector('[role="dialog"]')).not.toBeNull();

    let resolveLoad;
    const onLoad = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveLoad = resolve;
        })
    );
    const lazyUpdate = vi.fn();
    const lazyChange = vi.fn();
    const lazy = await mountVue(() =>
      h(VueCascader, {
        options: [{ value: "lazy", label: "懒加载", isLeaf: false }],
        onLoad,
        changeOnSelect: true,
        "onUpdate:modelValue": lazyUpdate,
        onChange: lazyChange,
      })
    );
    const lazyRoot = lazy.host.firstElementChild;
    await clickVue(lazyRoot.querySelector("input"));
    await clickVue(optionByLabel(lazyRoot, "懒加载"));
    expect(onLoad).toHaveBeenCalledTimes(1);
    const busyOption = optionByLabel(lazyRoot, "懒加载");
    expect(busyOption).toHaveAttribute("aria-busy", "true");
    expect(busyOption.querySelector(".wui-cascader__option-loading")).not.toBeNull();
    await act(async () => {
      resolveLoad([{ value: "c1", label: "子项" }]);
      await nextTick();
      await nextTick();
    });
    expect(lazyRoot.querySelectorAll('[role="listbox"]')).toHaveLength(2);
    expect(optionByLabel(lazyRoot, "子项")).toBeDefined();
    expect(lazyUpdate.mock.calls.at(-1)[0]).toBe("lazy");
    await clickVue(optionByLabel(lazyRoot, "子项"));
    expect(lazyUpdate.mock.calls.at(-1)[0]).toBe("c1");
    expect(lazyChange.mock.calls.at(-1)[1].map((node) => node.value)).toEqual(["lazy", "c1"]);

    const modelValue = vueRef("hz");
    const controlled = await mountVue(() =>
      h(VueCascader, { options: CASCADER_OPTIONS, modelValue: modelValue.value })
    );
    const controlledInput = controlled.host.querySelector("input");
    expect(controlledInput.value).toBe("浙江 / 杭州");
    await act(async () => {
      modelValue.value = "nj";
      await nextTick();
    });
    expect(controlledInput.value).toBe("江苏 / 南京");
    await act(async () => {
      modelValue.value = null;
      await nextTick();
    });
    expect(controlledInput.value).toBe("");
    expect(controlledInput).toHaveClass("wui-cascader__input--placeholder");
  });
});

describe("Affix (React + Vue)", () => {
  it("React Affix exports default and named, affixes on top with placeholder, and unfixes on scroll", () => {
    expect(ReactAffixDefault).toBe(ReactAffix);
    const onChange = vi.fn();
    const { container } = render(
      <ReactAffix offsetTop={20} onChange={onChange} className="extra" data-testid="af">
        <div>钉住内容</div>
      </ReactAffix>
    );
    const root = container.querySelector(".wui-affix");
    expect(root).toHaveClass("wui-affix", "extra");
    expect(root).toHaveAttribute("data-testid", "af");
    const content = root.querySelector(".wui-affix__content");
    expect(content.textContent).toBe("钉住内容");
    expect(root.querySelector(".wui-affix__placeholder")).toBeNull();
    defineOffsets(content, 200, 40);
    setRect(root, { top: 10, left: 12, width: 200, height: 40 });
    runRaf();
    const placeholder = root.querySelector(".wui-affix__placeholder");
    expect(placeholder).not.toBeNull();
    expect(placeholder).toHaveAttribute("aria-hidden", "true");
    expect(placeholder.style.width).toBe("200px");
    expect(placeholder.style.height).toBe("40px");
    expect(content).toHaveClass("wui-affix__content", "wui-affix--fixed", "wui-affix--top");
    expect(content.style.top).toBe("20px");
    expect(content.style.left).toBe("12px");
    expect(content.style.width).toBe("200px");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);
    setRect(root, { top: 100, left: 12, width: 200, height: 40 });
    act(() => {
      window.dispatchEvent(new Event("scroll"));
      flushRaf();
    });
    expect(root.querySelector(".wui-affix__placeholder")).toBeNull();
    expect(content).not.toHaveClass("wui-affix--fixed");
    expect(content.style.top).toBe("");
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("React Affix supports offsetBottom, null offsetTop, custom target, and listener cleanup", () => {
    const onChange = vi.fn();
    const targetEl = document.createElement("div");
    targetEl.setAttribute("data-e4b-target", "");
    document.body.append(targetEl);
    setRect(targetEl, { top: 0, left: 0, width: 300, height: 400 });
    const { container, unmount } = render(
      <ReactAffix offsetTop={null} offsetBottom={20} target={targetEl} onChange={onChange}>
        <div>底部固定</div>
      </ReactAffix>
    );
    const root = container.querySelector(".wui-affix");
    const content = root.querySelector(".wui-affix__content");
    defineOffsets(content, 150, 30);
    setRect(root, { top: 700, left: 5, width: 150, height: 30 });
    runRaf();
    expect(content).toHaveClass("wui-affix__content", "wui-affix--fixed", "wui-affix--bottom");
    expect(content).not.toHaveClass("wui-affix--top");
    expect(content.style.bottom).toBe(`${window.innerHeight - (400 - 20)}px`);
    expect(content.style.left).toBe("5px");
    expect(content.style.width).toBe("150px");
    expect(onChange).toHaveBeenCalledWith(true);
    const removeSpy = vi.spyOn(targetEl, "removeEventListener");
    setRect(root, { top: 100, left: 5, width: 150, height: 30 });
    act(() => {
      targetEl.dispatchEvent(new Event("scroll"));
      flushRaf();
    });
    expect(content).not.toHaveClass("wui-affix--fixed");
    expect(onChange).toHaveBeenLastCalledWith(false);
    unmount();
    expect(removeSpy).toHaveBeenCalledWith("scroll", expect.any(Function));
  });

  it("Vue Affix affixes with px styles, emits change on scroll, and merges attrs", async () => {
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueAffix,
        {
          offsetTop: 20,
          onChange,
          class: "extra",
          className: "cls",
          "data-testid": "vaf",
        },
        { default: () => h("div", null, "钉住内容") }
      )
    );
    const root = host.querySelector(".wui-affix");
    expect(root).toHaveClass("wui-affix", "cls", "extra");
    expect(root).toHaveAttribute("data-testid", "vaf");
    const content = root.querySelector(".wui-affix__content");
    expect(content.textContent).toBe("钉住内容");
    defineOffsets(content, 200, 40);
    setRect(root, { top: 10, left: 12, width: 200, height: 40 });
    await act(async () => {
      flushRaf();
      await nextTick();
    });
    const placeholder = root.querySelector(".wui-affix__placeholder");
    expect(placeholder).not.toBeNull();
    expect(placeholder).toHaveAttribute("aria-hidden", "true");
    expect(placeholder.style.width).toBe("200px");
    expect(placeholder.style.height).toBe("40px");
    expect(content).toHaveClass("wui-affix__content", "wui-affix--fixed", "wui-affix--top");
    expect(content.style.top).toBe("20px");
    expect(content.style.left).toBe("12px");
    expect(content.style.width).toBe("200px");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);
    setRect(root, { top: 100, left: 12, width: 200, height: 40 });
    await act(async () => {
      window.dispatchEvent(new Event("scroll"));
      flushRaf();
      await nextTick();
    });
    expect(root.querySelector(".wui-affix__placeholder")).toBeNull();
    expect(content).not.toHaveClass("wui-affix--fixed");
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("Vue Affix supports offsetBottom and custom target element", async () => {
    const onChange = vi.fn();
    const targetEl = document.createElement("div");
    targetEl.setAttribute("data-e4b-target", "");
    document.body.append(targetEl);
    setRect(targetEl, { top: 0, left: 0, width: 300, height: 400 });
    const { host, unmount } = await mountVue(() =>
      h(
        VueAffix,
        { target: () => targetEl, offsetBottom: 20, onChange },
        { default: () => h("div", null, "底部固定") }
      )
    );
    const root = host.querySelector(".wui-affix");
    const content = root.querySelector(".wui-affix__content");
    defineOffsets(content, 150, 30);
    setRect(root, { top: 700, left: 5, width: 150, height: 30 });
    await act(async () => {
      flushRaf();
      await nextTick();
    });
    expect(content).toHaveClass("wui-affix__content", "wui-affix--fixed", "wui-affix--bottom");
    expect(content).not.toHaveClass("wui-affix--top");
    expect(content.style.bottom).toBe(`${window.innerHeight - (400 - 20)}px`);
    expect(content.style.left).toBe("5px");
    expect(content.style.width).toBe("150px");
    expect(onChange).toHaveBeenCalledWith(true);
    const removeSpy = vi.spyOn(targetEl, "removeEventListener");
    setRect(root, { top: 100, left: 5, width: 150, height: 30 });
    await act(async () => {
      targetEl.dispatchEvent(new Event("scroll"));
      flushRaf();
      await nextTick();
    });
    expect(content).not.toHaveClass("wui-affix--fixed");
    expect(onChange).toHaveBeenLastCalledWith(false);
    unmount();
    expect(removeSpy).toHaveBeenCalledWith("scroll", expect.any(Function));
  });
});

describe("ColorPicker (React + Vue)", () => {
  it("React ColorPicker exports default, named, and parseColor, opens panel, and triggers presets", () => {
    expect(ReactColorPickerDefault).toBe(ReactColorPicker);
    expect(parseColor("#f00")).toEqual({ rgb: [255, 0, 0], alpha: 1 });
    expect(parseColor("  #abc  ")).toEqual({ rgb: [170, 187, 204], alpha: 1 });
    expect(parseColor("rgba(10, 20, 30, 0.5)")).toEqual({ rgb: [10, 20, 30], alpha: 0.5 });
    expect(parseColor("#00000080").alpha).toBeCloseTo(128 / 255, 5);
    expect(parseColor("rgb(1,2,3, 2)")).toEqual({ rgb: [1, 2, 3], alpha: 1 });
    expect(parseColor("rgb(256,0,0)")).toBeNull();
    expect(parseColor("#ffff")).toBeNull();
    expect(parseColor(123)).toBeNull();
    expect(parseColor("")).toBeNull();

    const onChange = vi.fn();
    const { container } = render(
      <ReactColorPicker
        value="#ff0000"
        onChange={onChange}
        presets={["#ff0000", "#40a9ff"]}
        className="extra"
        data-testid="cp"
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-color-picker", "extra");
    expect(root).toHaveAttribute("data-testid", "cp");
    const trigger = root.querySelector(".wui-color-picker__trigger");
    expect(trigger).toHaveAttribute("aria-label", "颜色选择器");
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger.querySelector(".wui-color-picker__swatch").getAttribute("style")).toMatch(/#ff0000|rgb\(255,\s*0,\s*0\)/);
    expect(trigger.querySelector(".wui-color-picker__value").textContent).toBe("#ff0000");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const panel = root.querySelector(".wui-color-picker__panel");
    expect(panel).not.toBeNull();
    expect(panel).toHaveAttribute("role", "dialog");
    expect(panel).toHaveAttribute("aria-label", "颜色选择器");
    const presetButtons = panel.querySelectorAll(".wui-color-picker__preset");
    expect(presetButtons).toHaveLength(2);
    expect(presetButtons[0]).toHaveAttribute("aria-label", "选择 #ff0000");
    expect(presetButtons[0]).toHaveClass("wui-color-picker__preset--selected");
    expect(presetButtons[1]).not.toHaveClass("wui-color-picker__preset--selected");
    fireEvent.click(presetButtons[1]);
    expect(onChange).toHaveBeenCalledWith("#40a9ff");
    expect(panel.querySelector(".wui-color-picker__input").value).toBe("#40a9ff");

    const defaults = render(<ReactColorPicker />);
    const defRoot = defaults.container.firstElementChild;
    expect(defRoot.querySelector(".wui-color-picker__placeholder").textContent).toBe("选择颜色");
    fireEvent.click(defRoot.querySelector(".wui-color-picker__trigger"));
    expect(defRoot.querySelectorAll(".wui-color-picker__preset")).toHaveLength(13);
    expect(defRoot.querySelector(".wui-color-picker__input").placeholder).toBe("#000000");
  });

  it("React ColorPicker validates hex/rgb input, toggles format, clears, and respects allowClear/disabled", () => {
    const onChange = vi.fn();
    const { container } = render(<ReactColorPicker value="#ff0000" onChange={onChange} />);
    const root = container.firstElementChild;
    fireEvent.click(root.querySelector(".wui-color-picker__trigger"));
    const input = root.querySelector(".wui-color-picker__input");
    expect(input).toHaveAttribute("aria-label", "颜色值");
    expect(input.value).toBe("#ff0000");
    fireEvent.change(input, { target: { value: "#00ff00" } });
    expect(onChange).toHaveBeenLastCalledWith("#00ff00");
    expect(input.value).toBe("#00ff00");
    fireEvent.change(input, { target: { value: "#12345" } });
    expect(input).toHaveClass("wui-color-picker__input--invalid");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const errorId = input.getAttribute("aria-errormessage");
    expect(errorId).toMatch(/^wui-color-picker-input-error-/);
    expect(root.querySelector(`#${errorId}`).textContent).toBe("颜色格式无效");
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.blur(input);
    expect(root.querySelector(`#${errorId}`)).toBeNull();
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input.value).toBe("#00ff00");
    const formatBtn = findButtonByText(root, "切换为 RGB");
    expect(formatBtn).not.toBeNull();
    fireEvent.click(formatBtn);
    expect(onChange).toHaveBeenLastCalledWith("rgb(0, 255, 0)");
    expect(findButtonByText(root, "切换为 HEX")).not.toBeNull();
    fireEvent.click(findButtonByText(root, "切换为 HEX"));
    expect(onChange).toHaveBeenLastCalledWith("#00ff00");
    fireEvent.click(findButtonByText(root, "清除"));
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(root.querySelector(".wui-color-picker__panel")).toBeNull();

    const noClear = render(<ReactColorPicker value="#ff0000" allowClear={false} />);
    fireEvent.click(noClear.container.querySelector(".wui-color-picker__trigger"));
    expect(noClear.container.querySelector(".wui-color-picker__clear-btn")).toBeNull();

    const disabled = render(<ReactColorPicker value="#ff0000" disabled />);
    const disabledTrigger = disabled.container.querySelector(".wui-color-picker__trigger");
    expect(disabledTrigger).toBeDisabled();
    expect(disabledTrigger).toHaveClass("wui-color-picker__trigger--disabled");
    fireEvent.click(disabledTrigger);
    expect(disabled.container.querySelector(".wui-color-picker__panel")).toBeNull();
  });

  it("React ColorPicker keyboard adjusts hue/alpha/sb and mouse drag emits formatted colors", () => {
    const onChange = vi.fn();
    const { container } = render(<ReactColorPicker value="#00ff00" onChange={onChange} />);
    const root = container.firstElementChild;
    fireEvent.click(root.querySelector(".wui-color-picker__trigger"));
    const hue = root.querySelector('.wui-color-picker__hue[role="slider"]');
    expect(hue).toHaveAttribute("aria-label", "色相");
    expect(hue).toHaveAttribute("aria-valuenow", "120");
    fireEvent.keyDown(hue, { key: "ArrowRight" });
    expect(hue).toHaveAttribute("aria-valuenow", "121");
    expect(onChange.mock.calls.at(-1)[0]).toMatch(/^#[0-9a-f]{6}$/);
    fireEvent.keyDown(hue, { key: "End" });
    expect(hue).toHaveAttribute("aria-valuenow", "360");
    expect(onChange).toHaveBeenLastCalledWith("#ff0000");
    fireEvent.keyDown(hue, { key: "Home" });
    expect(hue).toHaveAttribute("aria-valuenow", "0");
    expect(onChange).toHaveBeenLastCalledWith("#ff0000");
    const alpha = root.querySelector('.wui-color-picker__alpha[role="slider"]');
    expect(alpha).toHaveAttribute("aria-label", "透明度");
    expect(alpha).toHaveAttribute("aria-valuenow", "100");
    fireEvent.keyDown(alpha, { key: "ArrowLeft" });
    expect(alpha).toHaveAttribute("aria-valuenow", "99");
    expect(onChange).toHaveBeenLastCalledWith("#ff0000fc");
    fireEvent.keyDown(alpha, { key: "Home" });
    expect(alpha).toHaveAttribute("aria-valuenow", "0");
    expect(onChange).toHaveBeenLastCalledWith("#ff000000");
    fireEvent.keyDown(alpha, { key: "End" });
    expect(alpha).toHaveAttribute("aria-valuenow", "100");
    const sb = root.querySelector(".wui-color-picker__sb");
    expect(sb).toHaveAttribute("role", "application");
    fireEvent.keyDown(sb, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith("#ff0303");
    setRect(sb, { left: 0, top: 0, width: 100, height: 100 });
    fireEvent.mouseDown(sb, { clientX: 50, clientY: 25, buttons: 1 });
    expect(onChange).toHaveBeenLastCalledWith("#bf6060");
    const callsBefore = onChange.mock.calls.length;
    fireEvent.mouseMove(sb, { clientX: 10, clientY: 10, buttons: 0 });
    expect(onChange).toHaveBeenCalledTimes(callsBefore);
  });

  it("React ColorPicker closes on Escape/outside mousedown and forwards rest props", () => {
    const onChange = vi.fn();
    const props = { value: "#ff0000", onChange, className: "extra", "data-testid": "cp" };
    const { container, rerender } = render(<ReactColorPicker {...props} />);
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("data-testid", "cp");
    const trigger = root.querySelector(".wui-color-picker__trigger");
    fireEvent.click(trigger);
    const hue = root.querySelector(".wui-color-picker__hue");
    expect(hue).toHaveAttribute("aria-valuenow", "0");
    rerender(<ReactColorPicker {...props} value="#00ff00" />);
    expect(root.querySelector(".wui-color-picker__hue")).toHaveAttribute("aria-valuenow", "120");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(root.querySelector(".wui-color-picker__panel")).toBeNull();
    fireEvent.click(trigger);
    expect(root.querySelector(".wui-color-picker__panel")).not.toBeNull();
    fireEvent.mouseDown(document.body);
    expect(root.querySelector(".wui-color-picker__panel")).toBeNull();
  });

  it("Vue ColorPicker opens panel, emits update:modelValue/change for presets and input, and clears", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueColorPicker, {
        modelValue: "#ff0000",
        presets: ["#ff0000", "#40a9ff"],
        class: "extra",
        className: "cls",
        "data-testid": "vcp",
        "onUpdate:modelValue": onUpdate,
        onChange,
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-color-picker", "cls", "extra");
    expect(root).toHaveAttribute("data-testid", "vcp");
    const trigger = root.querySelector(".wui-color-picker__trigger");
    expect(trigger).toHaveAttribute("aria-label", "颜色选择器");
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger.querySelector(".wui-color-picker__value").textContent).toBe("#ff0000");
    await clickVue(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const panel = root.querySelector(".wui-color-picker__panel");
    expect(panel).not.toBeNull();
    expect(panel).toHaveAttribute("role", "dialog");
    expect(panel).toHaveAttribute("aria-label", "颜色选择器");
    const presets = panel.querySelectorAll(".wui-color-picker__preset");
    expect(presets).toHaveLength(2);
    expect(presets[0]).toHaveAttribute("aria-label", "选择 #ff0000");
    expect(presets[0]).toHaveClass("wui-color-picker__preset--selected");
    await clickVue(presets[1]);
    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(onUpdate.mock.calls[0]).toEqual(["#40a9ff"]);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]).toEqual(["#40a9ff"]);
    const input = panel.querySelector(".wui-color-picker__input");
    expect(input.value).toBe("#40a9ff");
    await clickVue(findButtonByText(panel, "清除"));
    expect(onUpdate.mock.calls.at(-1)).toEqual([null]);
    expect(onChange.mock.calls.at(-1)).toEqual([null]);
    expect(root.querySelector(".wui-color-picker__panel")).toBeNull();
  });

  it("Vue ColorPicker validates input, toggles format, handles allowClear/disabled, and closes on Escape/outside", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueColorPicker, { modelValue: "#ff0000", "onUpdate:modelValue": onUpdate, onChange })
    );
    const root = host.firstElementChild;
    await clickVue(root.querySelector(".wui-color-picker__trigger"));
    const input = root.querySelector(".wui-color-picker__input");
    expect(input).toHaveAttribute("aria-label", "颜色值");
    await inputVue(input, "#00ff00");
    expect(onUpdate.mock.calls.at(-1)).toEqual(["#00ff00"]);
    expect(onChange.mock.calls.at(-1)).toEqual(["#00ff00"]);
    expect(input.value).toBe("#00ff00");
    const countBeforeInvalid = onUpdate.mock.calls.length;
    await inputVue(input, "#12345");
    expect(input).toHaveClass("wui-color-picker__input--invalid");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const errorId = input.getAttribute("aria-errormessage");
    expect(errorId).toMatch(/^wui-color-picker-input-error-/);
    expect(root.querySelector(`#${errorId}`).textContent).toBe("颜色格式无效");
    expect(onUpdate).toHaveBeenCalledTimes(countBeforeInvalid);
    await blurVue(input);
    expect(root.querySelector(`#${errorId}`)).toBeNull();
    expect(input.value).toBe("#00ff00");
    await clickVue(findButtonByText(root, "切换为 RGB"));
    expect(onUpdate.mock.calls.at(-1)).toEqual(["rgb(0, 255, 0)"]);
    expect(findButtonByText(root, "切换为 HEX")).not.toBeNull();
    await clickVue(findButtonByText(root, "切换为 HEX"));
    expect(onUpdate.mock.calls.at(-1)).toEqual(["#00ff00"]);
    await keydownVue(document, "Escape");
    expect(root.querySelector(".wui-color-picker__panel")).toBeNull();
    await clickVue(root.querySelector(".wui-color-picker__trigger"));
    await act(async () => {
      fireMousedown(document.body);
      await nextTick();
    });
    expect(root.querySelector(".wui-color-picker__panel")).toBeNull();

    const noClear = await mountVue(() => h(VueColorPicker, { modelValue: "#ff0000", allowClear: false }));
    await clickVue(noClear.host.querySelector(".wui-color-picker__trigger"));
    expect(noClear.host.querySelector(".wui-color-picker__clear-btn")).toBeNull();

    const disabled = await mountVue(() => h(VueColorPicker, { modelValue: "#ff0000", disabled: true }));
    const disabledTrigger = disabled.host.querySelector(".wui-color-picker__trigger");
    expect(disabledTrigger).toBeDisabled();
    expect(disabledTrigger).toHaveClass("wui-color-picker__trigger--disabled");
    await clickVue(disabledTrigger);
    expect(disabled.host.querySelector(".wui-color-picker__panel")).toBeNull();
  });

  it("Vue ColorPicker keyboard and mouse sliders emit formatted colors and watch modelValue", async () => {
    const modelValue = vueRef("#00ff00");
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueColorPicker, { modelValue: modelValue.value, "onUpdate:modelValue": onUpdate, onChange })
    );
    const root = host.firstElementChild;
    await clickVue(root.querySelector(".wui-color-picker__trigger"));
    const hue = root.querySelector('.wui-color-picker__hue[role="slider"]');
    expect(hue).toHaveAttribute("aria-valuenow", "120");
    await keydownVue(hue, "ArrowRight");
    expect(hue).toHaveAttribute("aria-valuenow", "121");
    expect(onUpdate.mock.calls.at(-1)[0]).toMatch(/^#[0-9a-f]{6}$/);
    await keydownVue(hue, "End");
    expect(hue).toHaveAttribute("aria-valuenow", "360");
    expect(onUpdate.mock.calls.at(-1)).toEqual(["#ff0000"]);
    const alpha = root.querySelector('.wui-color-picker__alpha[role="slider"]');
    expect(alpha).toHaveAttribute("aria-valuenow", "100");
    await keydownVue(alpha, "ArrowLeft");
    expect(alpha).toHaveAttribute("aria-valuenow", "99");
    expect(onUpdate.mock.calls.at(-1)).toEqual(["#ff0000fc"]);
    await keydownVue(alpha, "Home");
    expect(alpha).toHaveAttribute("aria-valuenow", "0");
    expect(onUpdate.mock.calls.at(-1)).toEqual(["#ff000000"]);
    await keydownVue(alpha, "End");
    expect(alpha).toHaveAttribute("aria-valuenow", "100");
    const sb = root.querySelector(".wui-color-picker__sb");
    await keydownVue(sb, "ArrowLeft");
    expect(onUpdate.mock.calls.at(-1)).toEqual(["#ff0303"]);
    setRect(sb, { left: 0, top: 0, width: 100, height: 100 });
    await act(async () => {
      sb.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, clientX: 50, clientY: 25, buttons: 1 }));
      await nextTick();
    });
    expect(onUpdate.mock.calls.at(-1)).toEqual(["#bf6060"]);
    const callsBeforeNoButtons = onUpdate.mock.calls.length;
    await act(async () => {
      sb.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, clientX: 10, clientY: 10, buttons: 0 }));
      await nextTick();
    });
    expect(onUpdate).toHaveBeenCalledTimes(callsBeforeNoButtons);
    const callsBeforeMove = onUpdate.mock.calls.length;
    await act(async () => {
      sb.dispatchEvent(new MouseEvent("mousemove", { bubbles: true, cancelable: true, clientX: 10, clientY: 10, buttons: 0 }));
      await nextTick();
    });
    expect(onUpdate).toHaveBeenCalledTimes(callsBeforeMove);
    await act(async () => {
      modelValue.value = "#0000ff";
      await nextTick();
    });
    expect(root.querySelector(".wui-color-picker__hue")).toHaveAttribute("aria-valuenow", "240");
  });
});
