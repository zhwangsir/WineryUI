import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import { createApp, h, nextTick, ref } from "vue";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { AutoComplete as ReactAutoComplete } from "../components/react/autocomplete.jsx";
import { Mentions as ReactMentions } from "../components/react/mentions.jsx";
import { QRCode as ReactQRCode } from "../components/react/qr-code.jsx";
import { Watermark as ReactWatermark } from "../components/react/watermark.jsx";
import { Segmented as ReactSegmented } from "../components/react/segmented.jsx";
import { Toast as ReactToast } from "../components/react/toast.jsx";
import { Transfer as ReactTransfer } from "../components/react/transfer.jsx";
import { Tree as ReactTree } from "../components/react/tree.jsx";
import VueAutoComplete from "../components/vue/autocomplete.vue";
import VueMentions from "../components/vue/mentions.vue";
import VueQRCode from "../components/vue/qr-code.vue";
import VueWatermark from "../components/vue/watermark.vue";
import VueSegmented from "../components/vue/segmented.vue";
import VueToast from "../components/vue/toast.vue";
import VueTransfer from "../components/vue/transfer.vue";
import VueTree from "../components/vue/tree.vue";
import { generateQRCode } from "../components/qr-code-generator.js";
import jsQR from "jsqr";

const readSource = (path) => readFileSync(resolve(process.cwd(), path), "utf8");
const vueSegmentedSource = readSource("components/vue/segmented.vue");
const vueAutoCompleteSource = readSource("components/vue/autocomplete.vue");
const autoCompleteCss = readSource("components/css/autocomplete.css");
const mentionsCss = readSource("components/css/mentions.css");
const segmentedCss = readSource("components/css/segmented.css");
const treeCss = readSource("components/css/tree.css");

// Real components on both platforms. No mocks: the traces below are the fixed contracts.
const vueApps = [];
const flush = async () => {
  await nextTick();
  await nextTick();
};

async function mountVue(render) {
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp({ render });
  app.mount(host);
  const unmount = () => {
    app.unmount();
    host.remove();
  };
  vueApps.push(unmount);
  await flush();
  return { host, unmount };
}

// jsdom ships no canvas backend; the watermark only needs the 2D calls it makes.
beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = () => ({
    translate() {},
    rotate() {},
    drawImage() {},
    fillText() {},
    font: "",
    fillStyle: "",
    textAlign: "",
    textBaseline: "",
  });
  HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,watermark";
});

afterEach(() => {
  cleanup();
  vueApps.splice(0).reverse().forEach((unmount) => unmount());
  vi.useRealTimers();
});

const options = [
  { value: "a", label: "Apple" },
  { value: "b", label: "Banana" },
  { value: "c", label: "Cherry" },
];

const treeData = [
  {
    key: "root",
    title: "Root",
    children: [
      { key: "child", title: "Child" },
      { key: "child-2", title: "Child 2", children: [{ key: "leaf", title: "Leaf" }] },
    ],
  },
  { key: "other", title: "Other" },
];

const dataSource = [
  { key: "1", title: "One" },
  { key: "2", title: "Two" },
];

// ---------------------------------------------------------------------------
// QR-code helpers — real decoding, not matrix-shape assertions
// ---------------------------------------------------------------------------

/**
 * 把 0/1 矩阵放大成 RGBA 像素，交给 jsQR 当作一张真实图片扫描。
 * scale = 每个模块多少像素，quiet = 静区模块数（ISO 18004 要求至少 4）。
 */
const matrixToImageData = (matrix, scale = 4, quiet = 4) => {
  const size = matrix.length;
  const total = (size + quiet * 2) * scale;
  const data = new Uint8ClampedArray(total * total * 4);
  for (let y = 0; y < total; y++) {
    for (let x = 0; x < total; x++) {
      const moduleX = Math.floor(x / scale) - quiet;
      const moduleY = Math.floor(y / scale) - quiet;
      const dark =
        moduleX >= 0 && moduleY >= 0 && moduleX < size && moduleY < size &&
        matrix[moduleY][moduleX] === 1;
      const value = dark ? 0 : 255;
      const offset = (y * total + x) * 4;
      data[offset] = value;
      data[offset + 1] = value;
      data[offset + 2] = value;
      data[offset + 3] = 255;
    }
  }
  return { data, width: total, height: total };
};

/** 用 jsQR 真实解码矩阵，解不出内容时返回 null。 */
const decodeMatrix = (matrix) => {
  const image = matrixToImageData(matrix);
  const result = jsQR(image.data, image.width, image.height);
  return result ? result.data : null;
};

/**
 * ISO 18004 的 32 项标准格式信息表：[15 位值, 纠错等级, 掩码]。
 * 纠错等级的 2 位编码为 L=01 / M=00 / Q=11 / H=10。
 */
const FORMAT_INFO_TABLE = [
  [0x5412, "M", 0], [0x5125, "M", 1], [0x5E7C, "M", 2], [0x5B4B, "M", 3],
  [0x45f9, "M", 4], [0x40ce, "M", 5], [0x4f97, "M", 6], [0x4aa0, "M", 7],
  [0x77c4, "L", 0], [0x72f3, "L", 1], [0x7daa, "L", 2], [0x789d, "L", 3],
  [0x662f, "L", 4], [0x6318, "L", 5], [0x6c41, "L", 6], [0x6976, "L", 7],
  [0x1689, "H", 0], [0x13be, "H", 1], [0x1ce7, "H", 2], [0x19d0, "H", 3],
  [0x0762, "H", 4], [0x0255, "H", 5], [0x0d0c, "H", 6], [0x083b, "H", 7],
  [0x355f, "Q", 0], [0x3068, "Q", 1], [0x3f31, "Q", 2], [0x3a06, "Q", 3],
  [0x24b4, "Q", 4], [0x2183, "Q", 5], [0x2eda, "Q", 6], [0x2bed, "Q", 7],
];

/**
 * 按 ISO 18004 的读取顺序取出两份格式信息副本。
 * 第一份：(row 8, col 0) 是 bit 14，(row 0, col 8) 是 bit 0。
 * 第二份：(row size-1, col 8) 是 bit 14，(row 8, col size-1) 是 bit 0。
 * 两份副本必须读出完全相同的 15 位。
 */
const readFormatInfoCopies = (matrix) => {
  const size = matrix.length;
  const primaryPositions = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  let primary = 0;
  primaryPositions.forEach(([row, col], index) => {
    primary |= matrix[row][col] << (14 - index);
  });
  let secondary = 0;
  for (let i = 0; i < 7; i++) secondary |= matrix[size - 1 - i][8] << (14 - i);
  for (let i = 7; i < 15; i++) secondary |= matrix[8][size - 8 + (i - 7)] << (14 - i);
  return { primary, secondary };
};

/** 5×5 校正图案的形状：外圈深、中间一圈浅、中心深。 */
const isAlignmentPatternAt = (matrix, row, col) => {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const distance = Math.max(Math.abs(dr), Math.abs(dc));
      const expected = distance === 0 || distance === 2 ? 1 : 0;
      if (matrix[row + dr][col + dc] !== expected) return false;
    }
  }
  return true;
};

// 每个版本都挑一段肯定放得下的文本（纠错等级 H 的容量最小）。
const QR_TEXTS = {
  1: "HELLO",
  2: "WineryUI v2",
  6: "https://example.com/wineryui/qr?v=6",
  9: "https://example.com/wineryui/qr?v=9&payload=WineryUI",
};

// ---------------------------------------------------------------------------
// Segmented
// ---------------------------------------------------------------------------
describe("Segmented contract", () => {
  const measure = (buttons, metrics) => {
    buttons.forEach((button, index) => {
      const metric = metrics[index];
      Object.defineProperty(button, "offsetWidth", { value: metric.width, configurable: true });
      Object.defineProperty(button, "offsetLeft", { value: metric.left, configurable: true });
    });
  };

  it("positions the React thumb from offset metrics instead of a padded magic number", async () => {
    const { container } = render(<ReactSegmented options={options} defaultValue="b" />);
    const buttons = within(container).getAllByRole("radio");
    measure(buttons, [
      { width: 50, left: 10 },
      { width: 60, left: 60 },
      { width: 70, left: 120 },
    ]);
    await act(async () => {
      window.dispatchEvent(new Event("resize"));
    });
    const thumb = container.querySelector(".wui-segmented__thumb");
    expect(thumb.style.width).toBe("60px");
    expect(thumb.style.transform).toBe("translateX(60px)");
    expect(thumb.style.transform).not.toContain("-4");
  });

  it("recomputes the React thumb when options change", async () => {
    const { container, rerender } = render(<ReactSegmented options={options} defaultValue="b" />);
    const buttons = within(container).getAllByRole("radio");
    measure(buttons, [
      { width: 50, left: 10 },
      { width: 60, left: 60 },
      { width: 70, left: 120 },
    ]);
    await act(async () => {
      window.dispatchEvent(new Event("resize"));
    });
    rerender(
      <ReactSegmented
        options={[{ value: "b", label: "Banana Long" }, { value: "c", label: "Cherry" }]}
        defaultValue="b"
      />
    );
    const nextButtons = within(container).getAllByRole("radio");
    measure(nextButtons, [
      { width: 120, left: 4 },
      { width: 40, left: 124 },
    ]);
    await act(async () => {
      window.dispatchEvent(new Event("resize"));
    });
    const thumb = container.querySelector(".wui-segmented__thumb");
    expect(thumb.style.width).toBe("120px");
    expect(thumb.style.transform).toBe("translateX(4px)");
  });

  it("navigates the React segmented with the keyboard and keeps one tab stop", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactSegmented
        options={[{ value: "a", label: "A" }, { value: "b", label: "B", disabled: true }, { value: "c", label: "C" }]}
        defaultValue="a"
        onChange={onChange}
      />
    );
    const buttons = within(container).getAllByRole("radio");
    expect(buttons.map((button) => button.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
    await act(async () => {
      buttons[0].focus();
      fireEvent.keyDown(buttons[0], { key: "ArrowRight" });
    });
    expect(onChange).toHaveBeenCalledWith("c");
    expect(buttons[2].getAttribute("tabindex")).toBe("0");
    await act(async () => {
      fireEvent.keyDown(buttons[2], { key: "Home" });
    });
    expect(onChange).toHaveBeenLastCalledWith("a");
    await act(async () => {
      fireEvent.keyDown(buttons[0], { key: "End" });
    });
    expect(onChange).toHaveBeenLastCalledWith("c");
  });

  it("keeps the Vue segmented free of the dead onChange prop", () => {
    expect(vueSegmentedSource).not.toMatch(/onChange\s*:/);
    expect(vueSegmentedSource).toContain('defineEmits(["update:modelValue", "change"])');
  });

  // 注意：下面的用例依赖 jsdom 里重定义的 offsetWidth / offsetLeft（jsdom 不做布局），
  // 因此它们只能证明"指示器用的是选项自身的度量而不是魔法数字"，
  // 不能证明真实浏览器里的几何位置。真实几何未在此验证。
  it("keeps the React selection off a disabled option", async () => {
    const disabledOptions = [
      { value: "a", label: "Apple" },
      { value: "b", label: "Banana", disabled: true },
      { value: "c", label: "Cherry" },
    ];
    const { container } = render(<ReactSegmented options={disabledOptions} value="b" />);
    const buttons = within(container).getAllByRole("radio");
    // 禁用项不得被选中
    expect(buttons[1]).toHaveAttribute("aria-checked", "false");
    expect(buttons[1].className).not.toContain("wui-segmented__item--active");
    // 实际选中项回退到第一个可用项，高亮类与 ARIA 都落在它身上
    expect(buttons[0]).toHaveAttribute("aria-checked", "true");
    expect(buttons[0].className).toContain("wui-segmented__item--active");
    // roving tabindex 的停靠点与实际选中项一致
    expect(buttons.map((button) => button.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
    // 指示器同样落在第一个可用项上
    measure(buttons, [
      { width: 50, left: 10 },
      { width: 60, left: 60 },
      { width: 70, left: 120 },
    ]);
    await act(async () => {
      window.dispatchEvent(new Event("resize"));
    });
    const thumb = container.querySelector(".wui-segmented__thumb");
    expect(thumb.style.width).toBe("50px");
    expect(thumb.style.transform).toBe("translateX(10px)");
  });

  it("keeps the React default selection off a disabled option", () => {
    const disabledOptions = [
      { value: "a", label: "Apple" },
      { value: "b", label: "Banana", disabled: true },
      { value: "c", label: "Cherry" },
    ];
    const { container } = render(<ReactSegmented options={disabledOptions} defaultValue="b" />);
    const buttons = within(container).getAllByRole("radio");
    expect(buttons[1]).toHaveAttribute("aria-checked", "false");
    expect(buttons[1].className).not.toContain("wui-segmented__item--active");
    expect(buttons[0]).toHaveAttribute("aria-checked", "true");
    expect(buttons.map((button) => button.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
  });

  it("keeps the Vue selection off a disabled option", async () => {
    const disabledOptions = [
      { value: "a", label: "Apple" },
      { value: "b", label: "Banana", disabled: true },
      { value: "c", label: "Cherry" },
    ];
    const { host } = await mountVue(() =>
      h(VueSegmented, { options: disabledOptions, modelValue: "b" })
    );
    const buttons = within(host).getAllByRole("radio");
    expect(buttons[1]).toHaveAttribute("aria-checked", "false");
    expect(buttons[1].className).not.toContain("wui-segmented__item--active");
    expect(buttons[0]).toHaveAttribute("aria-checked", "true");
    expect(buttons[0].className).toContain("wui-segmented__item--active");
    expect(buttons.map((button) => button.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
    measure(buttons, [
      { width: 50, left: 10 },
      { width: 60, left: 60 },
      { width: 70, left: 120 },
    ]);
    await act(async () => {
      window.dispatchEvent(new Event("resize"));
      await nextTick();
    });
    const thumb = host.querySelector(".wui-segmented__thumb");
    expect(thumb.style.width).toBe("50px");
    expect(thumb.style.transform).toBe("translateX(10px)");
  });

  it("emits change from the Vue segmented and moves the thumb by offset metrics", async () => {
    const changes = [];
    const { host } = await mountVue(() =>
      h(VueSegmented, {
        options,
        defaultValue: "b",
        onChange: (value) => changes.push(value),
      })
    );
    const buttons = within(host).getAllByRole("radio");
    measure(buttons, [
      { width: 50, left: 10 },
      { width: 60, left: 60 },
      { width: 70, left: 120 },
    ]);
    await act(async () => {
      window.dispatchEvent(new Event("resize"));
      await nextTick();
    });
    const thumb = host.querySelector(".wui-segmented__thumb");
    expect(thumb.style.width).toBe("60px");
    expect(thumb.style.transform).toBe("translateX(60px)");

    await act(async () => {
      buttons[0].click();
      await nextTick();
    });
    expect(changes).toEqual(["a"]);
  });
});

// ---------------------------------------------------------------------------
// AutoComplete
// ---------------------------------------------------------------------------
describe("AutoComplete contract", () => {
  it("exposes a combobox with a unique listbox and aria-activedescendant in React", async () => {
    const { container } = render(<ReactAutoComplete options={options} placeholder="Fruit" />);
    const input = within(container).getByRole("combobox");
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).toHaveAttribute("aria-haspopup", "listbox");
    const listboxId = input.getAttribute("aria-controls");
    expect(listboxId).toBeTruthy();
    expect(container.querySelector("#" + listboxId)).not.toBeNull();
    expect(within(container).queryByRole("listbox")).toBeNull();

    await act(async () => {
      fireEvent.focus(input);
    });
    const listbox = within(container).getByRole("listbox");
    expect(listbox.id).toBe(listboxId);
    await act(async () => {
      fireEvent.keyDown(input, { key: "ArrowDown" });
    });
    expect(input.getAttribute("aria-activedescendant")).toBe(listbox.children[0].id);
  });

  it("closes the React dropdown with Escape", async () => {
    const { container } = render(<ReactAutoComplete options={options} />);
    const input = within(container).getByRole("combobox");
    await act(async () => {
      fireEvent.focus(input);
    });
    expect(input).toHaveAttribute("aria-expanded", "true");
    await act(async () => {
      fireEvent.keyDown(input, { key: "Escape" });
    });
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input.getAttribute("aria-activedescendant")).toBeNull();
  });

  it("skips disabled options and selects with Enter in React", async () => {
    const onSelect = vi.fn();
    const onChange = vi.fn();
    const { container } = render(
      <ReactAutoComplete
        options={[{ value: "a", label: "A" }, { value: "b", label: "B", disabled: true }, { value: "c", label: "C" }]}
        onSelect={onSelect}
        onChange={onChange}
      />
    );
    const input = within(container).getByRole("combobox");
    await act(async () => {
      fireEvent.focus(input);
    });
    await act(async () => {
      fireEvent.keyDown(input, { key: "ArrowDown" });
    });
    expect(input.getAttribute("aria-activedescendant")).toContain("option-0");
    await act(async () => {
      fireEvent.keyDown(input, { key: "ArrowDown" });
    });
    expect(input.getAttribute("aria-activedescendant")).toContain("option-2");
    await act(async () => {
      fireEvent.keyDown(input, { key: "Enter" });
    });
    expect(onSelect).toHaveBeenCalledWith("c", { value: "c", label: "C" });
    expect(onChange).toHaveBeenCalledWith("c");
  });

  it("keeps the Vue autocomplete usable without v-model and shares the React contract", async () => {
    const { host } = await mountVue(() => h(VueAutoComplete, { options }));
    const input = within(host).getByRole("combobox");
    await act(async () => {
      input.value = "c";
      fireEvent.input(input);
      await nextTick();
    });
    expect(input.value).toBe("c");
    const listboxId = input.getAttribute("aria-controls");
    expect(listboxId).toBeTruthy();
    await act(async () => {
      fireEvent.focus(input);
      await nextTick();
    });
    const listbox = within(host).getByRole("listbox");
    expect(listbox.id).toBe(listboxId);
  });

  it("gives every AutoComplete instance its own listbox id", async () => {
    const { container } = render(
      <div>
        <ReactAutoComplete options={options} />
        <ReactAutoComplete options={options} />
      </div>
    );
    const inputs = within(container).getAllByRole("combobox");
    expect(inputs[0].getAttribute("aria-controls")).not.toBe(inputs[1].getAttribute("aria-controls"));
  });

  it("uses only CSS classes that the stylesheet defines", () => {
    expect(autoCompleteCss).toContain(".wui-autocomplete__dropdown");
    expect(autoCompleteCss).toContain(".wui-autocomplete__option");
    expect(autoCompleteCss).toContain(".wui-autocomplete__empty");
    expect(vueAutoCompleteSource).not.toContain("wui-autocomplete-listbox");
    expect(mentionsCss).toContain(".wui-mentions__dropdown");
    expect(segmentedCss).toContain(".wui-segmented__thumb");
    expect(treeCss).toContain(".wui-tree__node");
  });
});

// ---------------------------------------------------------------------------
// Mentions
// ---------------------------------------------------------------------------
describe("Mentions contract", () => {
  const typeInto = async (field, text) => {
    await act(async () => {
      fireEvent.input(field, {
        target: { value: text, selectionStart: text.length, selectionEnd: text.length },
      });
      await nextTick();
    });
  };

  it("opens on the trigger character and inserts the mention in React", async () => {
    const onChange = vi.fn();
    const onSelect = vi.fn();
    const { container } = render(
      <ReactMentions options={[{ value: "alice", label: "Alice" }]} onChange={onChange} onSelect={onSelect} />
    );
    const textarea = within(container).getByRole("combobox");
    await typeInto(textarea, "@");
    expect(textarea).toHaveAttribute("aria-expanded", "true");
    await act(async () => {
      fireEvent.keyDown(textarea, { key: "ArrowDown" });
    });
    await act(async () => {
      fireEvent.keyDown(textarea, { key: "Enter" });
    });
    expect(onSelect).toHaveBeenCalledWith("alice", { value: "alice", label: "Alice" });
    expect(onChange).toHaveBeenLastCalledWith("@alice ");
  });

  it("does not open inside a word and keeps Enter for newlines in React", async () => {
    const { container } = render(<ReactMentions options={[{ value: "alice", label: "Alice" }]} />);
    const textarea = within(container).getByRole("combobox");
    await typeInto(textarea, "user@example.com");
    expect(textarea).toHaveAttribute("aria-expanded", "false");
    const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    textarea.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it("does not open the Vue mention dropdown inside a word", async () => {
    const { host } = await mountVue(() => h(VueMentions, { options: [{ value: "alice", label: "Alice" }] }));
    const textarea = within(host).getByRole("combobox");
    await typeInto(textarea, "user@example.com");
    expect(textarea.getAttribute("aria-expanded")).toBe("false");
  });

  it("mirrors the React mention behaviour in Vue", async () => {
    const changes = [];
    const selects = [];
    const { host } = await mountVue(() =>
      h(VueMentions, {
        options: [{ value: "alice", label: "Alice" }],
        onChange: (value) => changes.push(value),
        onSelect: (value) => selects.push(value),
      })
    );
    const textarea = within(host).getByRole("combobox");
    await typeInto(textarea, "@");
    expect(textarea.getAttribute("aria-expanded")).toBe("true");
    await act(async () => {
      fireEvent.keyDown(textarea, { key: "ArrowDown" });
      fireEvent.keyDown(textarea, { key: "Enter" });
      await nextTick();
    });
    expect(selects).toEqual(["alice"]);
    expect(changes[changes.length - 1]).toBe("@alice ");
  });
});

// ---------------------------------------------------------------------------
// QR code
// ---------------------------------------------------------------------------
describe("QR-code contract", () => {
  it("encodes only light and dark modules", () => {
    const matrix = generateQRCode("HELLO", { level: 1 });
    matrix.forEach((row) => {
      row.forEach((cell) => {
        expect(cell === 0 || cell === 1).toBe(true);
      });
    });
    expect(matrix.length).toBe(21);
  });

  it("renders the same matrix in React and Vue", async () => {
    const { container } = render(<ReactQRCode value="HELLO" />);
    const reactRects = container.querySelectorAll("svg rect").length;
    const { host } = await mountVue(() => h(VueQRCode, { value: "HELLO" }));
    const vueRects = host.querySelectorAll("svg rect").length;
    expect(reactRects).toBe(vueRects);
    expect(reactRects).toBeGreaterThan(1);
    expect(container.querySelector("svg")).toHaveAttribute("role", "img");
  });

  it("degrades to an error placeholder instead of throwing on oversized content", async () => {
    const huge = "x".repeat(2000);
    const { container } = render(<ReactQRCode value={huge} />);
    expect(container.querySelector(".wui-qr-code--error")).not.toBeNull();
    const { host } = await mountVue(() => h(VueQRCode, { value: huge }));
    expect(host.querySelector(".wui-qr-code--error")).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// QR-code scannability — the matrix has to survive a real scanner
// ---------------------------------------------------------------------------
describe("QR-code scannability", () => {
  it("decodes every level and version combination with jsQR", () => {
    const levelNames = ["L", "M", "Q", "H"];
    for (let level = 0; level < levelNames.length; level++) {
      for (const version of [1, 2, 6, 9]) {
        const text = QR_TEXTS[version];
        const matrix = generateQRCode(text, { level, version });
        expect(matrix.length).toBe(version * 4 + 17);
        const decoded = decodeMatrix(matrix);
        expect(decoded, `level ${levelNames[level]} version ${version}`).toBe(text);
      }
    }
  });

  it("decodes Chinese and long payloads with an auto-selected version", () => {
    const chinese = "WineryUI 二维码生成器：中文与较长文本扫描验证";
    const long = "https://example.com/wineryui/qr?payload=" + "A".repeat(60);
    for (let level = 0; level < 4; level++) {
      const chineseMatrix = generateQRCode(chinese, { level });
      expect(decodeMatrix(chineseMatrix)).toBe(chinese);
      const longMatrix = generateQRCode(long, { level });
      expect(decodeMatrix(longMatrix)).toBe(long);
    }
  });

  it("writes both format-information copies with the standard bit order", () => {
    for (let level = 0; level < 4; level++) {
      const matrix = generateQRCode("FORMAT", { level, version: 4 });
      const { primary, secondary } = readFormatInfoCopies(matrix);
      expect(secondary).toBe(primary);
      const entry = FORMAT_INFO_TABLE.find(([value]) => value === primary);
      expect(entry, `format bits 0x${primary.toString(16)}`).toBeTruthy();
      expect(entry[1]).toBe(["L", "M", "Q", "H"][level]);
    }
  });

  it("keeps the ISO 18004 function patterns intact", () => {
    const v1 = generateQRCode("HELLO", { level: 0, version: 1 });
    // 定位图案：7×7 同心方框
    expect(v1[0].slice(0, 7)).toEqual([1, 1, 1, 1, 1, 1, 1]);
    expect(v1[1].slice(0, 7)).toEqual([1, 0, 0, 0, 0, 0, 1]);
    expect(v1[2].slice(0, 7)).toEqual([1, 0, 1, 1, 1, 0, 1]);
    expect(v1[6].slice(0, 7)).toEqual([1, 1, 1, 1, 1, 1, 1]);
    // 时序图案
    expect(v1[6].slice(8, 13)).toEqual([1, 0, 1, 0, 1]);
    expect(v1.slice(8, 13).map((row) => row[6])).toEqual([1, 0, 1, 0, 1]);
    // 固定黑模块
    expect(v1[21 - 8][8]).toBe(1);
    // v1 没有校正图案：(18,18) 不能长成一个 5×5 校正图案
    expect(isAlignmentPatternAt(v1, 18, 18)).toBe(false);

    // v2 只有一枚校正图案，且落在 (18,18)
    const v2 = generateQRCode("HELLO", { level: 0, version: 2 });
    expect(isAlignmentPatternAt(v2, 18, 18)).toBe(true);

    // v7：6 枚校正图案，其中 (6,22) 与 (22,6) 压在时序图案上，必须仍然画出来
    const v7 = generateQRCode("HELLO", { level: 0, version: 7 });
    [[6, 22], [22, 6], [22, 22], [22, 38], [38, 22], [38, 38]].forEach(([row, col]) => {
      expect(isAlignmentPatternAt(v7, row, col), `alignment at ${row},${col}`).toBe(true);
    });
    // 与定位图案冲突的三枚不画
    [[6, 6], [6, 38], [38, 6]].forEach(([row, col]) => {
      expect(isAlignmentPatternAt(v7, row, col), `no alignment at ${row},${col}`).toBe(false);
    });
  });

  it("rejects out-of-range parameters with a message that states the valid range", () => {
    expect(() => generateQRCode("x", { version: 11 })).toThrow(/version/i);
    expect(() => generateQRCode("x", { version: 11 })).toThrow(/1 and 10/);
    expect(() => generateQRCode("x", { version: 0 })).toThrow(/1 and 10/);
    expect(() => generateQRCode("x", { version: 1.5 })).toThrow(/version/i);
    expect(() => generateQRCode("x", { level: 9 })).toThrow(/level/i);
    expect(() => generateQRCode("x", { level: 9 })).toThrow(/0 and 3/);
    expect(() => generateQRCode("x", { level: -1 })).toThrow(/0 and 3/);
    expect(() => generateQRCode("x", { level: 1.5 })).toThrow(/level/i);
    expect(() => generateQRCode("x", { version: 1, level: 4 })).toThrow(/level/i);
  });

  it("reports a clear error when the payload does not fit the requested version", () => {
    expect(() => generateQRCode("x".repeat(64), { version: 1 })).toThrow(/do not fit version 1/i);
    expect(() => generateQRCode("x".repeat(300))).toThrow(/too large/i);
  });
});

// ---------------------------------------------------------------------------
// Watermark
// ---------------------------------------------------------------------------
describe("Watermark contract", () => {
  it("reports the removal of the overlay in React", async () => {
    const onRemove = vi.fn();
    const { container } = render(
      <ReactWatermark content="secret" onRemove={onRemove}>
        <span>content</span>
      </ReactWatermark>
    );
    await act(async () => {
      await Promise.resolve();
    });
    const overlay = container.querySelector(".wui-watermark__overlay");
    expect(overlay).not.toBeNull();
    await act(async () => {
      overlay.remove();
      await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(onRemove).toHaveBeenCalled();
  });

  it("emits remove in Vue and skips the overlay without content", async () => {
    const removals = [];
    const { host } = await mountVue(() =>
      h(VueWatermark, { content: "secret", onRemove: () => removals.push(1) }, { default: () => "body" })
    );
    await act(async () => {
      await Promise.resolve();
      await nextTick();
    });
    const overlay = host.querySelector(".wui-watermark__overlay");
    expect(overlay).not.toBeNull();
    await act(async () => {
      overlay.remove();
      await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 0));
      await nextTick();
    });
    expect(removals.length).toBe(1);

    const { host: emptyHost } = await mountVue(() => h(VueWatermark, {}));
    expect(emptyHost.querySelector(".wui-watermark__overlay")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Toast
// ---------------------------------------------------------------------------
describe("Toast contract", () => {
  it("closes once after the duration in React and clears on unmount", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { unmount } = render(<ReactToast duration={1000} onClose={onClose}>saved</ReactToast>);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    unmount();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("announces errors assertively and keeps other toasts polite", () => {
    const { container } = render(<ReactToast type="error">bad</ReactToast>);
    const toast = container.querySelector(".wui-toast");
    expect(toast).toHaveAttribute("role", "alert");
    expect(toast).toHaveAttribute("aria-live", "assertive");
  });

  it("restarts the React toast timer when duration changes", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { rerender } = render(<ReactToast duration={1000} onClose={onClose}>saved</ReactToast>);
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(onClose).not.toHaveBeenCalled();
    rerender(<ReactToast duration={500} onClose={onClose}>saved</ReactToast>);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not restart the React toast timer on a plain re-render", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { rerender } = render(<ReactToast duration={1000} onClose={onClose}>saved</ReactToast>);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(onClose).not.toHaveBeenCalled();
    rerender(<ReactToast duration={1000} onClose={onClose}>saved again</ReactToast>);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls the latest React toast callback exactly once", () => {
    vi.useFakeTimers();
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(<ReactToast duration={1000} onClose={first}>saved</ReactToast>);
    rerender(<ReactToast duration={1000} onClose={second}>saved</ReactToast>);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("emits close in Vue and restarts the timer when duration changes", async () => {
    vi.useFakeTimers();
    const closes = [];
    const duration = ref(1000);
    const { host } = await mountVue(() =>
      h(VueToast, { duration: duration.value, onClose: () => closes.push(1) }, { default: () => "hi" })
    );
    expect(host.querySelector(".wui-toast")).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(closes.length).toBe(0);
    await act(async () => {
      duration.value = 500;
      await nextTick();
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(closes.length).toBe(1);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(closes.length).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// Transfer
// ---------------------------------------------------------------------------
describe("Transfer contract", () => {
  it("moves items and reports the payload in React", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactTransfer dataSource={dataSource} onChange={onChange} />);
    const checkbox = within(container).getAllByRole("checkbox")[0];
    await act(async () => {
      fireEvent.click(checkbox);
    });
    expect(onChange).toHaveBeenCalledTimes(0);
    await act(async () => {
      fireEvent.click(within(container).getByRole("button", { name: "移到右侧" }));
    });
    expect(onChange).toHaveBeenCalledWith(["1"], "right", ["1"]);
  });

  it("supports an uncontrolled React transfer and toggles a row once", async () => {
    const { container } = render(<ReactTransfer dataSource={dataSource} defaultTargetKeys={[]} />);
    const checkbox = within(container).getAllByRole("checkbox")[0];
    await act(async () => {
      fireEvent.click(checkbox);
    });
    expect(checkbox).toBeChecked();
    await act(async () => {
      fireEvent.click(within(container).getByRole("button", { name: "移到右侧" }));
    });
    const groups = within(container).getAllByRole("group");
    expect(groups[1].textContent).toContain("One");
    expect(groups[0].textContent).not.toContain("One");
  });

  it("aligns the Vue transfer with the React channel", async () => {
    const changes = [];
    const { host } = await mountVue(() =>
      h(VueTransfer, {
        dataSource,
        modelValue: [],
        onChange: (next, direction, moved) => changes.push([next, direction, moved]),
      })
    );
    const checkbox = within(host).getAllByRole("checkbox")[0];
    await act(async () => {
      fireEvent.click(checkbox);
      await nextTick();
    });
    await act(async () => {
      fireEvent.click(within(host).getByRole("button", { name: "移到右侧" }));
      await nextTick();
    });
    expect(changes).toEqual([[["1"], "right", ["1"]]]);

    const { host: second } = await mountVue(() =>
      h(VueTransfer, {
        dataSource,
        targetKeys: [],
        onChange: (next, direction) => changes.push([next, direction]),
      })
    );
    expect(within(second).getAllByRole("group").length).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// Tree
// ---------------------------------------------------------------------------
describe("Tree contract", () => {
  it("exposes tree semantics and a single tab stop in React", async () => {
    const { container } = render(<ReactTree treeData={treeData} checkable defaultExpandedKeys={["root"]} />);
    const tree = within(container).getByRole("tree");
    expect(tree).toHaveAttribute("aria-multiselectable", "true");
    const items = within(container).getAllByRole("treeitem");
    expect(items[0]).toHaveAttribute("aria-level", "1");
    expect(items[0]).toHaveAttribute("aria-expanded", "true");
    expect(items[1]).toHaveAttribute("aria-level", "2");
    expect(items.map((item) => item.getAttribute("tabindex"))).toEqual(["0", "-1", "-1", "-1"]);
  });

  it("navigates, expands and selects with the keyboard in React", async () => {
    const onSelect = vi.fn();
    const onExpand = vi.fn();
    const { container } = render(
      <ReactTree treeData={treeData} onSelect={onSelect} onExpand={onExpand} defaultExpandedKeys={["root"]} />
    );
    const items = within(container).getAllByRole("treeitem");
    await act(async () => {
      items[0].focus();
      fireEvent.keyDown(items[0], { key: "ArrowDown" });
    });
    expect(document.activeElement).toBe(items[1]);
    await act(async () => {
      fireEvent.keyDown(items[1], { key: "ArrowLeft" });
    });
    expect(document.activeElement).toBe(items[0]);
    await act(async () => {
      fireEvent.keyDown(items[0], { key: "ArrowRight" });
    });
    expect(onExpand).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.keyDown(items[0], { key: "End" });
    });
    expect(document.activeElement).toBe(items[3]);
    await act(async () => {
      fireEvent.keyDown(items[3], { key: "Home" });
    });
    expect(document.activeElement).toBe(items[0]);
    await act(async () => {
      fireEvent.keyDown(items[0], { key: "Enter" });
    });
    expect(onSelect).toHaveBeenCalledWith(["root"], { node: treeData[0], selected: true });
  });

  it("expands and collapses with the arrow keys in React", async () => {
    const onExpand = vi.fn();
    const { container } = render(<ReactTree treeData={treeData} onExpand={onExpand} />);
    const items = within(container).getAllByRole("treeitem");
    await act(async () => {
      items[0].focus();
      fireEvent.keyDown(items[0], { key: "ArrowRight" });
    });
    expect(onExpand).toHaveBeenCalledWith(["root"]);
    const expanded = within(container).getAllByRole("treeitem");
    expect(expanded.length).toBe(4);
    await act(async () => {
      fireEvent.keyDown(expanded[0], { key: "ArrowLeft" });
    });
    expect(onExpand).toHaveBeenLastCalledWith([]);
    expect(within(container).getAllByRole("treeitem").length).toBe(2);
  });

  it("keeps controlled and uncontrolled key sets aligned in React", async () => {
    const onCheck = vi.fn();
    const { container, rerender } = render(
      <ReactTree
        treeData={treeData}
        checkable
        defaultExpandedKeys={["root"]}
        defaultCheckedKeys={["child"]}
        onCheck={onCheck}
      />
    );
    const checkboxes = within(container).getAllByRole("checkbox");
    expect(checkboxes[0]).not.toBeChecked();
    expect(checkboxes[1]).toBeChecked();

    rerender(
      <ReactTree treeData={treeData} checkable defaultExpandedKeys={["root"]} checkedKeys={["other"]} onCheck={onCheck} />
    );
    const controlled = within(container).getAllByRole("checkbox");
    expect(controlled[0]).not.toBeChecked();
    expect(controlled[1]).not.toBeChecked();
  });

  it("mirrors the React tree contract in Vue", async () => {
    const selections = [];
    const checks = [];
    const { host } = await mountVue(() =>
      h(VueTree, {
        treeData,
        checkable: true,
        defaultExpandedKeys: ["root"],
        onSelect: (keys) => selections.push(keys),
        onCheck: (keys) => checks.push(keys),
      })
    );
    const tree = within(host).getByRole("tree");
    expect(tree).toHaveAttribute("aria-multiselectable", "true");
    const items = within(host).getAllByRole("treeitem");
    expect(items[0]).toHaveAttribute("aria-level", "1");
    expect(items.map((item) => item.getAttribute("tabindex"))).toEqual(["0", "-1", "-1", "-1"]);

    await act(async () => {
      items[0].focus();
      fireEvent.keyDown(items[0], { key: "ArrowDown" });
      await nextTick();
    });
    expect(document.activeElement).toBe(items[1]);

    await act(async () => {
      fireEvent.keyDown(items[1], { key: "Enter" });
      await nextTick();
    });
    expect(selections).toEqual([["child"]]);

    // Nested check must report the whole key array, not the first key.
    const checkboxes = within(host).getAllByRole("checkbox");
    await act(async () => {
      fireEvent.click(checkboxes[1]);
      await nextTick();
    });
    expect(checks).toEqual([["child"]]);
  });

  it("cascades a React parent check to every descendant", async () => {
    const onCheck = vi.fn();
    const { container } = render(
      <ReactTree
        treeData={treeData}
        checkable
        defaultExpandedKeys={["root", "child-2"]}
        onCheck={onCheck}
      />
    );
    const checkboxes = within(container).getAllByRole("checkbox");
    await act(async () => {
      fireEvent.click(checkboxes[0]);
    });
    expect(onCheck).toHaveBeenCalledTimes(1);
    const [keys] = onCheck.mock.calls[0];
    expect(keys).toEqual(["root", "child", "child-2", "leaf"]);
    // 子节点复选框同步为选中
    expect(checkboxes[1]).toBeChecked();
    expect(checkboxes[2]).toBeChecked();
    expect(checkboxes[3]).toBeChecked();
    // 再次点击父节点取消勾选，级联取消所有后代
    await act(async () => {
      fireEvent.click(checkboxes[0]);
    });
    const [clearedKeys] = onCheck.mock.calls[1];
    expect(clearedKeys).toEqual([]);
    expect(checkboxes[1]).not.toBeChecked();
  });

  it("marks a React parent as half-checked when only some descendants are checked", async () => {
    const { container } = render(
      <ReactTree treeData={treeData} checkable defaultExpandedKeys={["root"]} />
    );
    const checkboxes = within(container).getAllByRole("checkbox");
    const items = within(container).getAllByRole("treeitem");
    await act(async () => {
      fireEvent.click(checkboxes[1]);
    });
    expect(items[0]).toHaveAttribute("aria-checked", "mixed");
    expect(checkboxes[0].indeterminate).toBe(true);
    expect(items[1]).toHaveAttribute("aria-checked", "true");
  });

  it("cascades a Vue parent check to every descendant", async () => {
    const checks = [];
    const { host } = await mountVue(() =>
      h(VueTree, {
        treeData,
        checkable: true,
        defaultExpandedKeys: ["root", "child-2"],
        onCheck: (keys) => checks.push(keys),
      })
    );
    const checkboxes = within(host).getAllByRole("checkbox");
    await act(async () => {
      fireEvent.click(checkboxes[0]);
      await nextTick();
    });
    expect(checks).toEqual([["root", "child", "child-2", "leaf"]]);
    expect(checkboxes[1]).toBeChecked();
    expect(checkboxes[2]).toBeChecked();
    expect(checkboxes[3]).toBeChecked();

    await act(async () => {
      fireEvent.click(checkboxes[0]);
      await nextTick();
    });
    expect(checks[1]).toEqual([]);
    expect(checkboxes[1]).not.toBeChecked();
  });

  it("marks a Vue parent as half-checked when only some descendants are checked", async () => {
    const { host } = await mountVue(() =>
      h(VueTree, { treeData, checkable: true, defaultExpandedKeys: ["root"] })
    );
    const checkboxes = within(host).getAllByRole("checkbox");
    const items = within(host).getAllByRole("treeitem");
    await act(async () => {
      fireEvent.click(checkboxes[1]);
      await nextTick();
    });
    expect(items[0]).toHaveAttribute("aria-checked", "mixed");
    expect(checkboxes[0].indeterminate).toBe(true);
    expect(items[1]).toHaveAttribute("aria-checked", "true");
  });

  it("supports controlled key sets in Vue", async () => {
    const { host } = await mountVue(() =>
      h(VueTree, { treeData, checkable: true, checkedKeys: ["leaf"], expandedKeys: ["root", "child-2"] })
    );
    const checkboxes = within(host).getAllByRole("checkbox");
    expect(checkboxes[3]).toBeChecked();
    const items = within(host).getAllByRole("treeitem");
    expect(items.length).toBe(5);
  });
});
