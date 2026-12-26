import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createApp, h, nextTick } from "vue";

import ReactAutoCompleteDefault, { AutoComplete as ReactAutoComplete } from "../components/react/autocomplete.jsx";
import ReactMentionsDefault, { Mentions as ReactMentions } from "../components/react/mentions.jsx";
import ReactQRCodeDefault, { QRCode as ReactQRCode } from "../components/react/qr-code.jsx";
import { generateQRCode } from "../components/qr-code-generator.js";
import ReactWatermarkDefault, { Watermark as ReactWatermark } from "../components/react/watermark.jsx";
import ReactTypographyDefault, {
  Typography as ReactTypographyObject,
  TypographyTitle,
  TypographyText,
  TypographyParagraph,
  TypographyLink,
} from "../components/react/typography.jsx";
import ReactStatisticDefault, { Statistic as ReactStatistic } from "../components/react/statistic.jsx";
import ReactSegmentedDefault, { Segmented as ReactSegmented } from "../components/react/segmented.jsx";
import ReactTransferDefault, { Transfer as ReactTransfer } from "../components/react/transfer.jsx";

import VueAutoComplete from "../components/vue/autocomplete.vue";
import VueMentions from "../components/vue/mentions.vue";
import VueQRCode from "../components/vue/qr-code.vue";
import VueWatermark from "../components/vue/watermark.vue";
import VueTypography from "../components/vue/typography.vue";
import VueTypographyTitle from "../components/vue/typography-title.vue";
import VueTypographyText from "../components/vue/typography-text.vue";
import VueTypographyParagraph from "../components/vue/typography-paragraph.vue";
import VueTypographyLink from "../components/vue/typography-link.vue";
import VueStatistic from "../components/vue/statistic.vue";
import VueSegmented from "../components/vue/segmented.vue";
import VueTransfer from "../components/vue/transfer.vue";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const vueUnmounts = [];
let getContextSpy;
let toDataURLSpy;
let canvasCtx;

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

async function vueInput(el, value) {
  await act(async () => {
    el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    await nextTick();
  });
}

async function vueKeyDown(el, key, extra = {}) {
  await act(async () => {
    el.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...extra })
    );
    await nextTick();
  });
}

async function vueMouseDown(el) {
  await act(async () => {
    el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
    await nextTick();
  });
}

async function vueFocus(el) {
  await act(async () => {
    el.focus();
    await nextTick();
  });
}

const nextMacroTick = () => new Promise((resolve) => setTimeout(resolve, 0));

function makeFakeContext() {
  return {
    translate: vi.fn(),
    rotate: vi.fn(),
    fillText: vi.fn(),
    drawImage: vi.fn(),
    fillStyle: "",
    font: "",
    textAlign: "",
    textBaseline: "",
  };
}

class FakeImage {
  set src(value) {
    this._src = value;
    if (value.includes("fail")) {
      this.onerror?.();
    } else {
      this.onload?.();
    }
  }

  get src() {
    return this._src;
  }
}

beforeEach(() => {
  canvasCtx = makeFakeContext();
  getContextSpy = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockImplementation(() => canvasCtx);
  toDataURLSpy = vi
    .spyOn(HTMLCanvasElement.prototype, "toDataURL")
    .mockReturnValue("data:image/png;base64,stub");
  vi.stubGlobal("requestAnimationFrame", (cb) => {
    cb(0);
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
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
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("AutoComplete (React + Vue)", () => {
  it("React AutoComplete exports default === named and filters options in a combobox listbox", () => {
    expect(ReactAutoCompleteDefault).toBe(ReactAutoComplete);
    const { container } = render(
      <ReactAutoComplete
        options={["Apple", { value: "banana", label: "Banana" }]}
        placeholder="水果"
      />
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-autocomplete");
    const input = root.querySelector("input");
    const listbox = root.querySelector("ul");
    expect(input).toHaveAttribute("role", "combobox");
    expect(input).toHaveAttribute("aria-haspopup", "listbox");
    expect(input).toHaveAttribute("aria-autocomplete", "list");
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).toHaveAttribute("aria-controls", listbox.id);
    expect(listbox).toHaveAttribute("role", "listbox");
    expect(listbox).toHaveAttribute("aria-label", "水果");
    expect(listbox.hidden).toBe(true);

    const onChange = vi.fn();
    const list = render(
      <ReactAutoComplete options={["Apple", { value: "banana", label: "Banana" }]} onChange={onChange} />
    );
    const input2 = list.container.querySelector("input");
    const ul2 = list.container.querySelector("ul");
    fireEvent.focus(input2);
    expect(ul2.hidden).toBe(false);
    expect(Array.from(ul2.querySelectorAll("[role='option']")).map((n) => n.textContent)).toEqual([
      "Apple",
      "Banana",
    ]);
    fireEvent.change(input2, { target: { value: "ban" } });
    expect(onChange).toHaveBeenCalledWith("ban");
    expect(input2.value).toBe("ban");
    expect(Array.from(ul2.querySelectorAll("[role='option']")).map((n) => n.textContent)).toEqual([
      "Banana",
    ]);
  });

  it("React AutoComplete keyboard skips disabled options and selects on Enter, closes on Escape and outside mousedown", () => {
    const onChange = vi.fn();
    const onSelect = vi.fn();
    const { container } = render(
      <ReactAutoComplete
        options={[
          { value: "a", label: "Alpha", disabled: true },
          { value: "b", label: "Beta" },
          { value: "c", label: "Gamma" },
        ]}
        onChange={onChange}
        onSelect={onSelect}
      />
    );
    const root = container.firstElementChild;
    const input = root.querySelector("input");
    const listbox = root.querySelector("ul");
    act(() => {
      input.focus();
    });
    expect(listbox.hidden).toBe(false);

    fireEvent.keyDown(input, { key: "ArrowDown" });
    const options = Array.from(listbox.querySelectorAll("[role='option']"));
    expect(options[0]).not.toHaveClass("wui-autocomplete__option--active");
    expect(options[1]).toHaveClass("wui-autocomplete__option--active");
    expect(input).toHaveAttribute("aria-activedescendant", options[1].id);

    fireEvent.keyDown(input, { key: "End" });
    expect(options[2]).toHaveClass("wui-autocomplete__option--active");
    fireEvent.keyDown(input, { key: "Home" });
    expect(options[1]).toHaveClass("wui-autocomplete__option--active");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options[2]).toHaveClass("wui-autocomplete__option--active");

    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("c", expect.objectContaining({ value: "c", label: "Gamma" }));
    expect(onChange).toHaveBeenCalledWith("c");
    expect(input.value).toBe("c");
    expect(listbox.hidden).toBe(true);

    fireEvent.focus(input);
    expect(listbox.hidden).toBe(false);
    fireEvent.keyDown(input, { key: "Escape" });
    expect(listbox.hidden).toBe(true);

    fireEvent.focus(input);
    expect(listbox.hidden).toBe(false);
    fireEvent.mouseDown(document.body);
    expect(listbox.hidden).toBe(true);
  });

  it("React AutoComplete respects controlled value/open, loading and empty states, filterOption and rest on input", () => {
    const onChange = vi.fn();
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    const view = render(
      <ReactAutoComplete
        options={["One", "Two"]}
        value="x"
        open={false}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        id="ac-id"
        name="ac-name"
        data-testid="ac"
        className="extra"
        style={{ width: 200 }}
      />
    );
    const root = view.container.firstElementChild;
    const input = root.querySelector("input");
    expect(root).toHaveClass("wui-autocomplete", "extra");
    expect(root).toHaveStyle({ width: "200px" });
    expect(root).not.toHaveAttribute("data-testid");
    expect(input).toHaveAttribute("id", "ac-id");
    expect(input).toHaveAttribute("name", "ac-name");
    expect(input).toHaveAttribute("data-testid", "ac");

    fireEvent.change(input, { target: { value: "y" } });
    expect(onChange).toHaveBeenCalledWith("y");
    expect(input.value).toBe("x");
    fireEvent.focus(input);
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(root.querySelector("ul").hidden).toBe(true);
    fireEvent.blur(input);
    expect(onBlur).toHaveBeenCalledTimes(1);

    view.rerender(
      <ReactAutoComplete options={["One", "Two"]} value="zz" open loading />
    );
    expect(view.container.querySelector(".wui-autocomplete__empty").textContent).toBe("加载中…");
    view.rerender(
      <ReactAutoComplete options={["One", "Two"]} value="zz" open />
    );
    expect(view.container.querySelector(".wui-autocomplete__empty").textContent).toBe("无匹配项");
    view.rerender(
      <ReactAutoComplete options={["One", "Two"]} value="zz" open filterOption={false} />
    );
    expect(
      Array.from(view.container.querySelectorAll("[role='option']")).map((n) => n.textContent)
    ).toEqual(["One", "Two"]);
    const filterFn = vi.fn((query, option) => option.value === "One" && String(query).length > 0);
    view.rerender(
      <ReactAutoComplete options={["One", "Two"]} value="qq" open filterOption={filterFn} />
    );
    expect(filterFn).toHaveBeenCalledWith("qq", expect.objectContaining({ value: "One" }));
    expect(
      Array.from(view.container.querySelectorAll("[role='option']")).map((n) => n.textContent)
    ).toEqual(["One"]);
  });

  it("Vue AutoComplete renders combobox, emits update:modelValue/change/select and selects via option mousedown", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const onSelect = vi.fn();
    const { host } = await mountVue(() =>
      h(VueAutoComplete, {
        options: ["Apple", { value: "banana", label: "Banana" }],
        placeholder: "水果",
        "onUpdate:modelValue": onUpdate,
        onChange,
        onSelect,
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-autocomplete");
    const input = root.querySelector("input");
    const listbox = root.querySelector("ul");
    expect(input).toHaveAttribute("role", "combobox");
    expect(input).toHaveAttribute("aria-controls", listbox.id);
    expect(listbox.hidden).toBe(true);

    await vueFocus(input);
    expect(listbox.hidden).toBe(false);
    expect(Array.from(listbox.querySelectorAll("[role='option']")).map((n) => n.textContent)).toEqual([
      "Apple",
      "Banana",
    ]);

    await vueInput(input, "ban");
    expect(onUpdate).toHaveBeenLastCalledWith("ban");
    expect(onChange).toHaveBeenLastCalledWith("ban");
    expect(Array.from(listbox.querySelectorAll("[role='option']")).map((n) => n.textContent)).toEqual([
      "Banana",
    ]);
    await vueMouseDown(listbox.querySelector("[role='option']"));
    expect(onSelect).toHaveBeenCalledWith("banana", expect.objectContaining({ value: "banana", label: "Banana" }));
    expect(onUpdate).toHaveBeenLastCalledWith("banana");
    expect(onChange).toHaveBeenLastCalledWith("banana");
    expect(input.value).toBe("banana");
    expect(listbox.hidden).toBe(true);
  });

  it("Vue AutoComplete puts attrs on input, keeps controlled open closed, and renders loading/empty states", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const onFocus = vi.fn();
    const { host } = await mountVue(() =>
      h(VueAutoComplete, {
        options: ["One", "Two"],
        modelValue: "x",
        open: false,
        loading: true,
        id: "v-id",
        class: "outer",
        className: "from-prop",
        style: { width: "120px" },
        "data-testid": "v-input",
        "aria-label": "v-label",
        "onUpdate:modelValue": onUpdate,
        onChange,
        onFocus,
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-autocomplete", "from-prop");
    expect(root).not.toHaveClass("outer");
    expect(root).toHaveStyle({ width: "120px" });
    const input = root.querySelector("input");
    expect(input).toHaveClass("wui-autocomplete__input", "outer");
    expect(input).toHaveAttribute("id", "v-id");
    expect(input).toHaveAttribute("data-testid", "v-input");
    expect(input).toHaveAttribute("aria-label", "v-label");
    await vueFocus(input);
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(root.querySelector("ul").hidden).toBe(true);
    await vueInput(input, "y");
    expect(onUpdate).toHaveBeenCalledWith("y");
    expect(onChange).toHaveBeenCalledWith("y");

    const loadingView = await mountVue(() =>
      h(VueAutoComplete, { options: ["One"], modelValue: "zz", open: true, loading: true, disabled: true })
    );
    const loadingRoot = loadingView.host.firstElementChild;
    expect(loadingRoot.querySelector("input")).toBeDisabled();
    expect(loadingRoot.querySelector("ul").hidden).toBe(false);
    expect(loadingRoot.querySelector(".wui-autocomplete__empty").textContent).toBe("加载中…");

    const emptyView = await mountVue(() =>
      h(VueAutoComplete, { options: ["One"], modelValue: "zz", open: true })
    );
    expect(emptyView.host.querySelector(".wui-autocomplete__empty").textContent).toBe("无匹配项");
  });
});

describe("Mentions (React + Vue)", () => {
  it("React Mentions exports default === named, opens on prefix, respects word boundary and inserts mention", () => {
    expect(ReactMentionsDefault).toBe(ReactMentions);
    const onChange = vi.fn();
    const onSelect = vi.fn();
    const { container } = render(
      <ReactMentions
        options={["alice", { value: "bob", label: "Bob" }]}
        placeholder="写点什么"
        onChange={onChange}
        onSelect={onSelect}
      />
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-mentions");
    const textarea = root.querySelector("textarea");
    const listbox = root.querySelector("ul");
    expect(textarea).toHaveAttribute("role", "combobox");
    expect(textarea).toHaveAttribute("rows", "4");
    expect(textarea).toHaveAttribute("aria-controls", listbox.id);
    expect(listbox.hidden).toBe(true);

    fireEvent.change(textarea, { target: { value: "@" } });
    expect(onChange).toHaveBeenLastCalledWith("@");
    expect(listbox.hidden).toBe(false);
    expect(textarea).toHaveAttribute("aria-expanded", "true");
    expect(Array.from(listbox.querySelectorAll("[role='option']")).map((n) => n.textContent)).toEqual([
      "alice",
      "Bob",
    ]);

    fireEvent.change(textarea, { target: { value: "@bo" } });
    expect(Array.from(listbox.querySelectorAll("[role='option']")).map((n) => n.textContent)).toEqual([
      "Bob",
    ]);
    fireEvent.mouseDown(listbox.querySelector("[role='option']"));
    expect(onChange).toHaveBeenLastCalledWith("@bob ");
    expect(onSelect).toHaveBeenCalledWith("bob", expect.objectContaining({ value: "bob", label: "Bob" }));
    expect(textarea.value).toBe("@bob ");
    expect(listbox.hidden).toBe(true);

    fireEvent.change(textarea, { target: { value: "user@example.com" } });
    expect(listbox.hidden).toBe(true);

    fireEvent.change(textarea, { target: { value: "hi @bo" } });
    expect(listbox.hidden).toBe(false);
    expect(Array.from(listbox.querySelectorAll("[role='option']")).map((n) => n.textContent)).toEqual([
      "Bob",
    ]);
  });

  it("React Mentions supports keyboard insert, preserves Enter without active option, and forwards rest to textarea", () => {
    const onChange = vi.fn();
    const onSelect = vi.fn();
    const view = render(
      <ReactMentions
        options={[
          { value: "ann", label: "Ann" },
          { value: "alan", label: "Alan", disabled: true },
          { value: "bob", label: "Bob" },
        ]}
        onChange={onChange}
        onSelect={onSelect}
        className="extra"
        style={{ width: 120 }}
        id="m-id"
        name="m-name"
        rows={6}
        data-testid="m"
      />
    );
    const root = view.container.firstElementChild;
    expect(root).toHaveClass("wui-mentions", "extra");
    expect(root).toHaveStyle({ width: "120px" });
    expect(root).not.toHaveAttribute("data-testid");
    const textarea = root.querySelector("textarea");
    const listbox = root.querySelector("ul");
    expect(textarea).toHaveAttribute("id", "m-id");
    expect(textarea).toHaveAttribute("name", "m-name");
    expect(textarea).toHaveAttribute("rows", "6");
    expect(textarea).toHaveAttribute("data-testid", "m");

    fireEvent.change(textarea, { target: { value: "@" } });
    fireEvent.keyDown(textarea, { key: "ArrowDown" });
    let options = Array.from(listbox.querySelectorAll("[role='option']"));
    expect(options[0]).toHaveClass("wui-mentions__option--active");
    fireEvent.keyDown(textarea, { key: "ArrowDown" });
    expect(options[2]).toHaveClass("wui-mentions__option--active");
    fireEvent.keyDown(textarea, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("bob", expect.objectContaining({ value: "bob", label: "Bob" }));
    expect(onChange).toHaveBeenLastCalledWith("@bob ");
    expect(textarea.value).toBe("@bob ");

    fireEvent.change(textarea, { target: { value: "hello @" } });
    const callsBefore = onChange.mock.calls.length;
    fireEvent.keyDown(textarea, { key: "Enter" });
    expect(onChange.mock.calls.length).toBe(callsBefore);
    expect(textarea.value).toBe("hello @");
    expect(listbox.hidden).toBe(false);
    fireEvent.keyDown(textarea, { key: "Escape" });
    expect(listbox.hidden).toBe(true);

    const loadingView = render(<ReactMentions options={[]} loading placeholder="x" />);
    const loadingTextarea = loadingView.container.querySelector("textarea");
    fireEvent.change(loadingTextarea, { target: { value: "@" } });
    expect(loadingView.container.querySelector(".wui-mentions__empty").textContent).toBe("加载中…");
    loadingView.rerender(<ReactMentions options={[]} placeholder="x" />);
    expect(loadingView.container.querySelector(".wui-mentions__empty").textContent).toBe("无匹配项");
  });

  it("Vue Mentions emits update:modelValue/change/select, supports keyboard insert and word boundary", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const onSelect = vi.fn();
    const { host } = await mountVue(() =>
      h(VueMentions, {
        options: ["alice", { value: "bob", label: "Bob" }],
        placeholder: "写点什么",
        "onUpdate:modelValue": onUpdate,
        onChange,
        onSelect,
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-mentions");
    const textarea = root.querySelector("textarea");
    const listbox = root.querySelector("ul");
    expect(textarea).toHaveAttribute("rows", "4");
    expect(listbox.hidden).toBe(true);

    await vueInput(textarea, "@");
    expect(onUpdate).toHaveBeenLastCalledWith("@");
    expect(onChange).toHaveBeenLastCalledWith("@");
    expect(listbox.hidden).toBe(false);
    const options = Array.from(listbox.querySelectorAll("[role='option']"));
    expect(options.map((n) => n.textContent)).toEqual(["alice", "Bob"]);

    await vueKeyDown(textarea, "ArrowDown");
    expect(options[0]).toHaveClass("wui-mentions__option--active");
    await vueKeyDown(textarea, "ArrowDown");
    expect(options[1]).toHaveClass("wui-mentions__option--active");
    await vueKeyDown(textarea, "Enter");
    expect(onSelect).toHaveBeenCalledWith("bob", expect.objectContaining({ value: "bob", label: "Bob" }));
    expect(onUpdate).toHaveBeenLastCalledWith("@bob ");
    expect(onChange).toHaveBeenLastCalledWith("@bob ");
    expect(textarea.value).toBe("@bob ");
    expect(listbox.hidden).toBe(true);

    await vueInput(textarea, "a@b");
    expect(listbox.hidden).toBe(true);

    await vueInput(textarea, "hi @bo");
    expect(listbox.hidden).toBe(false);
    expect(Array.from(listbox.querySelectorAll("[role='option']")).map((n) => n.textContent)).toEqual([
      "Bob",
    ]);
  });

  it("Vue Mentions forwards attrs to textarea, supports custom prefix, loading and empty states", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const attrsView = await mountVue(() =>
      h(VueMentions, {
        options: ["tag"],
        prefix: "#",
        rows: 6,
        loading: true,
        disabled: true,
        id: "m-id",
        placeholder: "p",
        className: "from-prop",
        class: "outer",
        style: { width: "140px" },
        "data-testid": "vm",
        "onUpdate:modelValue": onUpdate,
        onChange,
      })
    );
    const root = attrsView.host.firstElementChild;
    expect(root).toHaveClass("wui-mentions", "from-prop");
    expect(root).not.toHaveClass("outer");
    expect(root).toHaveStyle({ width: "140px" });
    const textarea = root.querySelector("textarea");
    expect(textarea).toHaveClass("wui-mentions__textarea", "outer");
    expect(textarea).toHaveAttribute("rows", "6");
    expect(textarea).toHaveAttribute("id", "m-id");
    expect(textarea).toHaveAttribute("data-testid", "vm");
    expect(textarea).toBeDisabled();
    await vueInput(textarea, "#");
    expect(onUpdate).toHaveBeenLastCalledWith("#");
    expect(onChange).toHaveBeenLastCalledWith("#");
    expect(root.querySelector(".wui-mentions__empty").textContent).toBe("加载中…");

    const prefixView = await mountVue(() =>
      h(VueMentions, { options: ["tag"], prefix: "#", onChange })
    );
    const textarea2 = prefixView.host.querySelector("textarea");
    const listbox2 = prefixView.host.querySelector("ul");
    await vueInput(textarea2, "@t");
    expect(listbox2.hidden).toBe(true);
    await vueInput(textarea2, "#t");
    expect(listbox2.hidden).toBe(false);
    expect(Array.from(listbox2.querySelectorAll("[role='option']")).map((n) => n.textContent)).toEqual([
      "tag",
    ]);
    await vueInput(textarea2, "#zz");
    expect(prefixView.host.querySelector(".wui-mentions__empty").textContent).toBe("无匹配项");
  });
});

describe("QRCode (React + Vue)", () => {
  it("React QRCode exports default === named and renders an SVG with default geometry and colors", () => {
    expect(ReactQRCodeDefault).toBe(ReactQRCode);
    const { container } = render(<ReactQRCode value="hello" />);
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-qr-code");
    const svg = root.querySelector("svg");
    expect(svg).toHaveAttribute("width", "128");
    expect(svg).toHaveAttribute("height", "128");
    expect(svg).toHaveAttribute("viewBox", "0 0 29 29");
    expect(svg).toHaveAttribute("role", "img");
    expect(svg).toHaveAttribute("aria-label", "QR code: hello");
    const rects = svg.querySelectorAll("rect");
    expect(rects.length).toBeGreaterThan(20);
    expect(rects[0]).toHaveAttribute("width", "29");
    expect(rects[0]).toHaveAttribute("height", "29");
    expect(rects[0]).toHaveAttribute("fill", "#ffffff");
    expect(rects[1]).toHaveAttribute("width", "1");
    expect(rects[1]).toHaveAttribute("height", "1");
    expect(rects[1]).toHaveAttribute("fill", "#000000");

    const custom = render(
      <ReactQRCode
        value="hello"
        level="H"
        size={200}
        margin={0}
        bgColor="#fff"
        fgColor="#123456"
        className="extra"
        data-testid="q"
        id="q1"
      />
    );
    const customRoot = custom.container.firstElementChild;
    expect(customRoot).toHaveClass("wui-qr-code", "extra");
    expect(customRoot).toHaveAttribute("data-testid", "q");
    expect(customRoot).toHaveAttribute("id", "q1");
    const customSvg = customRoot.querySelector("svg");
    expect(customSvg).toHaveAttribute("width", "200");
    expect(customSvg).toHaveAttribute("viewBox", "0 0 21 21");
    expect(customSvg.querySelector("rect")).toHaveAttribute("fill", "#fff");
    expect(customSvg.querySelectorAll("rect")[1]).toHaveAttribute("fill", "#123456");
  });

  it("React QRCode falls back to an error placeholder and generator rejects invalid inputs", () => {
    const long = "a".repeat(400);
    const { container } = render(<ReactQRCode value={long} level="H" />);
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-qr-code", "wui-qr-code--error");
    expect(root).toHaveAttribute("role", "img");
    expect(root).toHaveAttribute("aria-label", "二维码生成失败");
    expect(root.querySelector("svg")).toBeNull();
    expect(root.querySelector(".wui-qr-code__error").textContent).toBe("内容过长，无法生成二维码");

    const nonString = render(<ReactQRCode value={123} />);
    expect(nonString.container.firstElementChild).toHaveClass("wui-qr-code--error");

    const fallbackLevel = render(<ReactQRCode value="hello" level="Z" />);
    expect(fallbackLevel.container.querySelector("svg")).not.toBeNull();

    const matrix = generateQRCode("hello", { level: 1 });
    expect(matrix).toHaveLength(21);
    expect(matrix.every((row) => row.length === 21)).toBe(true);
    expect(matrix.flat().every((cell) => cell === 0 || cell === 1)).toBe(true);
    expect(() => generateQRCode(123)).toThrow(/text must be a string/);
    expect(() => generateQRCode("x", { level: 9 })).toThrow(/level must be an integer/);
    expect(() => generateQRCode("x", { version: 11 })).toThrow(/version must be an integer/);
    expect(() => generateQRCode(long, { level: 3 })).toThrow(/data too large/);
  });

  it("Vue QRCode renders SVG with custom props and merges attrs/classes on root", async () => {
    const { host } = await mountVue(() =>
      h(VueQRCode, {
        value: "hello",
        level: "H",
        size: 200,
        margin: 0,
        bgColor: "#fff",
        fgColor: "#000",
        className: "extra",
        class: "outer",
        style: { opacity: 0.9 },
        "data-testid": "vq",
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-qr-code", "extra", "outer");
    expect(root).toHaveAttribute("data-testid", "vq");
    expect(root).toHaveStyle({ opacity: "0.9" });
    const svg = root.querySelector("svg");
    expect(svg).toHaveAttribute("width", "200");
    expect(svg).toHaveAttribute("height", "200");
    expect(svg).toHaveAttribute("viewBox", "0 0 21 21");
    expect(svg).toHaveAttribute("aria-label", "QR code: hello");
    const rects = svg.querySelectorAll("rect");
    expect(rects[0]).toHaveAttribute("width", "21");
    expect(rects[0]).toHaveAttribute("fill", "#fff");
    expect(rects[1]).toHaveAttribute("fill", "#000");
  });

  it("Vue QRCode renders error placeholder with attrs and className for oversized content", async () => {
    const { host } = await mountVue(() =>
      h(VueQRCode, {
        value: "a".repeat(400),
        level: "H",
        className: "extra",
        "data-testid": "vq-err",
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-qr-code", "wui-qr-code--error", "extra");
    expect(root).toHaveAttribute("data-testid", "vq-err");
    expect(root).toHaveAttribute("role", "img");
    expect(root).toHaveAttribute("aria-label", "二维码生成失败");
    expect(root.querySelector("svg")).toBeNull();
    expect(root.querySelector(".wui-qr-code__error").textContent).toBe("内容过长，无法生成二维码");
  });
});

describe("Watermark (React + Vue)", () => {
  it("React Watermark exports default === named and renders no overlay when content and image are empty", () => {
    expect(ReactWatermarkDefault).toBe(ReactWatermark);
    const { container } = render(
      <ReactWatermark data-testid="wm" id="w1" className="extra" style={{ height: 100 }}>
        内容
      </ReactWatermark>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-watermark", "extra");
    expect(root).toHaveAttribute("data-testid", "wm");
    expect(root).toHaveAttribute("id", "w1");
    expect(root).toHaveStyle({ height: "100px" });
    expect(root.textContent).toBe("内容");
    expect(root.querySelector(".wui-watermark__overlay")).toBeNull();
    expect(getContextSpy).not.toHaveBeenCalled();
  });

  it("React Watermark paints text lines on canvas, renders overlay and calls onRemove when overlay is removed", async () => {
    const onRemove = vi.fn();
    const { container } = render(
      <ReactWatermark
        content={["第一行", "第二行"]}
        width={100}
        height={50}
        gap={[20, 10]}
        rotate={-30}
        fontSize={20}
        fontColor="#f00"
        fontFamily="TestFont"
        zIndex={99}
        onRemove={onRemove}
      >
        <span>child</span>
      </ReactWatermark>
    );
    const root = container.firstElementChild;
    expect(root.querySelector("span").textContent).toBe("child");
    expect(getContextSpy).toHaveBeenCalledTimes(1);
    expect(canvasCtx.translate).toHaveBeenCalledWith(60, 30);
    expect(canvasCtx.rotate).toHaveBeenCalledWith((-30 * Math.PI) / 180);
    expect(canvasCtx.font).toBe("20px TestFont");
    expect(canvasCtx.fillStyle).toBe("#f00");
    expect(canvasCtx.textAlign).toBe("center");
    expect(canvasCtx.textBaseline).toBe("middle");
    expect(canvasCtx.fillText).toHaveBeenNthCalledWith(1, "第一行", 0, -15);
    expect(canvasCtx.fillText).toHaveBeenNthCalledWith(2, "第二行", 0, 15);
    expect(toDataURLSpy).toHaveBeenCalledTimes(1);

    const overlay = root.querySelector(".wui-watermark__overlay");
    expect(overlay).not.toBeNull();
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay.style.zIndex).toBe("99");
    expect(overlay.style.backgroundImage).toContain("data:image/png;base64,stub");

    await act(async () => {
      overlay.remove();
      await nextMacroTick();
    });
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("Vue Watermark renders overlay on mount, forwards attrs, renders slot and emits remove", async () => {
    const onRemove = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueWatermark,
        {
          content: "Vue 水印",
          width: 100,
          height: 60,
          gap: [10, 10],
          rotate: -45,
          fontSize: 18,
          fontColor: "#00f",
          fontFamily: "VueFont",
          zIndex: 7,
          className: "from-prop",
          class: "outer",
          style: { width: "200px" },
          "data-testid": "vw",
          onRemove,
        },
        { default: () => h("span", null, "slot-content") }
      )
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-watermark", "from-prop", "outer");
    expect(root).toHaveAttribute("data-testid", "vw");
    expect(root).toHaveStyle({ width: "200px" });
    expect(root.querySelector("span").textContent).toBe("slot-content");
    expect(canvasCtx.translate).toHaveBeenCalledWith(55, 35);
    expect(canvasCtx.rotate).toHaveBeenCalledWith((-45 * Math.PI) / 180);
    expect(canvasCtx.font).toBe("18px VueFont");
    expect(canvasCtx.fillStyle).toBe("#00f");
    expect(canvasCtx.fillText).toHaveBeenCalledWith("Vue 水印", 0, 0);

    const overlay = root.querySelector(".wui-watermark__overlay");
    expect(overlay).not.toBeNull();
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay.style.zIndex).toBe("7");
    expect(overlay.style.backgroundImage).toContain("data:image/png;base64,stub");

    await act(async () => {
      overlay.remove();
      await nextMacroTick();
      await nextTick();
    });
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("Vue Watermark handles empty content, image load success and image error fallback", async () => {
    const emptyView = await mountVue(() => h(VueWatermark, { content: "" }));
    expect(emptyView.host.querySelector(".wui-watermark__overlay")).toBeNull();
    expect(getContextSpy).not.toHaveBeenCalled();

    vi.stubGlobal("Image", FakeImage);
    const imageView = await mountVue(() =>
      h(VueWatermark, { image: "ok.png", width: 80, height: 40 })
    );
    expect(canvasCtx.drawImage).toHaveBeenCalledWith(expect.any(FakeImage), -40, -20, 80, 40);
    const imageOverlay = imageView.host.querySelector(".wui-watermark__overlay");
    expect(imageOverlay).not.toBeNull();
    expect(imageOverlay.style.backgroundImage).toContain("data:image/png;base64,stub");

    const failView = await mountVue(() => h(VueWatermark, { image: "fail.png" }));
    expect(failView.host.querySelector(".wui-watermark__overlay")).toBeNull();
  });
});

describe("Typography (React + Vue)", () => {
  it("React Typography exports namespace object and TypographyTitle renders heading with level/type/rest", () => {
    expect(ReactTypographyDefault).toBe(ReactTypographyObject);
    expect(ReactTypographyObject.Title).toBe(TypographyTitle);
    expect(ReactTypographyObject.Text).toBe(TypographyText);
    expect(ReactTypographyObject.Paragraph).toBe(TypographyParagraph);
    expect(ReactTypographyObject.Link).toBe(TypographyLink);
    const { container } = render(
      <TypographyTitle level={2} type="danger" id="t" className="x" data-testid="tt">
        标题
      </TypographyTitle>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("H2");
    expect(root).toHaveClass(
      "wui-typography-title",
      "wui-typography-title--2",
      "wui-typography-title--danger",
      "x"
    );
    expect(root).toHaveAttribute("id", "t");
    expect(root).toHaveAttribute("data-testid", "tt");
    expect(root.textContent).toBe("标题");

    const fallback = render(<TypographyTitle>默认</TypographyTitle>);
    expect(fallback.container.firstElementChild.tagName).toBe("H1");
    expect(fallback.container.firstElementChild).toHaveClass("wui-typography-title--1");
  });

  it("React TypographyText resolves semantic tags by priority and adds type/disabled/mark/code classes", () => {
    const plain = render(
      <TypographyText type="warning" disabled>
        文本
      </TypographyText>
    );
    const plainRoot = plain.container.firstElementChild;
    expect(plainRoot.tagName).toBe("SPAN");
    expect(plainRoot).toHaveClass(
      "wui-typography-text",
      "wui-typography-text--warning",
      "wui-typography-text--disabled"
    );
    expect(plainRoot).not.toHaveClass("wui-typography-text--mark");

    const mark = render(<TypographyText mark>mark</TypographyText>);
    expect(mark.container.firstElementChild.tagName).toBe("MARK");
    expect(mark.container.firstElementChild).toHaveClass("wui-typography-text--mark");

    const code = render(
      <TypographyText mark code>
        code
      </TypographyText>
    );
    const codeRoot = code.container.firstElementChild;
    expect(codeRoot.tagName).toBe("CODE");
    expect(codeRoot).toHaveClass(
      "wui-typography-text",
      "wui-typography-text--mark",
      "wui-typography-text--code"
    );

    const underline = render(
      <TypographyText underline delete>
        u
      </TypographyText>
    );
    expect(underline.container.firstElementChild.tagName).toBe("U");

    const strong = render(<TypographyText strong>s</TypographyText>);
    expect(strong.container.firstElementChild.tagName).toBe("STRONG");
    expect(strong.container.firstElementChild).not.toHaveClass("wui-typography-text--strong");
  });

  it("React TypographyParagraph wraps inner semantic tags and TypographyLink adds rel for _blank", () => {
    const para = render(
      <TypographyParagraph
        type="success"
        mark
        code
        className="p"
        data-testid="para"
        style={{ marginTop: 0 }}
      >
        段落
      </TypographyParagraph>
    );
    const paraRoot = para.container.firstElementChild;
    expect(paraRoot.tagName).toBe("P");
    expect(paraRoot).toHaveClass(
      "wui-typography-paragraph",
      "wui-typography-paragraph--success",
      "wui-typography-paragraph--mark",
      "wui-typography-paragraph--code",
      "p"
    );
    expect(paraRoot).toHaveAttribute("data-testid", "para");
    expect(paraRoot).toHaveStyle({ marginTop: "0px" });
    expect(paraRoot.firstElementChild.tagName).toBe("CODE");

    const strongPara = render(
      <TypographyParagraph strong underline delete>
        s
      </TypographyParagraph>
    );
    expect(strongPara.container.firstElementChild.firstElementChild.tagName).toBe("STRONG");
    expect(strongPara.container.firstElementChild).not.toHaveClass("wui-typography-paragraph--code");

    const plainPara = render(<TypographyParagraph>plain</TypographyParagraph>);
    expect(plainPara.container.firstElementChild.children.length).toBe(0);

    const link = render(
      <TypographyLink
        href="https://example.com"
        target="_blank"
        className="lnk"
        data-testid="lnk"
        rel="custom"
      >
        链接
      </TypographyLink>
    );
    const linkRoot = link.container.firstElementChild;
    expect(linkRoot.tagName).toBe("A");
    expect(linkRoot).toHaveClass("wui-typography-link", "lnk");
    expect(linkRoot).toHaveAttribute("href", "https://example.com");
    expect(linkRoot).toHaveAttribute("target", "_blank");
    expect(linkRoot).toHaveAttribute("rel", "custom noopener noreferrer");
    expect(linkRoot).toHaveAttribute("data-testid", "lnk");

    const plainLink = render(<TypographyLink href="/x" rel="custom">x</TypographyLink>);
    const plainLinkRoot = plainLink.container.firstElementChild;
    expect(plainLinkRoot).toHaveAttribute("rel", "custom");
    expect(plainLinkRoot).not.toHaveAttribute("target");
  });

  it("Vue Typography wrapper and TypographyTitle render slots, attrs and heading classes", async () => {
    const wrapperView = await mountVue(() =>
      h(
        VueTypography,
        { className: "wrap", class: "outer", "data-testid": "ty", style: { color: "red" } },
        { default: () => h("span", null, "内容") }
      )
    );
    const wrapper = wrapperView.host.firstElementChild;
    expect(wrapper.tagName).toBe("DIV");
    expect(wrapper).toHaveClass("wui-typography", "wrap", "outer");
    expect(wrapper).toHaveAttribute("data-testid", "ty");
    expect(wrapper).toHaveStyle({ color: "rgb(255, 0, 0)" });
    expect(wrapper.querySelector("span").textContent).toBe("内容");

    const titleView = await mountVue(() =>
      h(
        VueTypographyTitle,
        {
          level: 3,
          type: "secondary",
          id: "h1",
          className: "ht",
          class: "outer",
          style: { marginBottom: "4px" },
          "data-testid": "vt",
        },
        { default: () => "标题" }
      )
    );
    const title = titleView.host.firstElementChild;
    expect(title.tagName).toBe("H3");
    expect(title).toHaveClass(
      "wui-typography-title",
      "wui-typography-title--3",
      "wui-typography-title--secondary",
      "ht",
      "outer"
    );
    expect(title).toHaveAttribute("id", "h1");
    expect(title).toHaveAttribute("data-testid", "vt");
    expect(title).toHaveStyle({ marginBottom: "4px" });
    expect(title.textContent).toBe("标题");

    const defaultTitle = await mountVue(() => h(VueTypographyTitle, null, { default: () => "默认" }));
    expect(defaultTitle.host.firstElementChild.tagName).toBe("H1");
    expect(defaultTitle.host.firstElementChild).toHaveClass("wui-typography-title--1");
  });

  it("Vue TypographyText resolves semantic tags by priority and merges className/attrs", async () => {
    const textView = await mountVue(() =>
      h(
        VueTypographyText,
        {
          type: "warning",
          disabled: true,
          mark: true,
          code: true,
          className: "t",
          class: "outer",
          "data-testid": "vtext",
        },
        { default: () => "文本" }
      )
    );
    const text = textView.host.firstElementChild;
    expect(text.tagName).toBe("CODE");
    expect(text).toHaveClass(
      "wui-typography-text",
      "wui-typography-text--warning",
      "wui-typography-text--disabled",
      "wui-typography-text--mark",
      "wui-typography-text--code",
      "t",
      "outer"
    );
    expect(text).toHaveAttribute("data-testid", "vtext");
    expect(text.textContent).toBe("文本");

    const underlineView = await mountVue(() =>
      h(VueTypographyText, { underline: true, delete: true }, { default: () => "u" })
    );
    expect(underlineView.host.firstElementChild.tagName).toBe("U");

    const strongView = await mountVue(() =>
      h(VueTypographyText, { strong: true }, { default: () => "s" })
    );
    expect(strongView.host.firstElementChild.tagName).toBe("STRONG");
    expect(strongView.host.firstElementChild).not.toHaveClass("wui-typography-text--strong");

    const plainView = await mountVue(() => h(VueTypographyText, null, { default: () => "p" }));
    expect(plainView.host.firstElementChild.tagName).toBe("SPAN");
  });

  it("Vue TypographyParagraph and TypographyLink render semantic wrappers, rel and attrs", async () => {
    const paraView = await mountVue(() =>
      h(
        VueTypographyParagraph,
        {
          type: "warning",
          mark: true,
          code: true,
          strong: true,
          className: "vp",
          class: "outer",
          "data-testid": "para",
          style: { marginTop: "2px" },
        },
        { default: () => "段落" }
      )
    );
    const para = paraView.host.firstElementChild;
    expect(para.tagName).toBe("P");
    expect(para).toHaveClass(
      "wui-typography-paragraph",
      "wui-typography-paragraph--warning",
      "wui-typography-paragraph--mark",
      "wui-typography-paragraph--code",
      "vp",
      "outer"
    );
    expect(para).toHaveAttribute("data-testid", "para");
    expect(para).toHaveStyle({ marginTop: "2px" });
    expect(para.firstElementChild.tagName).toBe("STRONG");
    expect(para.firstElementChild.textContent).toBe("段落");

    const underlinePara = await mountVue(() =>
      h(VueTypographyParagraph, { underline: true }, { default: () => "u" })
    );
    expect(underlinePara.host.firstElementChild.firstElementChild.tagName).toBe("U");

    const plainPara = await mountVue(() => h(VueTypographyParagraph, null, { default: () => "plain" }));
    expect(plainPara.host.firstElementChild.children.length).toBe(0);

    const linkView = await mountVue(() =>
      h(
        VueTypographyLink,
        {
          href: "https://example.com",
          target: "_blank",
          className: "vl",
          class: "outer",
          "data-testid": "vlink",
          style: { color: "blue" },
        },
        { default: () => "链接" }
      )
    );
    const link = linkView.host.firstElementChild;
    expect(link.tagName).toBe("A");
    expect(link).toHaveClass("wui-typography-link", "vl", "outer");
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAttribute("data-testid", "vlink");
    expect(link).toHaveStyle({ color: "rgb(0, 0, 255)" });
    expect(link.textContent).toBe("链接");

    const plainLink = await mountVue(() =>
      h(VueTypographyLink, { href: "/x" }, { default: () => "x" })
    );
    const plainLinkEl = plainLink.host.firstElementChild;
    expect(plainLinkEl).not.toHaveAttribute("rel");
    expect(plainLinkEl).not.toHaveAttribute("target");
  });
});

describe("Statistic (React + Vue)", () => {
  it("React Statistic exports default === named and formats numbers with grouping and precision", () => {
    expect(ReactStatisticDefault).toBe(ReactStatistic);
    const basic = render(
      <ReactStatistic title="总销售额" value={1234567.891} prefix="¥" suffix="元" />
    );
    const root = basic.container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-statistic");
    expect(root).not.toHaveAttribute("aria-busy");
    expect(root.querySelector(".wui-statistic__title").textContent).toBe("总销售额");
    expect(root.querySelector(".wui-statistic__prefix").textContent).toBe("¥");
    expect(root.querySelector(".wui-statistic__value").textContent).toBe("1,234,567.891");
    expect(root.querySelector(".wui-statistic__suffix").textContent).toBe("元");

    const precision = render(
      <ReactStatistic value={1234.5} precision={2} groupSeparator=" " />
    );
    expect(precision.container.querySelector(".wui-statistic__value").textContent).toBe("1 234.50");

    const noSep = render(<ReactStatistic value={1234.5} groupSeparator="" />);
    expect(noSep.container.querySelector(".wui-statistic__value").textContent).toBe("1234.5");
  });

  it("React Statistic uses formatter raw value, keeps strings/zero, and exposes loading/rest", () => {
    const formatter = vi.fn((value) => "#" + value);
    const { container } = render(
      <ReactStatistic
        value={42}
        precision={2}
        formatter={formatter}
        loading
        title=""
        className="extra"
        style={{ margin: 2 }}
        data-testid="st"
      />
    );
    const root = container.firstElementChild;
    expect(formatter).toHaveBeenCalledWith(42);
    expect(root).toHaveClass("wui-statistic", "wui-statistic--loading", "extra");
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(root).toHaveAttribute("data-testid", "st");
    expect(root).toHaveStyle({ margin: "2px" });
    expect(root.querySelector(".wui-statistic__title")).toBeNull();
    expect(root.querySelector(".wui-statistic__prefix")).toBeNull();
    expect(root.querySelector(".wui-statistic__suffix")).toBeNull();
    expect(root.querySelector(".wui-statistic__value").textContent).toBe("#42");

    expect(
      render(<ReactStatistic value="文本" />).container.querySelector(".wui-statistic__value").textContent
    ).toBe("文本");
    expect(
      render(<ReactStatistic value={null} />).container.querySelector(".wui-statistic__value").textContent
    ).toBe("");
    expect(
      render(<ReactStatistic value={0} />).container.querySelector(".wui-statistic__value").textContent
    ).toBe("0");
  });

  it("Vue Statistic renders title/prefix/value/suffix, valueStyle, loading and root attrs", async () => {
    const { host } = await mountVue(() =>
      h(VueStatistic, {
        title: "总额",
        value: 1234.5,
        precision: 2,
        prefix: "¥",
        suffix: "元",
        valueStyle: { color: "red" },
        className: "vs",
        class: "outer",
        style: { marginTop: "2px" },
        "data-testid": "vs1",
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-statistic", "vs", "outer");
    expect(root).toHaveAttribute("data-testid", "vs1");
    expect(root).toHaveStyle({ marginTop: "2px" });
    expect(root).not.toHaveAttribute("aria-busy");
    expect(root.querySelector(".wui-statistic__title").textContent).toBe("总额");
    expect(root.querySelector(".wui-statistic__prefix").textContent).toBe("¥");
    const value = root.querySelector(".wui-statistic__value");
    expect(value.textContent).toBe("1,234.50");
    expect(value).toHaveStyle({ color: "rgb(255, 0, 0)" });
    expect(root.querySelector(".wui-statistic__suffix").textContent).toBe("元");

    const loadingView = await mountVue(() =>
      h(VueStatistic, { value: 10, loading: true, groupSeparator: "" })
    );
    const loadingRoot = loadingView.host.firstElementChild;
    expect(loadingRoot).toHaveClass("wui-statistic", "wui-statistic--loading");
    expect(loadingRoot).toHaveAttribute("aria-busy", "true");
    expect(loadingRoot.querySelector(".wui-statistic__title")).toBeNull();
  });

  it("Vue Statistic supports title/prefix/suffix slots, VNode title prop, formatter and empty values", async () => {
    const slotsView = await mountVue(() =>
      h(
        VueStatistic,
        { value: 7 },
        {
          title: () => h("em", null, "标题插槽"),
          prefix: () => h("b", null, "P"),
          suffix: () => h("i", null, "S"),
        }
      )
    );
    const slotsRoot = slotsView.host.firstElementChild;
    expect(slotsRoot.querySelector(".wui-statistic__title em").textContent).toBe("标题插槽");
    expect(slotsRoot.querySelector(".wui-statistic__prefix b").textContent).toBe("P");
    expect(slotsRoot.querySelector(".wui-statistic__suffix i").textContent).toBe("S");
    expect(slotsRoot.querySelector(".wui-statistic__value").textContent).toBe("7");

    const vnodeView = await mountVue(() =>
      h(VueStatistic, {
        value: 1,
        title: h("span", { class: "vnode-title" }, "VNode标题"),
      })
    );
    expect(vnodeView.host.querySelector(".wui-statistic__title .vnode-title").textContent).toBe(
      "VNode标题"
    );

    const formatter = vi.fn((value) => (value === null ? "空值" : "#" + value));
    const formatterView = await mountVue(() =>
      h(VueStatistic, { value: null, formatter, precision: 2 })
    );
    expect(formatter).toHaveBeenCalledWith(null);
    expect(formatterView.host.querySelector(".wui-statistic__value").textContent).toBe("空值");

    const stringView = await mountVue(() => h(VueStatistic, { value: "文本" }));
    expect(stringView.host.querySelector(".wui-statistic__value").textContent).toBe("文本");
  });
});

describe("Segmented (React + Vue)", () => {
  it("React Segmented exports default === named and selects the first enabled option by default", () => {
    expect(ReactSegmentedDefault).toBe(ReactSegmented);
    const { container } = render(
      <ReactSegmented
        options={[
          { label: "列表", value: "list" },
          { label: "网格", value: "grid", disabled: true },
          { label: "看板", value: "board" },
        ]}
        className="extra"
        style={{ margin: 1 }}
        data-testid="seg"
      />
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-segmented", "extra");
    expect(root).toHaveAttribute("role", "radiogroup");
    expect(root).toHaveAttribute("data-testid", "seg");
    expect(root).toHaveStyle({ margin: "1px" });
    const thumb = root.querySelector(".wui-segmented__thumb");
    expect(thumb).toHaveAttribute("aria-hidden", "true");
    expect(thumb).toHaveStyle({ opacity: "1", width: "0px", transform: "translateX(0px)" });
    const buttons = root.querySelectorAll("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0]).toHaveAttribute("type", "button");
    expect(buttons[0]).toHaveAttribute("role", "radio");
    expect(buttons[0]).toHaveAttribute("aria-checked", "true");
    expect(buttons[0]).toHaveClass("wui-segmented__item--active");
    expect(buttons[0]).toHaveAttribute("tabindex", "0");
    expect(buttons[0].textContent).toContain("列表");
    expect(buttons[1]).toHaveAttribute("aria-checked", "false");
    expect(buttons[1]).toBeDisabled();
    expect(buttons[1]).toHaveClass("wui-segmented__item--disabled");
    expect(buttons[1]).toHaveAttribute("tabindex", "-1");
  });

  it("React Segmented supports block/size/disabled props and uncontrolled/controlled click behavior", () => {
    const onChange = vi.fn();
    const view = render(
      <ReactSegmented
        options={[
          { label: "A", value: "a" },
          { label: "B", value: "b" },
          { label: "C", value: "c" },
        ]}
        defaultValue="c"
        size="large"
        block
        onChange={onChange}
      />
    );
    const root = view.container.firstElementChild;
    expect(root).toHaveClass("wui-segmented", "wui-segmented--block", "wui-segmented--large");
    const buttons = root.querySelectorAll("button");
    expect(buttons[2]).toHaveAttribute("aria-checked", "true");
    expect(buttons[2]).toHaveAttribute("tabindex", "0");
    fireEvent.click(buttons[0]);
    expect(onChange).toHaveBeenCalledWith("a");
    expect(buttons[0]).toHaveAttribute("aria-checked", "true");
    expect(buttons[2]).toHaveAttribute("aria-checked", "false");

    const controlledOnChange = vi.fn();
    const controlled = render(
      <ReactSegmented
        options={[
          { label: "A", value: "a" },
          { label: "B", value: "b", disabled: true },
        ]}
        value="b"
        onChange={controlledOnChange}
      />
    );
    const controlledButtons = controlled.container.querySelectorAll("button");
    expect(controlledButtons[0]).toHaveAttribute("aria-checked", "true");
    expect(controlledButtons[1]).toHaveAttribute("aria-checked", "false");
    fireEvent.click(controlledButtons[0]);
    expect(controlledOnChange).toHaveBeenCalledWith("a");
    expect(controlledButtons[0]).toHaveAttribute("aria-checked", "true");

    const disabledView = render(
      <ReactSegmented
        options={[{ label: "A", value: "a" }]}
        disabled
        size="small"
        onChange={vi.fn()}
      />
    );
    const disabledRoot = disabledView.container.firstElementChild;
    expect(disabledRoot).toHaveClass("wui-segmented", "wui-segmented--small");
    expect(disabledRoot.querySelector("button")).toBeDisabled();
  });

  it("React Segmented navigates enabled options with arrow/Home/End keys and ignores modifier keys", () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactSegmented
        options={[
          { label: "A", value: "a" },
          { label: "B", value: "b", disabled: true },
          { label: "C", value: "c" },
        ]}
        onChange={onChange}
      />
    );
    const buttons = container.querySelectorAll("button");
    buttons[0].focus();
    fireEvent.keyDown(buttons[0], { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("c");
    expect(buttons[2]).toHaveAttribute("aria-checked", "true");
    expect(document.activeElement).toBe(buttons[2]);

    const callsBefore = onChange.mock.calls.length;
    fireEvent.keyDown(buttons[2], { key: "ArrowRight", ctrlKey: true });
    expect(onChange.mock.calls.length).toBe(callsBefore);
    fireEvent.keyDown(buttons[2], { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith("a");
    expect(buttons[0]).toHaveAttribute("aria-checked", "true");
    expect(document.activeElement).toBe(buttons[0]);
    fireEvent.keyDown(buttons[0], { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith("c");
    expect(buttons[2]).toHaveAttribute("aria-checked", "true");
  });

  it("React Segmented renders empty or all-disabled options without a focusable selection", () => {
    const empty = render(<ReactSegmented options={[]} />);
    const emptyRoot = empty.container.firstElementChild;
    expect(emptyRoot.querySelectorAll("button")).toHaveLength(0);
    const emptyThumb = emptyRoot.querySelector(".wui-segmented__thumb");
    expect(emptyThumb).toHaveStyle({ opacity: "0", width: "0px" });
    expect(emptyThumb.style.transform).toBe("translateX(0)");

    const allDisabled = render(
      <ReactSegmented options={[{ label: "A", value: "a", disabled: true }]} onChange={vi.fn()} />
    );
    const button = allDisabled.container.querySelector("button");
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-checked", "false");
    expect(button).toHaveAttribute("tabindex", "-1");
    expect(allDisabled.container.querySelector(".wui-segmented__thumb")).toHaveStyle({ opacity: "0" });
  });

  it("Vue Segmented renders classes/attrs, emits update:modelValue and change, and falls back from disabled values", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueSegmented, {
        options: [
          { label: "A", value: "a" },
          { label: "B", value: "b" },
          { label: "C", value: "c", disabled: true },
        ],
        modelValue: "b",
        size: "large",
        block: true,
        className: "vs",
        class: "outer",
        style: { width: "300px" },
        "data-testid": "vseg",
        "onUpdate:modelValue": onUpdate,
        onChange,
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass(
      "wui-segmented",
      "wui-segmented--block",
      "wui-segmented--large",
      "vs",
      "outer"
    );
    expect(root).toHaveAttribute("role", "radiogroup");
    expect(root).toHaveAttribute("data-testid", "vseg");
    expect(root).toHaveStyle({ width: "300px" });
    const buttons = root.querySelectorAll("button");
    expect(buttons[0]).toHaveAttribute("type", "button");
    expect(buttons[1]).toHaveAttribute("aria-checked", "true");
    expect(buttons[2]).toBeDisabled();
    expect(root.querySelector(".wui-segmented__thumb")).toHaveStyle({ opacity: "1" });

    await clickVue(buttons[0]);
    expect(onUpdate).toHaveBeenCalledWith("a");
    expect(onChange).toHaveBeenCalledWith("a");
    expect(buttons[1]).toHaveAttribute("aria-checked", "true");
    expect(buttons[0]).toHaveAttribute("aria-checked", "false");

    const fallback = await mountVue(() =>
      h(VueSegmented, {
        options: [
          { label: "A", value: "a" },
          { label: "B", value: "b", disabled: true },
        ],
        defaultValue: "b",
      })
    );
    const fallbackButtons = fallback.host.querySelectorAll("button");
    expect(fallbackButtons[0]).toHaveAttribute("aria-checked", "true");
    expect(fallbackButtons[1]).toHaveAttribute("aria-checked", "false");
  });

  it("Vue Segmented keyboard navigation, disabled guard and empty options behave like React", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueSegmented, {
        options: [
          { label: "A", value: "a" },
          { label: "B", value: "b", disabled: true },
          { label: "C", value: "c" },
        ],
        "onUpdate:modelValue": onUpdate,
        onChange,
      })
    );
    const buttons = host.querySelectorAll("button");
    buttons[0].focus();
    await vueKeyDown(buttons[0], "ArrowRight");
    expect(onUpdate).toHaveBeenLastCalledWith("c");
    expect(onChange).toHaveBeenLastCalledWith("c");
    expect(buttons[2]).toHaveAttribute("aria-checked", "true");
    expect(document.activeElement).toBe(buttons[2]);

    const callsBefore = onChange.mock.calls.length;
    await vueKeyDown(buttons[2], "ArrowRight", { ctrlKey: true });
    expect(onChange.mock.calls.length).toBe(callsBefore);
    await vueKeyDown(buttons[2], "Home");
    expect(onChange).toHaveBeenLastCalledWith("a");
    expect(buttons[0]).toHaveAttribute("aria-checked", "true");
    expect(document.activeElement).toBe(buttons[0]);

    const emptyView = await mountVue(() => h(VueSegmented, { options: [] }));
    expect(emptyView.host.querySelectorAll("button")).toHaveLength(0);
    expect(emptyView.host.querySelector(".wui-segmented__thumb")).toHaveStyle({ opacity: "0" });

    const disabledChange = vi.fn();
    const disabledView = await mountVue(() =>
      h(VueSegmented, {
        options: [{ label: "A", value: "a" }],
        disabled: true,
        size: "small",
        onChange: disabledChange,
      })
    );
    const disabledRoot = disabledView.host.firstElementChild;
    expect(disabledRoot).toHaveClass("wui-segmented", "wui-segmented--small");
    const disabledButton = disabledRoot.querySelector("button");
    expect(disabledButton).toBeDisabled();
    await clickVue(disabledButton);
    expect(disabledChange).not.toHaveBeenCalled();
  });
});

describe("Transfer (React + Vue)", () => {
  it("React Transfer exports default === named and moves selected items right then left with payloads", () => {
    expect(ReactTransferDefault).toBe(ReactTransfer);
    const onChange = vi.fn();
    const { container } = render(
      <ReactTransfer
        dataSource={[
          { key: "1", title: "Alpha" },
          { key: "2", title: "Beta" },
          { key: "3", title: "Gamma", disabled: true },
        ]}
        defaultTargetKeys={["2"]}
        titles={["源", "目标"]}
        onChange={onChange}
        className="extra"
        style={{ margin: 2 }}
        data-testid="tr"
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-transfer", "extra");
    expect(root).toHaveAttribute("data-testid", "tr");
    expect(root).toHaveStyle({ margin: "2px" });
    const lists = root.querySelectorAll(".wui-transfer__list");
    expect(lists).toHaveLength(2);
    const leftList = lists[0];
    const rightList = lists[1];
    expect(leftList.querySelector(".wui-transfer__header span").textContent).toBe("源");
    expect(leftList.querySelector(".wui-transfer__count").textContent).toBe("0/2");
    expect(rightList.querySelector(".wui-transfer__header span").textContent).toBe("目标");
    expect(rightList.querySelector(".wui-transfer__count").textContent).toBe("0/1");
    const searchInputs = root.querySelectorAll(".wui-transfer__search");
    expect(searchInputs).toHaveLength(2);
    expect(searchInputs[0]).toHaveAttribute("placeholder", "搜索");
    expect(searchInputs[0]).toHaveAttribute("aria-label", "搜索源");
    expect(searchInputs[1]).toHaveAttribute("aria-label", "搜索目标");
    const moveRight = root.querySelector("button[aria-label='移到右侧']");
    const moveLeft = root.querySelector("button[aria-label='移到左侧']");
    expect(moveRight).toBeDisabled();
    expect(moveLeft).toBeDisabled();
    expect(root.querySelector(".wui-transfer__item--disabled")).not.toBeNull();

    const leftRows = leftList.querySelectorAll(".wui-transfer__item");
    expect(Array.from(leftRows).map((n) => n.textContent)).toEqual(["Alpha", "Gamma"]);
    fireEvent.click(leftRows[0]);
    expect(leftRows[0]).toHaveClass("wui-transfer__item--selected");
    expect(leftRows[0].querySelector("input[type='checkbox']").checked).toBe(true);
    expect(leftList.querySelector(".wui-transfer__count").textContent).toBe("1/2");
    expect(moveRight).not.toBeDisabled();
    fireEvent.click(moveRight);
    expect(onChange).toHaveBeenLastCalledWith(["2", "1"], "right", ["1"]);
    expect(Array.from(leftList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Gamma",
    ]);
    expect(Array.from(rightList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Alpha",
      "Beta",
    ]);
    expect(leftList.querySelector(".wui-transfer__count").textContent).toBe("0/1");
    expect(rightList.querySelector(".wui-transfer__count").textContent).toBe("0/2");

    const rightRows = rightList.querySelectorAll(".wui-transfer__item");
    fireEvent.click(rightRows[1]);
    expect(moveLeft).not.toBeDisabled();
    fireEvent.click(moveLeft);
    expect(onChange).toHaveBeenLastCalledWith(["1"], "left", ["2"]);
    expect(Array.from(rightList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Alpha",
    ]);
  });

  it("React Transfer filters by search, keeps controlled targetKeys unchanged and ignores disabled rows", () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactTransfer
        dataSource={[
          { key: "1", title: "Alpha" },
          { key: "2", title: "Beta" },
          { key: "3", title: "Gamma" },
        ]}
        targetKeys={["1"]}
        onChange={onChange}
      />
    );
    const root = container.firstElementChild;
    const leftList = root.querySelectorAll(".wui-transfer__list")[0];
    const rightList = root.querySelectorAll(".wui-transfer__list")[1];
    expect(Array.from(leftList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Beta",
      "Gamma",
    ]);
    expect(Array.from(rightList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Alpha",
    ]);
    const leftSearch = root.querySelector("input[aria-label='搜索Source']");
    const rightSearch = root.querySelector("input[aria-label='搜索Target']");
    fireEvent.change(leftSearch, { target: { value: "ga" } });
    expect(Array.from(leftList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Gamma",
    ]);
    expect(leftList.querySelector(".wui-transfer__count").textContent).toBe("0/2");
    fireEvent.change(rightSearch, { target: { value: "al" } });
    expect(Array.from(rightList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Alpha",
    ]);

    const gammaRow = leftList.querySelector(".wui-transfer__item");
    fireEvent.click(gammaRow);
    fireEvent.click(root.querySelector("button[aria-label='移到右侧']"));
    expect(onChange).toHaveBeenLastCalledWith(["1", "3"], "right", ["3"]);
    expect(Array.from(leftList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Gamma",
    ]);
    expect(Array.from(rightList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Alpha",
    ]);
  });

  it("React Transfer renders empty lists and disables all interactions under disabled", () => {
    const empty = render(<ReactTransfer dataSource={[]} />);
    const emptyRoot = empty.container.firstElementChild;
    expect(emptyRoot.querySelectorAll(".wui-transfer__empty")).toHaveLength(2);
    expect(Array.from(emptyRoot.querySelectorAll(".wui-transfer__empty")).map((n) => n.textContent)).toEqual([
      "暂无数据",
      "暂无数据",
    ]);
    expect(
      Array.from(emptyRoot.querySelectorAll(".wui-transfer__count")).map((n) => n.textContent)
    ).toEqual(["0/0", "0/0"]);
    expect(emptyRoot.querySelector("button[aria-label='移到右侧']")).toBeDisabled();
    expect(emptyRoot.querySelector("button[aria-label='移到左侧']")).toBeDisabled();

    const disabled = render(
      <ReactTransfer
        dataSource={[
          { key: "1", title: "Alpha" },
          { key: "2", title: "Beta" },
        ]}
        disabled
      />
    );
    const disabledRoot = disabled.container.firstElementChild;
    expect(disabledRoot.querySelector("input[aria-label='搜索Source']")).toBeDisabled();
    expect(disabledRoot.querySelector("input[type='checkbox']")).toBeDisabled();
    const row = disabledRoot.querySelector(".wui-transfer__item");
    fireEvent.click(row);
    expect(row).not.toHaveClass("wui-transfer__item--selected");
  });

  it("Vue Transfer moves items and emits targetKeys/modelValue/change with resolved layout classes", async () => {
    const onUpdateTarget = vi.fn();
    const onUpdateModel = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueTransfer, {
        dataSource: [
          { key: "1", title: "Alpha" },
          { key: "2", title: "Beta" },
          { key: "3", title: "Gamma" },
        ],
        defaultTargetKeys: ["2"],
        titles: ["源", "目标"],
        className: "vt",
        class: "outer",
        style: { margin: "2px" },
        "data-testid": "vtr",
        "onUpdate:targetKeys": onUpdateTarget,
        "onUpdate:modelValue": onUpdateModel,
        onChange,
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-transfer", "vt", "outer");
    expect(root).toHaveAttribute("data-testid", "vtr");
    expect(root).toHaveStyle({ margin: "2px" });
    const leftList = root.firstElementChild;
    const rightList = root.lastElementChild;
    expect(leftList).toHaveClass("wui-transfer__list");
    expect(rightList).toHaveClass("wui-transfer__list");
    expect(leftList.firstElementChild).toHaveClass("wui-transfer__header");
    expect(leftList.querySelector("ul")).toHaveClass("wui-transfer__items");
    expect(leftList.querySelector("input")).toHaveClass("wui-transfer__search");
    expect(root.querySelector(".wui-transfer__operations")).not.toBeNull();

    const headerCount = (list) => list.firstElementChild.lastElementChild.textContent;
    expect(headerCount(leftList)).toBe("0/2");
    expect(headerCount(rightList)).toBe("0/1");
    expect(leftList.querySelector("input")).toHaveAttribute("aria-label", "搜索源");
    const leftRows = leftList.querySelectorAll(".wui-transfer__item");
    expect(Array.from(leftRows).map((n) => n.textContent)).toEqual(["Alpha", "Gamma"]);
    await clickVue(leftRows[0]);
    expect(leftRows[0]).toHaveClass("wui-transfer__item--selected");
    expect(headerCount(leftList)).toBe("1/2");
    const moveRight = root.querySelector("button[aria-label='移到右侧']");
    expect(moveRight).not.toBeDisabled();
    await clickVue(moveRight);
    expect(onUpdateTarget).toHaveBeenLastCalledWith(["2", "1"]);
    expect(onUpdateModel).toHaveBeenLastCalledWith(["2", "1"]);
    expect(onChange).toHaveBeenLastCalledWith(["2", "1"], "right", ["1"]);
    expect(Array.from(leftList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Gamma",
    ]);
    expect(Array.from(rightList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Alpha",
      "Beta",
    ]);
    expect(headerCount(leftList)).toBe("0/1");
    expect(headerCount(rightList)).toBe("0/2");
  });

  it("Vue Transfer supports search, controlled targetKeys and modelValue alias without self-updating", async () => {
    const onUpdateTarget = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueTransfer, {
        dataSource: [
          { key: "1", title: "Alpha" },
          { key: "2", title: "Beta" },
          { key: "3", title: "Gamma" },
        ],
        targetKeys: ["1"],
        "onUpdate:targetKeys": onUpdateTarget,
        onChange,
      })
    );
    const root = host.firstElementChild;
    const leftList = root.firstElementChild;
    const rightList = root.lastElementChild;
    expect(Array.from(leftList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Beta",
      "Gamma",
    ]);
    const leftSearch = leftList.querySelector("input");
    const rightSearch = rightList.querySelector("input");
    await vueInput(leftSearch, "ga");
    expect(Array.from(leftList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Gamma",
    ]);
    expect(leftList.firstElementChild.lastElementChild.textContent).toBe("0/2");
    await vueInput(rightSearch, "zz");
    const emptyRow = rightList.querySelector("ul li");
    expect(emptyRow.textContent).toBe("暂无数据");
    expect(emptyRow).toHaveClass("wui-transfer__empty");

    await clickVue(leftList.querySelector(".wui-transfer__item"));
    await clickVue(root.querySelector("button[aria-label='移到右侧']"));
    expect(onUpdateTarget).toHaveBeenLastCalledWith(["1", "3"]);
    expect(onChange).toHaveBeenLastCalledWith(["1", "3"], "right", ["3"]);
    expect(Array.from(leftList.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Gamma",
    ]);
    expect(Array.from(rightList.querySelectorAll("ul li")).map((n) => n.textContent)).toEqual(["暂无数据"]);

    const onUpdateModel = vi.fn();
    const aliasChange = vi.fn();
    const alias = await mountVue(() =>
      h(VueTransfer, {
        dataSource: [
          { key: "1", title: "Alpha" },
          { key: "2", title: "Beta" },
        ],
        modelValue: ["2"],
        "onUpdate:modelValue": onUpdateModel,
        onChange: aliasChange,
      })
    );
    const aliasRoot = alias.host.firstElementChild;
    const aliasRight = aliasRoot.lastElementChild;
    expect(Array.from(aliasRight.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Beta",
    ]);
    await clickVue(aliasRoot.querySelector(".wui-transfer__item"));
    await clickVue(aliasRoot.querySelector("button[aria-label='移到右侧']"));
    expect(onUpdateModel).toHaveBeenLastCalledWith(["2", "1"]);
    expect(aliasChange).toHaveBeenLastCalledWith(["2", "1"], "right", ["1"]);
    expect(Array.from(aliasRight.querySelectorAll(".wui-transfer__item")).map((n) => n.textContent)).toEqual([
      "Beta",
    ]);
  });

  it("Vue Transfer toggles checkboxes, respects disabled items and renders empty/disabled state", async () => {
    const { host } = await mountVue(() =>
      h(VueTransfer, {
        dataSource: [
          { key: "1", title: "Alpha" },
          { key: "2", title: "Beta", disabled: true },
        ],
      })
    );
    const root = host.firstElementChild;
    const leftList = root.firstElementChild;
    expect(leftList.querySelector("input")).toHaveAttribute("aria-label", "搜索Source");
    expect(root.lastElementChild.querySelector("input")).toHaveAttribute("aria-label", "搜索Target");
    const rows = leftList.querySelectorAll(".wui-transfer__item");
    expect(rows[1]).toHaveClass("wui-transfer__item--disabled");
    const alphaCheckbox = rows[0].querySelector("input[type='checkbox']");
    const betaCheckbox = rows[1].querySelector("input[type='checkbox']");
    expect(betaCheckbox).toBeDisabled();
    await clickVue(alphaCheckbox);
    expect(rows[0]).toHaveClass("wui-transfer__item--selected");
    expect(rows[0].querySelector("input[type='checkbox']").checked).toBe(true);
    await clickVue(rows[1]);
    expect(rows[1]).not.toHaveClass("wui-transfer__item--selected");

    const empty = await mountVue(() => h(VueTransfer, { dataSource: [] }));
    const emptyRoot = empty.host.firstElementChild;
    const emptyRows = Array.from(emptyRoot.querySelectorAll("ul li"));
    expect(emptyRows.map((n) => n.textContent)).toEqual(["暂无数据", "暂无数据"]);
    expect(emptyRows[0]).toHaveClass("wui-transfer__empty");
    expect(emptyRoot.querySelector("button[aria-label='移到右侧']")).toBeDisabled();

    const disabledChange = vi.fn();
    const disabled = await mountVue(() =>
      h(VueTransfer, {
        dataSource: [{ key: "1", title: "Alpha" }],
        disabled: true,
        onChange: disabledChange,
      })
    );
    const disabledRoot = disabled.host.firstElementChild;
    expect(disabledRoot.querySelector("input[aria-label='搜索Source']")).toBeDisabled();
    const disabledRow = disabledRoot.querySelector(".wui-transfer__item");
    expect(disabledRow.querySelector("input[type='checkbox']")).toBeDisabled();
    await clickVue(disabledRow);
    expect(disabledRow).not.toHaveClass("wui-transfer__item--selected");
    expect(disabledChange).not.toHaveBeenCalled();
  });
});
