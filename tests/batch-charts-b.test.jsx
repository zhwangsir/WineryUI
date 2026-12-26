import { act } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createApp, h, nextTick } from "vue";

import ReactBarChartDefault, { BarChart as ReactBarChart } from "../components/react/bar-chart.jsx";
import * as ReactBarModule from "../components/react/bar-chart.jsx";
import ReactDonutChartDefault, { DonutChart as ReactDonutChart } from "../components/react/donut-chart.jsx";
import * as ReactDonutModule from "../components/react/donut-chart.jsx";

import VueBarChart from "../components/vue/bar-chart.vue";
import * as VueBarModule from "../components/vue/bar-chart.vue";
import VueDonutChart from "../components/vue/donut-chart.vue";
import * as VueDonutModule from "../components/vue/donut-chart.vue";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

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

async function vueStep(fn) {
  await act(async () => {
    fn();
    await nextTick();
  });
}

const vueFocus = (el) => vueStep(() => fireEvent.focus(el));
const vueBlur = (el) => vueStep(() => fireEvent.blur(el));
const vuePointerEnter = (el) => vueStep(() => fireEvent.pointerEnter(el));
const vuePointerLeave = (el) => vueStep(() => fireEvent.pointerLeave(el));

const BAR_BASIC = [
  { label: "A", value: 25 },
  { label: "B", value: 75 },
];

const getBars = (scope) => Array.from(scope.querySelectorAll(".wui-bar-chart__bar"));
const getSegments = (scope) => Array.from(scope.querySelectorAll(".wui-donut-chart__segment"));
const approx = (el, attr, expected) => expect(Number(el.getAttribute(attr))).toBeCloseTo(expected, 5);

beforeEach(() => {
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
  vi.unstubAllGlobals();
});

describe("BarChart (React + Vue)", () => {
  it("React BarChart exports default === named and renders default svg scaffolding", () => {
    expect(ReactBarChartDefault).toBe(ReactBarChart);
    expect(ReactBarModule.default).toBe(ReactBarChart);
    const { container } = render(<ReactBarChart data={BAR_BASIC} />);
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-bar-chart");
    expect(root.querySelector(".wui-bar-chart__plot")).not.toBeNull();
    const svg = root.querySelector("svg.wui-bar-chart__svg");
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute("viewBox", "0 0 480 240");
    expect(svg).toHaveAttribute("width", "480");
    expect(svg).toHaveAttribute("height", "240");
    expect(svg).toHaveAttribute("role", "group");
    expect(svg).toHaveAttribute("aria-label", "柱状图：2 个数据项");
    expect(root.querySelectorAll(".wui-bar-chart__grid")).toHaveLength(5);
    expect(root.querySelectorAll(".wui-bar-chart__axis")).toHaveLength(1);
    const bars = getBars(root);
    expect(bars).toHaveLength(2);
    expect(bars[0]).toHaveAttribute("role", "img");
    expect(bars[0]).toHaveAttribute("tabindex", "0");
    expect(bars[0]).toHaveAttribute("aria-label", "A：25");
    expect(bars[1]).toHaveAttribute("aria-label", "B：75");
    const labels = Array.from(root.querySelectorAll("text.wui-bar-chart__axis-label")).map((el) => el.textContent);
    expect(labels).toEqual(expect.arrayContaining(["-7.5", "15", "37.5", "60", "82.5", "A", "B"]));
  });

  it("React BarChart renders status empty state for empty, non-array, and all-invalid data", () => {
    const invalid = [{ value: NaN }, { value: Infinity }, { value: "12" }, null, {}, { value: undefined }];
    const { container, rerender } = render(<ReactBarChart data={[]} />);
    let root = container.firstElementChild;
    let empty = root.querySelector(".wui-bar-chart__empty");
    expect(empty).toHaveAttribute("role", "status");
    expect(empty.textContent).toBe("暂无数据");
    expect(root.querySelector("svg")).toBeNull();

    rerender(
      <ReactBarChart
        data={invalid}
        emptyText="无销量"
        className="extra"
        data-testid="bar-empty"
        style={{ maxWidth: "240px" }}
      />
    );
    root = container.firstElementChild;
    expect(root).toHaveClass("wui-bar-chart", "extra");
    expect(root).toHaveAttribute("data-testid", "bar-empty");
    expect(root.style.maxWidth).toBe("240px");
    expect(root.querySelector(".wui-bar-chart__empty").textContent).toBe("无销量");
    expect(root.querySelector("svg")).toBeNull();

    rerender(<ReactBarChart data={null} />);
    expect(container.querySelector(".wui-bar-chart__empty").textContent).toBe("暂无数据");
  });

  it("React BarChart normalizes size fallbacks, label defaults, and aria-label variants", () => {
    const { container, rerender } = render(
      <ReactBarChart
        data={[{ value: 3 }, { label: "", value: 5 }, { label: 0, value: 7 }]}
        width={320}
        height={200}
      />
    );
    let svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 320 200");
    expect(svg).toHaveAttribute("width", "320");
    expect(svg).toHaveAttribute("height", "200");
    expect(svg).toHaveAttribute("aria-label", "柱状图：3 个数据项");
    const bars = getBars(container);
    expect(bars[0]).toHaveAttribute("aria-label", "1：3");
    expect(bars[1]).toHaveAttribute("aria-label", "2：5");
    expect(bars[2]).toHaveAttribute("aria-label", "0：7");

    rerender(<ReactBarChart data={BAR_BASIC} width={0} height={-10} orientation="horizontal" />);
    svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 480 240");
    expect(svg).toHaveAttribute("width", "480");
    expect(svg).toHaveAttribute("height", "240");
    expect(svg).toHaveAttribute("aria-label", "横向柱状图：2 个数据项");

    rerender(<ReactBarChart data={BAR_BASIC} orientation="diagonal" ariaLabel="自定义柱图" />);
    svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-label", "自定义柱图");
    expect(svg).toHaveAttribute("viewBox", "0 0 480 240");
  });

  it("React BarChart computes vertical geometry with zero baseline and negative values", () => {
    const { container, rerender } = render(
      <ReactBarChart
        data={[{ label: "A", value: 25 }, { label: "B", value: 75 }]}
        min={0}
        max={100}
      />
    );
    let bars = getBars(container);
    approx(bars[0], "x", 83.9);
    approx(bars[0], "y", 163);
    approx(bars[0], "width", 130.2);
    approx(bars[0], "height", 49);
    approx(bars[1], "x", 293.9);
    approx(bars[1], "y", 65);
    approx(bars[1], "width", 130.2);
    approx(bars[1], "height", 147);
    const textA = Array.from(container.querySelectorAll("text.wui-bar-chart__axis-label")).find(
      (t) => t.textContent === "A"
    );
    expect(Number(textA.getAttribute("x"))).toBeCloseTo(149, 5);
    expect(Number(textA.getAttribute("y"))).toBeCloseTo(230, 5);
    expect(textA).toHaveAttribute("text-anchor", "middle");

    rerender(
      <ReactBarChart
        data={[{ label: "Neg", value: -50 }, { label: "Pos", value: 50 }]}
        min={-100}
        max={100}
      />
    );
    bars = getBars(container);
    approx(bars[0], "y", 114);
    approx(bars[0], "height", 49);
    approx(bars[1], "y", 65);
    approx(bars[1], "height", 49);
  });

  it("React BarChart computes horizontal geometry and swaps axis lines and labels", () => {
    const { container } = render(
      <ReactBarChart
        data={[{ label: "A", value: 25 }, { label: "B", value: 75 }]}
        orientation="horizontal"
        min={0}
        max={100}
      />
    );
    expect(container.querySelector("svg")).toHaveAttribute("aria-label", "横向柱状图：2 个数据项");
    const bars = getBars(container);
    approx(bars[0], "x", 88);
    approx(bars[0], "y", 34.62);
    approx(bars[0], "width", 92);
    approx(bars[0], "height", 60.76);
    approx(bars[1], "x", 88);
    approx(bars[1], "y", 132.62);
    approx(bars[1], "width", 276);
    approx(bars[1], "height", 60.76);
    const gridLines = container.querySelectorAll("line.wui-bar-chart__grid");
    expect(gridLines).toHaveLength(5);
    gridLines.forEach((line) => expect(line.getAttribute("x1")).toBe(line.getAttribute("x2")));
    expect(Number(gridLines[0].getAttribute("x1"))).toBeCloseTo(88, 5);
    expect(gridLines[0]).toHaveAttribute("y1", "16");
    expect(gridLines[0]).toHaveAttribute("y2", "212");
    const axis = container.querySelector("line.wui-bar-chart__axis");
    expect(axis).toHaveAttribute("x1", "88");
    expect(axis).toHaveAttribute("x2", "88");
    const labelA = Array.from(container.querySelectorAll("text.wui-bar-chart__axis-label")).find(
      (t) => t.textContent === "A"
    );
    expect(Number(labelA.getAttribute("x"))).toBeCloseTo(80, 5);
    expect(Number(labelA.getAttribute("y"))).toBeCloseTo(65, 5);
    expect(labelA).toHaveAttribute("text-anchor", "end");
    fireEvent.focus(bars[0]);
    const tooltip = container.querySelector(".wui-bar-chart__tooltip");
    expect(tooltip).toHaveClass("wui-bar-chart__tooltip--horizontal");
    expect(parseFloat(tooltip.style.left)).toBeCloseTo((180 / 480) * 100, 5);
    expect(parseFloat(tooltip.style.top)).toBeCloseTo((34.62 / 240) * 100, 5);
  });

  it("React BarChart overrides domain with min/max and normalizes yTicks", () => {
    const { container, rerender } = render(
      <ReactBarChart data={BAR_BASIC} min={0} max={100} yTicks={2} />
    );
    let labels = Array.from(container.querySelectorAll("text.wui-bar-chart__axis-label")).map(
      (el) => el.textContent
    );
    expect(labels.slice(0, 3)).toEqual(["0", "50", "100"]);
    expect(container.querySelectorAll(".wui-bar-chart__grid")).toHaveLength(3);

    rerender(<ReactBarChart data={BAR_BASIC} min={0} max={100} yTicks={0} />);
    expect(container.querySelectorAll(".wui-bar-chart__grid")).toHaveLength(5);
    rerender(<ReactBarChart data={BAR_BASIC} min={0} max={100} yTicks={-2} />);
    expect(container.querySelectorAll(".wui-bar-chart__grid")).toHaveLength(5);
    rerender(<ReactBarChart data={BAR_BASIC} min={0} max={100} yTicks={Number.NaN} />);
    expect(container.querySelectorAll(".wui-bar-chart__grid")).toHaveLength(5);
    rerender(<ReactBarChart data={BAR_BASIC} min={0} max={100} yTicks={2.9} />);
    expect(container.querySelectorAll(".wui-bar-chart__grid")).toHaveLength(3);

    rerender(<ReactBarChart data={BAR_BASIC} min={10} max={5} />);
    labels = Array.from(container.querySelectorAll("text.wui-bar-chart__axis-label")).map(
      (el) => el.textContent
    );
    expect(labels.slice(0, 5)).toEqual(["10", "10.25", "10.5", "10.75", "11"]);
  });

  it("React BarChart hides grid lines when showGrid is false but keeps axis and category labels", () => {
    const { container } = render(
      <ReactBarChart data={BAR_BASIC} min={0} max={100} showGrid={false} />
    );
    expect(container.querySelectorAll(".wui-bar-chart__grid")).toHaveLength(0);
    expect(container.querySelectorAll(".wui-bar-chart__axis")).toHaveLength(1);
    const labels = Array.from(
      container.querySelectorAll("text.wui-bar-chart__axis-label")
    ).map((el) => el.textContent);
    expect(labels).toEqual(["A", "B"]);
  });

  it("React BarChart applies formatValue to ticks, bar aria, and tooltip with default fallback", () => {
    const format = (value) => `${value}%`;
    const { container, rerender } = render(
      <ReactBarChart
        data={BAR_BASIC}
        min={0}
        max={100}
        yTicks={2}
        formatValue={format}
      />
    );
    const tickTexts = Array.from(container.querySelectorAll("text.wui-bar-chart__axis-label"))
      .slice(0, 3)
      .map((el) => el.textContent);
    expect(tickTexts).toEqual(["0%", "50%", "100%"]);
    const bars = getBars(container);
    expect(bars[0]).toHaveAttribute("aria-label", "A：25%");
    fireEvent.focus(bars[0]);
    expect(container.querySelector(".wui-bar-chart__tooltip-value").textContent).toBe("25%");
    fireEvent.blur(bars[0]);

    rerender(
      <ReactBarChart
        data={[{ label: "X", value: 1.234 }]}
        min={0}
        max={2}
        formatValue="not-a-function"
      />
    );
    expect(getBars(container)[0]).toHaveAttribute("aria-label", "X：1.23");
  });

  it("React BarChart resolves color precedence item.color > color prop > palette default", () => {
    const { container, rerender } = render(
      <ReactBarChart
        data={[
          { label: "A", value: 1, color: "tomato" },
          { label: "B", value: 2 },
          { label: "C", value: 3, color: "" },
        ]}
        color="steelblue"
      />
    );
    let bars = getBars(container);
    expect(bars[0]).toHaveAttribute("fill", "tomato");
    expect(bars[1]).toHaveAttribute("fill", "steelblue");
    expect(bars[2]).toHaveAttribute("fill", "steelblue");

    rerender(<ReactBarChart data={[{ label: "A", value: 1 }, { label: "B", value: 2 }]} />);
    bars = getBars(container);
    expect(bars[0]).toHaveAttribute("fill", "var(--winery-accent)");
    expect(bars[1]).toHaveAttribute("fill", "var(--winery-accent)");
  });

  it("React BarChart shows tooltip and dims sibling bars on pointer and focus, then hides on leave/blur", () => {
    const { container } = render(
      <ReactBarChart
        data={[{ label: "A", value: 25 }, { label: "B", value: 75 }]}
        min={0}
        max={100}
      />
    );
    const bars = getBars(container);
    fireEvent.pointerOver(bars[0]);
    let tooltip = container.querySelector(".wui-bar-chart__tooltip");
    expect(tooltip).not.toBeNull();
    expect(tooltip).toHaveAttribute("role", "status");
    expect(tooltip.querySelector(".wui-bar-chart__tooltip-label").textContent).toBe("A");
    expect(tooltip.querySelector(".wui-bar-chart__tooltip-value").textContent).toBe("25");
    expect(parseFloat(tooltip.style.left)).toBeCloseTo((149 / 480) * 100, 5);
    expect(parseFloat(tooltip.style.top)).toBeCloseTo((163 / 240) * 100, 5);
    expect(bars[0]).not.toHaveClass("wui-bar-chart__bar--dim");
    expect(bars[1]).toHaveClass("wui-bar-chart__bar--dim");

    fireEvent.pointerOut(bars[0]);
    expect(container.querySelector(".wui-bar-chart__tooltip")).toBeNull();
    expect(bars[1]).not.toHaveClass("wui-bar-chart__bar--dim");

    fireEvent.focus(bars[1]);
    tooltip = container.querySelector(".wui-bar-chart__tooltip");
    expect(tooltip.querySelector(".wui-bar-chart__tooltip-label").textContent).toBe("B");
    expect(tooltip.querySelector(".wui-bar-chart__tooltip-value").textContent).toBe("75");
    expect(bars[0]).toHaveClass("wui-bar-chart__bar--dim");
    expect(bars[1]).not.toHaveClass("wui-bar-chart__bar--dim");

    fireEvent.blur(bars[1]);
    expect(container.querySelector(".wui-bar-chart__tooltip")).toBeNull();
    expect(bars[0]).not.toHaveClass("wui-bar-chart__bar--dim");
  });

  it("React BarChart suppresses tooltip when showTooltip is false while hover dim still applies", () => {
    const { container } = render(
      <ReactBarChart
        data={[{ label: "A", value: 25 }, { label: "B", value: 75 }]}
        min={0}
        max={100}
        showTooltip={false}
      />
    );
    const bars = getBars(container);
    fireEvent.focus(bars[0]);
    expect(container.querySelector(".wui-bar-chart__tooltip")).toBeNull();
    expect(bars[1]).toHaveClass("wui-bar-chart__bar--dim");
    fireEvent.blur(bars[0]);
    expect(bars[1]).not.toHaveClass("wui-bar-chart__bar--dim");
  });

  it("React BarChart forwards rest props and merges className/style on root div", () => {
    const { container } = render(
      <ReactBarChart
        data={BAR_BASIC}
        className="custom-bar"
        id="bar-1"
        data-testid="bar-root"
        style={{ maxWidth: "360px" }}
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-bar-chart", "custom-bar");
    expect(root).toHaveAttribute("id", "bar-1");
    expect(root).toHaveAttribute("data-testid", "bar-root");
    expect(root.style.maxWidth).toBe("360px");
  });

  it("Vue BarChart SFC default export renders scaffolding and merges className, class attr, style, and attrs", async () => {
    expect(VueBarModule.default).toBe(VueBarChart);
    expect(VueBarModule.BarChart).toBeUndefined();
    const { host } = await mountVue(() =>
      h(VueBarChart, {
        data: BAR_BASIC,
        className: "from-prop",
        class: "from-attrs",
        style: { maxWidth: "320px" },
        "data-testid": "vue-bar",
      })
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-bar-chart", "from-prop", "from-attrs");
    expect(root).toHaveAttribute("data-testid", "vue-bar");
    expect(root.style.maxWidth).toBe("320px");
    const svg = root.querySelector("svg.wui-bar-chart__svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 480 240");
    expect(svg).toHaveAttribute("width", "480");
    expect(svg).toHaveAttribute("height", "240");
    expect(svg).toHaveAttribute("role", "group");
    expect(svg).toHaveAttribute("aria-label", "柱状图：2 个数据项");
    expect(root.querySelectorAll(".wui-bar-chart__grid")).toHaveLength(5);
    const bars = getBars(root);
    expect(bars).toHaveLength(2);
    expect(bars[0]).toHaveAttribute("role", "img");
    expect(bars[0]).toHaveAttribute("tabindex", "0");
    expect(bars[0]).toHaveAttribute("aria-label", "A：25");
  });

  it("Vue BarChart renders empty status for empty and all-invalid data and forwards attrs", async () => {
    const emptyView = await mountVue(() => h(VueBarChart, { data: [] }));
    let root = emptyView.host.firstElementChild;
    let empty = root.querySelector(".wui-bar-chart__empty");
    expect(empty).toHaveAttribute("role", "status");
    expect(empty.textContent).toBe("暂无数据");
    expect(root.querySelector("svg")).toBeNull();

    const invalidView = await mountVue(() =>
      h(VueBarChart, {
        data: [{ value: NaN }, { value: Infinity }, { value: "12" }, null, {}],
        emptyText: "无销量",
        className: "vue-empty",
        "data-testid": "vue-bar-empty",
      })
    );
    root = invalidView.host.firstElementChild;
    expect(root).toHaveClass("wui-bar-chart", "vue-empty");
    expect(root).toHaveAttribute("data-testid", "vue-bar-empty");
    expect(root.querySelector(".wui-bar-chart__empty").textContent).toBe("无销量");
    expect(root.querySelector("svg")).toBeNull();
  });

  it("Vue BarChart computes vertical geometry with zero baseline and negative values", async () => {
    const { host, unmount } = await mountVue(() =>
      h(VueBarChart, {
        data: [{ label: "A", value: 25 }, { label: "B", value: 75 }],
        min: 0,
        max: 100,
      })
    );
    let root = host.firstElementChild;
    let bars = getBars(root);
    expect(bars).toHaveLength(2);
    approx(bars[0], "x", 83.9);
    approx(bars[0], "y", 163);
    approx(bars[0], "width", 130.2);
    approx(bars[0], "height", 49);
    approx(bars[1], "x", 293.9);
    approx(bars[1], "y", 65);
    approx(bars[1], "height", 147);
    unmount();

    const negView = await mountVue(() =>
      h(VueBarChart, {
        data: [{ label: "Neg", value: -50 }, { label: "Pos", value: 50 }],
        min: -100,
        max: 100,
      })
    );
    root = negView.host.firstElementChild;
    bars = getBars(root);
    approx(bars[0], "y", 114);
    approx(bars[0], "height", 49);
    approx(bars[1], "y", 65);
    approx(bars[1], "height", 49);
  });

  it("Vue BarChart computes horizontal geometry and swaps axis lines and labels", async () => {
    const { host } = await mountVue(() =>
      h(VueBarChart, {
        data: [{ label: "A", value: 25 }, { label: "B", value: 75 }],
        orientation: "horizontal",
        min: 0,
        max: 100,
      })
    );
    const root = host.firstElementChild;
    expect(root.querySelector("svg")).toHaveAttribute("aria-label", "横向柱状图：2 个数据项");
    const bars = getBars(root);
    approx(bars[0], "x", 88);
    approx(bars[0], "y", 34.62);
    approx(bars[0], "width", 92);
    approx(bars[0], "height", 60.76);
    approx(bars[1], "x", 88);
    approx(bars[1], "y", 132.62);
    approx(bars[1], "width", 276);
    approx(bars[1], "height", 60.76);
    const gridLines = root.querySelectorAll("line.wui-bar-chart__grid");
    expect(gridLines).toHaveLength(5);
    expect(gridLines[0].getAttribute("x1")).toBe(gridLines[0].getAttribute("x2"));
    expect(Number(gridLines[0].getAttribute("x1"))).toBeCloseTo(88, 5);
    expect(gridLines[0]).toHaveAttribute("y1", "16");
    expect(gridLines[0]).toHaveAttribute("y2", "212");
    const axis = root.querySelector("line.wui-bar-chart__axis");
    expect(axis).toHaveAttribute("x1", "88");
    expect(axis).toHaveAttribute("x2", "88");
    const labelA = Array.from(root.querySelectorAll("text.wui-bar-chart__axis-label")).find(
      (t) => t.textContent === "A"
    );
    expect(Number(labelA.getAttribute("x"))).toBeCloseTo(80, 5);
    expect(Number(labelA.getAttribute("y"))).toBeCloseTo(65, 5);
    expect(labelA).toHaveAttribute("text-anchor", "end");
    await vueFocus(bars[0]);
    const tooltip = root.querySelector(".wui-bar-chart__tooltip");
    expect(tooltip).toHaveClass("wui-bar-chart__tooltip--horizontal");
    expect(parseFloat(tooltip.style.left)).toBeCloseTo((180 / 480) * 100, 5);
    expect(parseFloat(tooltip.style.top)).toBeCloseTo((34.62 / 240) * 100, 5);
  });

  it("Vue BarChart falls back on invalid sizes and labels missing values by filtered index", async () => {
    const { host } = await mountVue(() =>
      h(VueBarChart, {
        data: [{ value: 3 }, { label: "", value: 5 }],
        width: 320,
        height: 200,
      })
    );
    let root = host.firstElementChild;
    let svg = root.querySelector("svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 320 200");
    expect(svg).toHaveAttribute("width", "320");
    expect(svg).toHaveAttribute("height", "200");
    let bars = getBars(root);
    expect(bars[0]).toHaveAttribute("aria-label", "1：3");
    expect(bars[1]).toHaveAttribute("aria-label", "2：5");

    const badView = await mountVue(() =>
      h(VueBarChart, {
        data: BAR_BASIC,
        width: 0,
        height: -1,
        ariaLabel: "自定义柱图",
      })
    );
    root = badView.host.firstElementChild;
    svg = root.querySelector("svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 480 240");
    expect(svg).toHaveAttribute("width", "480");
    expect(svg).toHaveAttribute("height", "240");
    expect(svg).toHaveAttribute("aria-label", "自定义柱图");
  });

  it("Vue BarChart normalizes yTicks, hides grid with showGrid=false, and applies formatValue", async () => {
    const format = (value) => `${value}%`;
    const { host, unmount } = await mountVue(() =>
      h(VueBarChart, { data: BAR_BASIC, min: 0, max: 100, yTicks: 2, formatValue: format })
    );
    let root = host.firstElementChild;
    expect(root.querySelectorAll(".wui-bar-chart__grid")).toHaveLength(3);
    let labels = Array.from(root.querySelectorAll("text.wui-bar-chart__axis-label")).map(
      (el) => el.textContent
    );
    expect(labels.slice(0, 3)).toEqual(["0%", "50%", "100%"]);
    expect(getBars(root)[0]).toHaveAttribute("aria-label", "A：25%");
    await vueFocus(getBars(root)[0]);
    expect(root.querySelector(".wui-bar-chart__tooltip-value").textContent).toBe("25%");
    unmount();

    const fallbackTicks = await mountVue(() =>
      h(VueBarChart, { data: BAR_BASIC, min: 0, max: 100, yTicks: 0 })
    );
    root = fallbackTicks.host.firstElementChild;
    expect(root.querySelectorAll(".wui-bar-chart__grid")).toHaveLength(5);

    const gridOff = await mountVue(() =>
      h(VueBarChart, { data: BAR_BASIC, min: 0, max: 100, showGrid: false })
    );
    root = gridOff.host.firstElementChild;
    expect(root.querySelectorAll(".wui-bar-chart__grid")).toHaveLength(0);
    expect(root.querySelectorAll(".wui-bar-chart__axis")).toHaveLength(1);
    labels = Array.from(root.querySelectorAll("text.wui-bar-chart__axis-label")).map(
      (el) => el.textContent
    );
    expect(labels).toEqual(["A", "B"]);
  });

  it("Vue BarChart resolves color precedence item.color > color prop > palette default", async () => {
    const { host, unmount } = await mountVue(() =>
      h(VueBarChart, {
        data: [
          { label: "A", value: 1, color: "tomato" },
          { label: "B", value: 2 },
          { label: "C", value: 3, color: "" },
        ],
        color: "steelblue",
      })
    );
    let bars = getBars(host);
    expect(bars[0]).toHaveAttribute("fill", "tomato");
    expect(bars[1]).toHaveAttribute("fill", "steelblue");
    expect(bars[2]).toHaveAttribute("fill", "steelblue");
    unmount();

    const { host: defaultHost } = await mountVue(() =>
      h(VueBarChart, { data: [{ label: "A", value: 1 }] })
    );
    expect(getBars(defaultHost)[0]).toHaveAttribute("fill", "var(--winery-accent)");
  });

  it("Vue BarChart shows tooltip and dims bars on pointerenter and focus, then hides on leave/blur", async () => {
    const { host } = await mountVue(() =>
      h(VueBarChart, {
        data: [{ label: "A", value: 25 }, { label: "B", value: 75 }],
        min: 0,
        max: 100,
      })
    );
    const root = host.firstElementChild;
    const bars = getBars(root);
    await vuePointerEnter(bars[0]);
    let tooltip = root.querySelector(".wui-bar-chart__tooltip");
    expect(tooltip).not.toBeNull();
    expect(tooltip).toHaveAttribute("role", "status");
    expect(tooltip.querySelector(".wui-bar-chart__tooltip-label").textContent).toBe("A");
    expect(tooltip.querySelector(".wui-bar-chart__tooltip-value").textContent).toBe("25");
    expect(parseFloat(tooltip.style.left)).toBeCloseTo((149 / 480) * 100, 5);
    expect(parseFloat(tooltip.style.top)).toBeCloseTo((163 / 240) * 100, 5);
    expect(bars[0]).not.toHaveClass("wui-bar-chart__bar--dim");
    expect(bars[1]).toHaveClass("wui-bar-chart__bar--dim");

    await vuePointerLeave(bars[0]);
    expect(root.querySelector(".wui-bar-chart__tooltip")).toBeNull();
    expect(bars[1]).not.toHaveClass("wui-bar-chart__bar--dim");

    await vueFocus(bars[1]);
    tooltip = root.querySelector(".wui-bar-chart__tooltip");
    expect(tooltip.querySelector(".wui-bar-chart__tooltip-label").textContent).toBe("B");
    expect(tooltip.querySelector(".wui-bar-chart__tooltip-value").textContent).toBe("75");
    expect(bars[0]).toHaveClass("wui-bar-chart__bar--dim");
    expect(bars[1]).not.toHaveClass("wui-bar-chart__bar--dim");

    await vueBlur(bars[1]);
    expect(root.querySelector(".wui-bar-chart__tooltip")).toBeNull();
    expect(bars[0]).not.toHaveClass("wui-bar-chart__bar--dim");
  });

  it("Vue BarChart hides tooltip when showTooltip is false while dim still applies", async () => {
    const { host } = await mountVue(() =>
      h(VueBarChart, {
        data: [{ label: "A", value: 25 }, { label: "B", value: 75 }],
        min: 0,
        max: 100,
        showTooltip: false,
      })
    );
    const root = host.firstElementChild;
    const bars = getBars(root);
    await vueFocus(bars[0]);
    expect(root.querySelector(".wui-bar-chart__tooltip")).toBeNull();
    expect(bars[1]).toHaveClass("wui-bar-chart__bar--dim");
    await vueBlur(bars[0]);
    expect(bars[1]).not.toHaveClass("wui-bar-chart__bar--dim");
  });
});

describe("DonutChart (React + Vue)", () => {
  it("React DonutChart exports default === named and renders ring, center total, legend, and default aria", () => {
    expect(ReactDonutChartDefault).toBe(ReactDonutChart);
    expect(ReactDonutModule.default).toBe(ReactDonutChart);
    const { container } = render(
      <ReactDonutChart data={[{ label: "A", value: 30 }, { label: "B", value: 70 }]} />
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-donut-chart");
    const svg = root.querySelector("svg.wui-donut-chart__svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 180 180");
    expect(svg).toHaveAttribute("width", "180");
    expect(svg).toHaveAttribute("height", "180");
    expect(svg).toHaveAttribute("role", "group");
    expect(svg).toHaveAttribute("aria-label", "环形图：2 个分类，总计 100");
    const segments = getSegments(root);
    expect(segments).toHaveLength(2);
    segments.forEach((seg) => {
      expect(seg).toHaveAttribute("role", "img");
      expect(seg).toHaveAttribute("tabindex", "0");
    });
    expect(segments[0]).toHaveAttribute("aria-label", "A：30，30%");
    expect(segments[1]).toHaveAttribute("aria-label", "B：70，70%");
    expect(segments[0]).toHaveAttribute("fill", "var(--winery-accent)");
    expect(segments[1]).toHaveAttribute("fill", "var(--winery-success)");
    const centerValue = root.querySelector(".wui-donut-chart__center-value");
    expect(centerValue.textContent).toBe("100");
    expect(centerValue).toHaveAttribute("text-anchor", "middle");
    expect(root.querySelector(".wui-donut-chart__center-label")).toBeNull();
    const legend = root.querySelector("ul.wui-donut-chart__legend");
    expect(legend).toHaveAttribute("aria-label", "图例");
    const items = Array.from(legend.querySelectorAll(".wui-donut-chart__legend-item"));
    expect(items).toHaveLength(2);
    const swatch = items[0].querySelector(".wui-donut-chart__swatch");
    expect(swatch).not.toBeNull();
    expect(swatch).toHaveAttribute("aria-hidden", "true");
    expect(items[0].querySelector(".wui-donut-chart__legend-label").textContent).toBe("A");
    expect(items[0].querySelector(".wui-donut-chart__legend-value").textContent).toBe("30");
    expect(items[1].querySelector(".wui-donut-chart__legend-value").textContent).toBe("70");
  });

  it("React DonutChart renders empty status for empty and all non-positive data and forwards rest", () => {
    const { container, rerender } = render(<ReactDonutChart data={[]} />);
    let root = container.firstElementChild;
    let empty = root.querySelector(".wui-donut-chart__empty");
    expect(empty).toHaveAttribute("role", "status");
    expect(empty.textContent).toBe("暂无数据");
    expect(root.querySelector("svg")).toBeNull();
    expect(root.querySelector(".wui-donut-chart__legend")).toBeNull();

    rerender(
      <ReactDonutChart
        data={[{ value: 0 }, { value: -5 }, { value: NaN }, { value: Infinity }, { value: "10" }, null]}
        emptyText="暂无占比"
        className="custom-donut"
        data-testid="donut-empty"
        style={{ maxWidth: "200px" }}
      />
    );
    root = container.firstElementChild;
    expect(root).toHaveClass("wui-donut-chart", "custom-donut");
    expect(root).toHaveAttribute("data-testid", "donut-empty");
    expect(root.style.maxWidth).toBe("200px");
    expect(root.querySelector(".wui-donut-chart__empty").textContent).toBe("暂无占比");
    expect(root.querySelector("svg")).toBeNull();
  });

  it("React DonutChart filters non-positive entries, falls back labels, and cycles palette by filtered index", () => {
    const { container } = render(
      <ReactDonutChart
        data={[
          { label: "", value: 10 },
          { value: 20 },
          { label: "Zero", value: 0 },
          { label: "Neg", value: -5 },
          { label: "NaN", value: NaN },
          { label: "Str", value: "30" },
          { label: "E", value: 30 },
        ]}
      />
    );
    const root = container.firstElementChild;
    expect(root.querySelector("svg")).toHaveAttribute("aria-label", "环形图：3 个分类，总计 60");
    const segments = getSegments(root);
    expect(segments).toHaveLength(3);
    expect(segments[0]).toHaveAttribute("aria-label", "1：10，16.7%");
    expect(segments[1]).toHaveAttribute("aria-label", "2：20，33.3%");
    expect(segments[2]).toHaveAttribute("aria-label", "E：30，50%");
    expect(segments[0]).toHaveAttribute("fill", "var(--winery-accent)");
    expect(segments[1]).toHaveAttribute("fill", "var(--winery-success)");
    expect(segments[2]).toHaveAttribute("fill", "var(--winery-warning)");
    const legendLabels = Array.from(
      root.querySelectorAll(".wui-donut-chart__legend-label")
    ).map((el) => el.textContent);
    expect(legendLabels).toEqual(["1", "2", "E"]);
    expect(root.querySelector(".wui-donut-chart__center-value").textContent).toBe("60");
  });

  it("React DonutChart rounds per-segment percentages to one decimal", () => {
    const { container } = render(
      <ReactDonutChart
        data={[{ label: "A", value: 1 }, { label: "B", value: 1 }, { label: "C", value: 1 }]}
      />
    );
    const segments = getSegments(container);
    expect(segments.map((s) => s.getAttribute("aria-label"))).toEqual([
      "A：1，33.3%",
      "B：1，33.3%",
      "C：1，33.3%",
    ]);
  });

  it("React DonutChart computes segment paths with gap angle and clamps gap to 0..45 degrees", () => {
    const data = [{ label: "A", value: 50 }, { label: "B", value: 50 }];
    const gap0D0 = "M100 1 A99 99 0 0 1 100 199 L100 179 A79 79 0 0 0 100 21 Z";
    const { container, rerender } = render(
      <ReactDonutChart data={data} size={200} thickness={20} gap={0} />
    );
    let segments = getSegments(container);
    expect(segments[0].getAttribute("d")).toBe(gap0D0);
    expect(segments[1].getAttribute("d")).toBe("M100 199 A99 99 0 0 1 100 1 L100 21 A79 79 0 0 0 100 179 Z");

    rerender(<ReactDonutChart data={data} size={200} thickness={20} gap={2} />);
    segments = getSegments(container);
    const gap2First = segments[0].getAttribute("d");
    expect(gap2First).toBe(
      "M101.728 1.015 A99 99 0 0 1 101.728 198.985 L101.379 178.988 A79 79 0 0 0 101.379 21.012 Z"
    );

    rerender(<ReactDonutChart data={data} size={200} thickness={20} gap={45} />);
    const gap45First = getSegments(container)[0].getAttribute("d");
    rerender(<ReactDonutChart data={data} size={200} thickness={20} gap={90} />);
    expect(getSegments(container)[0].getAttribute("d")).toBe(gap45First);

    rerender(<ReactDonutChart data={data} size={200} thickness={20} gap={-5} />);
    expect(getSegments(container)[0].getAttribute("d")).toBe(gap0D0);

    rerender(<ReactDonutChart data={data} size={200} thickness={20} gap="oops" />);
    expect(getSegments(container)[0].getAttribute("d")).toBe(gap2First);
  });

  it("React DonutChart draws a full ring for a single 100% segment and ignores gap", () => {
    const fullD = "M90 1 A89 89 0 1 1 89.991 1 L89.994 25 A65 65 0 1 0 90 25 Z";
    const { container, rerender } = render(
      <ReactDonutChart data={[{ label: "全部", value: 100 }]} gap={10} />
    );
    let segments = getSegments(container);
    expect(segments).toHaveLength(1);
    expect(segments[0].getAttribute("d")).toBe(fullD);
    expect(segments[0]).toHaveAttribute("aria-label", "全部：100，100%");
    expect(container.querySelector(".wui-donut-chart__center-value").textContent).toBe("100");

    rerender(<ReactDonutChart data={[{ label: "全部", value: 100 }]} gap={0} />);
    expect(getSegments(container)[0].getAttribute("d")).toBe(fullD);
    rerender(<ReactDonutChart data={[{ label: "全部", value: 100 }]} gap={45} />);
    expect(getSegments(container)[0].getAttribute("d")).toBe(fullD);
  });

  it("React DonutChart clamps inner radius to 20% of outer radius and falls back on invalid size/thickness", () => {
    const data = [{ label: "A", value: 50 }, { label: "B", value: 50 }];
    const { container, rerender } = render(
      <ReactDonutChart data={data} size={0} thickness={0} gap={0} />
    );
    let svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 180 180");
    expect(svg).toHaveAttribute("width", "180");
    expect(svg).toHaveAttribute("height", "180");
    expect(getSegments(container)[0].getAttribute("d")).toContain("A65 65 0 0 0");

    rerender(<ReactDonutChart data={data} size={200} thickness={500} gap={0} />);
    svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 200 200");
    expect(svg).toHaveAttribute("width", "200");
    expect(svg).toHaveAttribute("height", "200");
    expect(getSegments(container)[0].getAttribute("d")).toBe(
      "M100 1 A99 99 0 0 1 100 199 L100 119.8 A19.8 19.8 0 0 0 100 80.2 Z"
    );
  });

  it("React DonutChart renders custom centerValue and centerLabel with adjusted positions", () => {
    const data = [{ label: "A", value: 30 }, { label: "B", value: 70 }];
    const { container, rerender } = render(
      <ReactDonutChart data={data} centerValue="¥120" centerLabel="营收" />
    );
    const centerValue = container.querySelector(".wui-donut-chart__center-value");
    expect(centerValue.textContent).toBe("¥120");
    expect(Number(centerValue.getAttribute("x"))).toBeCloseTo(90, 5);
    expect(Number(centerValue.getAttribute("y"))).toBeCloseTo(86.4, 5);
    expect(centerValue).toHaveAttribute("text-anchor", "middle");
    expect(centerValue).toHaveAttribute("dominant-baseline", "middle");
    const centerLabel = container.querySelector(".wui-donut-chart__center-label");
    expect(centerLabel.textContent).toBe("营收");
    expect(Number(centerLabel.getAttribute("x"))).toBeCloseTo(90, 5);
    expect(Number(centerLabel.getAttribute("y"))).toBeCloseTo(111.6, 5);

    rerender(<ReactDonutChart data={data} centerValue={0} />);
    const zeroValue = container.querySelector(".wui-donut-chart__center-value");
    expect(zeroValue.textContent).toBe("0");
    expect(Number(zeroValue.getAttribute("y"))).toBeCloseTo(90, 5);
    expect(container.querySelector(".wui-donut-chart__center-label")).toBeNull();
  });

  it("React DonutChart hides centerValue for null or empty while keeping centerLabel", () => {
    const data = [{ label: "A", value: 10 }];
    const { container, rerender } = render(
      <ReactDonutChart data={data} centerValue={null} centerLabel="总计" />
    );
    expect(container.querySelector(".wui-donut-chart__center-value")).toBeNull();
    const label = container.querySelector(".wui-donut-chart__center-label");
    expect(label.textContent).toBe("总计");

    rerender(<ReactDonutChart data={data} centerValue="" />);
    expect(container.querySelector(".wui-donut-chart__center-value")).toBeNull();
    expect(container.querySelector(".wui-donut-chart__center-label")).toBeNull();
  });

  it("React DonutChart applies formatValue to aria, center total, segment labels, legend, and tooltip", () => {
    const format = (v) => `${v} 件`;
    const { container } = render(
      <ReactDonutChart
        data={[{ label: "A", value: 2 }, { label: "B", value: 3 }]}
        formatValue={format}
      />
    );
    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-label",
      "环形图：2 个分类，总计 5 件"
    );
    expect(container.querySelector(".wui-donut-chart__center-value").textContent).toBe("5 件");
    const segments = getSegments(container);
    expect(segments[0]).toHaveAttribute("aria-label", "A：2 件，40%");
    expect(segments[1]).toHaveAttribute("aria-label", "B：3 件，60%");
    const legendValues = Array.from(
      container.querySelectorAll(".wui-donut-chart__legend-value")
    ).map((el) => el.textContent);
    expect(legendValues).toEqual(["2 件", "3 件"]);
    fireEvent.focus(segments[0]);
    const tooltip = container.querySelector(".wui-donut-chart__tooltip");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-value").textContent).toBe("2 件 · 40%");
  });

  it("React DonutChart hides legend when showLegend is false", () => {
    const { container } = render(
      <ReactDonutChart
        data={[{ label: "A", value: 30 }, { label: "B", value: 70 }]}
        showLegend={false}
      />
    );
    expect(container.querySelector(".wui-donut-chart__legend")).toBeNull();
    expect(getSegments(container)).toHaveLength(2);
  });

  it("React DonutChart shows tooltip and dims sibling segments on pointer and focus, then hides on leave/blur", () => {
    const data = [{ label: "A", value: 1 }, { label: "B", value: 1 }, { label: "C", value: 1 }];
    const { container } = render(<ReactDonutChart data={data} />);
    const segments = getSegments(container);
    fireEvent.pointerOver(segments[0]);
    let tooltip = container.querySelector(".wui-donut-chart__tooltip");
    expect(tooltip).not.toBeNull();
    expect(tooltip).toHaveAttribute("role", "status");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-label").textContent).toBe("A");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-value").textContent).toBe("1 · 33.3%");
    expect(parseFloat(tooltip.style.left)).toBeCloseTo(100, 4);
    expect(parseFloat(tooltip.style.top)).toBeCloseTo((57.5 / 180) * 100, 4);
    expect(tooltip).toHaveClass("wui-donut-chart__tooltip--right", "wui-donut-chart__tooltip--above");
    expect(segments[0]).not.toHaveClass("wui-donut-chart__segment--dim");
    expect(segments[1]).toHaveClass("wui-donut-chart__segment--dim");
    expect(segments[2]).toHaveClass("wui-donut-chart__segment--dim");

    fireEvent.pointerOut(segments[0]);
    expect(container.querySelector(".wui-donut-chart__tooltip")).toBeNull();
    expect(segments[1]).not.toHaveClass("wui-donut-chart__segment--dim");

    fireEvent.focus(segments[1]);
    tooltip = container.querySelector(".wui-donut-chart__tooltip");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-label").textContent).toBe("B");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-value").textContent).toBe("1 · 33.3%");
    expect(segments[0]).toHaveClass("wui-donut-chart__segment--dim");
    expect(segments[1]).not.toHaveClass("wui-donut-chart__segment--dim");
    fireEvent.blur(segments[1]);
    expect(container.querySelector(".wui-donut-chart__tooltip")).toBeNull();
    expect(segments[0]).not.toHaveClass("wui-donut-chart__segment--dim");
  });

  it("React DonutChart suppresses tooltip when showTooltip is false while hover dim still applies", () => {
    const { container } = render(
      <ReactDonutChart
        data={[{ label: "A", value: 1 }, { label: "B", value: 2 }]}
        showTooltip={false}
      />
    );
    const segments = getSegments(container);
    fireEvent.focus(segments[0]);
    expect(container.querySelector(".wui-donut-chart__tooltip")).toBeNull();
    expect(segments[1]).toHaveClass("wui-donut-chart__segment--dim");
    fireEvent.blur(segments[0]);
    expect(segments[1]).not.toHaveClass("wui-donut-chart__segment--dim");
  });

  it("React DonutChart positions a single full-ring tooltip at the segment midpoint", () => {
    const { container } = render(
      <ReactDonutChart data={[{ label: "全部", value: 100 }]} />
    );
    const segment = getSegments(container)[0];
    fireEvent.focus(segment);
    const tooltip = container.querySelector(".wui-donut-chart__tooltip");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-label").textContent).toBe("全部");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-value").textContent).toBe("100 · 100%");
    expect(parseFloat(tooltip.style.left)).toBeCloseTo(100, 5);
    expect(parseFloat(tooltip.style.top)).toBeCloseTo((122.5 / 180) * 100, 5);
    expect(tooltip).toHaveClass("wui-donut-chart__tooltip--right", "wui-donut-chart__tooltip--below");
    expect(segment).not.toHaveClass("wui-donut-chart__segment--dim");
  });

  it("React DonutChart supports custom aria-label, className, rest props, and size viewBox", () => {
    const { container } = render(
      <ReactDonutChart
        data={[{ label: "A", value: 10 }, { label: "B", value: 20 }]}
        ariaLabel="销售占比"
        size={240}
        className="custom-donut"
        data-testid="donut-root"
        style={{ maxWidth: "300px" }}
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-donut-chart", "custom-donut");
    expect(root).toHaveAttribute("data-testid", "donut-root");
    expect(root.style.maxWidth).toBe("300px");
    const svg = root.querySelector("svg");
    expect(svg).toHaveAttribute("aria-label", "销售占比");
    expect(svg).toHaveAttribute("viewBox", "0 0 240 240");
    expect(svg).toHaveAttribute("width", "240");
    expect(svg).toHaveAttribute("height", "240");
  });

  it("Vue DonutChart SFC default export renders scaffolding and merges className, class attr, style, and attrs", async () => {
    expect(VueDonutModule.default).toBe(VueDonutChart);
    expect(VueDonutModule.DonutChart).toBeUndefined();
    const { host } = await mountVue(() =>
      h(VueDonutChart, {
        data: [{ label: "A", value: 30 }, { label: "B", value: 70 }],
        className: "from-prop",
        class: "from-attrs",
        style: { maxWidth: "260px" },
        "data-testid": "vue-donut",
      })
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-donut-chart", "from-prop", "from-attrs");
    expect(root).toHaveAttribute("data-testid", "vue-donut");
    expect(root.style.maxWidth).toBe("260px");
    const svg = root.querySelector("svg.wui-donut-chart__svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 180 180");
    expect(svg).toHaveAttribute("width", "180");
    expect(svg).toHaveAttribute("height", "180");
    expect(svg).toHaveAttribute("role", "group");
    expect(svg).toHaveAttribute("aria-label", "环形图：2 个分类，总计 100");
    const segments = getSegments(root);
    expect(segments).toHaveLength(2);
    expect(segments[0]).toHaveAttribute("aria-label", "A：30，30%");
    expect(segments[0]).toHaveAttribute("role", "img");
    expect(segments[0]).toHaveAttribute("tabindex", "0");
    expect(segments[0]).toHaveAttribute("fill", "var(--winery-accent)");
    expect(segments[1]).toHaveAttribute("fill", "var(--winery-success)");
    expect(root.querySelector(".wui-donut-chart__center-value").textContent).toBe("100");
    expect(root.querySelector(".wui-donut-chart__legend")).toHaveAttribute("aria-label", "图例");
  });

  it("Vue DonutChart renders empty status for empty and non-positive data and forwards attrs", async () => {
    const emptyView = await mountVue(() => h(VueDonutChart, { data: [] }));
    let root = emptyView.host.firstElementChild;
    expect(root.querySelector(".wui-donut-chart__empty")).toHaveAttribute("role", "status");
    expect(root.querySelector(".wui-donut-chart__empty").textContent).toBe("暂无数据");
    expect(root.querySelector("svg")).toBeNull();
    expect(root.querySelector(".wui-donut-chart__legend")).toBeNull();

    const badView = await mountVue(() =>
      h(VueDonutChart, {
        data: [{ value: 0 }, { value: -1 }, { value: NaN }, { value: "5" }, null],
        emptyText: "暂无占比",
        className: "vue-empty",
        "data-testid": "vue-donut-empty",
      })
    );
    root = badView.host.firstElementChild;
    expect(root).toHaveClass("wui-donut-chart", "vue-empty");
    expect(root).toHaveAttribute("data-testid", "vue-donut-empty");
    expect(root.querySelector(".wui-donut-chart__empty").textContent).toBe("暂无占比");
    expect(root.querySelector("svg")).toBeNull();
  });

  it("Vue DonutChart filters non-positive entries, falls back labels, and cycles palette by filtered index", async () => {
    const { host } = await mountVue(() =>
      h(VueDonutChart, {
        data: [
          { label: "", value: 10 },
          { value: 20 },
          { label: "Zero", value: 0 },
          { label: "Neg", value: -5 },
          { label: "Str", value: "30" },
          { label: "E", value: 30 },
        ],
      })
    );
    const root = host.firstElementChild;
    expect(root.querySelector("svg")).toHaveAttribute("aria-label", "环形图：3 个分类，总计 60");
    const segments = getSegments(root);
    expect(segments).toHaveLength(3);
    expect(segments[0]).toHaveAttribute("aria-label", "1：10，16.7%");
    expect(segments[1]).toHaveAttribute("aria-label", "2：20，33.3%");
    expect(segments[2]).toHaveAttribute("aria-label", "E：30，50%");
    expect(segments[0]).toHaveAttribute("fill", "var(--winery-accent)");
    expect(segments[1]).toHaveAttribute("fill", "var(--winery-success)");
    expect(segments[2]).toHaveAttribute("fill", "var(--winery-warning)");
    const legendLabels = Array.from(root.querySelectorAll(".wui-donut-chart__legend-label")).map(
      (el) => el.textContent
    );
    expect(legendLabels).toEqual(["1", "2", "E"]);
    expect(root.querySelector(".wui-donut-chart__center-value").textContent).toBe("60");
  });

  it("Vue DonutChart computes gap geometry and clamps gap to 0..45 degrees", async () => {
    const data = [{ label: "A", value: 50 }, { label: "B", value: 50 }];
    const gap0D0 = "M100 1 A99 99 0 0 1 100 199 L100 179 A79 79 0 0 0 100 21 Z";
    const { host: gap0Host } = await mountVue(() =>
      h(VueDonutChart, { data, size: 200, thickness: 20, gap: 0 })
    );
    const gap0Segments = getSegments(gap0Host);
    expect(gap0Segments[0].getAttribute("d")).toBe(gap0D0);
    expect(gap0Segments[1].getAttribute("d")).toBe(
      "M100 199 A99 99 0 0 1 100 1 L100 21 A79 79 0 0 0 100 179 Z"
    );

    const { host: gap2Host } = await mountVue(() =>
      h(VueDonutChart, { data, size: 200, thickness: 20, gap: 2 })
    );
    const gap2First = getSegments(gap2Host)[0].getAttribute("d");
    expect(gap2First).toBe(
      "M101.728 1.015 A99 99 0 0 1 101.728 198.985 L101.379 178.988 A79 79 0 0 0 101.379 21.012 Z"
    );

    const { host: gap45Host } = await mountVue(() =>
      h(VueDonutChart, { data, size: 200, thickness: 20, gap: 45 })
    );
    const gap45First = getSegments(gap45Host)[0].getAttribute("d");
    const { host: gap90Host } = await mountVue(() =>
      h(VueDonutChart, { data, size: 200, thickness: 20, gap: 90 })
    );
    expect(getSegments(gap90Host)[0].getAttribute("d")).toBe(gap45First);

    const { host: gapNegHost } = await mountVue(() =>
      h(VueDonutChart, { data, size: 200, thickness: 20, gap: -5 })
    );
    expect(getSegments(gapNegHost)[0].getAttribute("d")).toBe(gap0D0);

    const { host: gapNanHost } = await mountVue(() =>
      h(VueDonutChart, { data, size: 200, thickness: 20, gap: Number.NaN })
    );
    expect(getSegments(gapNanHost)[0].getAttribute("d")).toBe(gap2First);
  });

  it("Vue DonutChart draws a full ring for a single segment and clamps thickness to inner radius floor", async () => {
    const { host } = await mountVue(() =>
      h(VueDonutChart, { data: [{ label: "全部", value: 100 }], gap: 20 })
    );
    const root = host.firstElementChild;
    const segments = getSegments(root);
    expect(segments).toHaveLength(1);
    expect(segments[0].getAttribute("d")).toBe(
      "M90 1 A89 89 0 1 1 89.991 1 L89.994 25 A65 65 0 1 0 90 25 Z"
    );
    expect(segments[0]).toHaveAttribute("aria-label", "全部：100，100%");

    const { host: sizeHost } = await mountVue(() =>
      h(VueDonutChart, {
        data: [{ label: "A", value: 50 }, { label: "B", value: 50 }],
        size: 0,
        thickness: 0,
        gap: 0,
      })
    );
    const svg = sizeHost.querySelector("svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 180 180");
    expect(getSegments(sizeHost)[0].getAttribute("d")).toContain("A65 65 0 0 0");

    const { host: thickHost } = await mountVue(() =>
      h(VueDonutChart, {
        data: [{ label: "A", value: 50 }, { label: "B", value: 50 }],
        size: 200,
        thickness: 500,
        gap: 0,
      })
    );
    expect(thickHost.querySelector("svg")).toHaveAttribute("viewBox", "0 0 200 200");
    expect(getSegments(thickHost)[0].getAttribute("d")).toBe(
      "M100 1 A99 99 0 0 1 100 199 L100 119.8 A19.8 19.8 0 0 0 100 80.2 Z"
    );
  });

  it("Vue DonutChart resolves centerValue, centerLabel, null hiding, and showLegend false", async () => {
    const data = [{ label: "A", value: 30 }, { label: "B", value: 70 }];
    const { host } = await mountVue(() =>
      h(VueDonutChart, { data, centerValue: "¥120", centerLabel: "营收" })
    );
    const root = host.firstElementChild;
    const centerValue = root.querySelector(".wui-donut-chart__center-value");
    expect(centerValue.textContent).toBe("¥120");
    expect(Number(centerValue.getAttribute("y"))).toBeCloseTo(86.4, 5);
    const centerLabel = root.querySelector(".wui-donut-chart__center-label");
    expect(centerLabel.textContent).toBe("营收");
    expect(Number(centerLabel.getAttribute("y"))).toBeCloseTo(111.6, 5);

    const { host: hiddenHost } = await mountVue(() =>
      h(VueDonutChart, { data, centerValue: null, centerLabel: "总计", showLegend: false })
    );
    const hiddenRoot = hiddenHost.firstElementChild;
    expect(hiddenRoot.querySelector(".wui-donut-chart__center-value")).toBeNull();
    expect(hiddenRoot.querySelector(".wui-donut-chart__center-label").textContent).toBe("总计");
    expect(hiddenRoot.querySelector(".wui-donut-chart__legend")).toBeNull();

    const { host: zeroHost } = await mountVue(() =>
      h(VueDonutChart, { data, centerValue: 0 })
    );
    expect(zeroHost.querySelector(".wui-donut-chart__center-value").textContent).toBe("0");
  });

  it("Vue DonutChart applies formatValue to aria, center total, segments, legend, and tooltip", async () => {
    const format = (v) => `${v} 件`;
    const { host } = await mountVue(() =>
      h(VueDonutChart, {
        data: [{ label: "A", value: 2 }, { label: "B", value: 3 }],
        formatValue: format,
      })
    );
    const root = host.firstElementChild;
    expect(root.querySelector("svg")).toHaveAttribute(
      "aria-label",
      "环形图：2 个分类，总计 5 件"
    );
    expect(root.querySelector(".wui-donut-chart__center-value").textContent).toBe("5 件");
    const segments = getSegments(root);
    expect(segments[0]).toHaveAttribute("aria-label", "A：2 件，40%");
    expect(segments[1]).toHaveAttribute("aria-label", "B：3 件，60%");
    const legendValues = Array.from(root.querySelectorAll(".wui-donut-chart__legend-value")).map(
      (el) => el.textContent
    );
    expect(legendValues).toEqual(["2 件", "3 件"]);
    await vueFocus(segments[0]);
    const tooltip = root.querySelector(".wui-donut-chart__tooltip");
    expect(tooltip).not.toBeNull();
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-value").textContent).toBe("2 件 · 40%");
  });

  it("Vue DonutChart shows tooltip and dims sibling segments on pointerenter and focus, then hides on leave/blur", async () => {
    const { host } = await mountVue(() =>
      h(VueDonutChart, {
        data: [{ label: "A", value: 1 }, { label: "B", value: 1 }, { label: "C", value: 1 }],
      })
    );
    const root = host.firstElementChild;
    const segments = getSegments(root);
    await vuePointerEnter(segments[0]);
    let tooltip = root.querySelector(".wui-donut-chart__tooltip");
    expect(tooltip).not.toBeNull();
    expect(tooltip).toHaveAttribute("role", "status");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-label").textContent).toBe("A");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-value").textContent).toBe("1 · 33.3%");
    expect(parseFloat(tooltip.style.left)).toBeCloseTo(100, 4);
    expect(parseFloat(tooltip.style.top)).toBeCloseTo((57.5 / 180) * 100, 4);
    expect(tooltip).toHaveClass("wui-donut-chart__tooltip--right", "wui-donut-chart__tooltip--above");
    expect(segments[0]).not.toHaveClass("wui-donut-chart__segment--dim");
    expect(segments[1]).toHaveClass("wui-donut-chart__segment--dim");
    expect(segments[2]).toHaveClass("wui-donut-chart__segment--dim");

    await vuePointerLeave(segments[0]);
    expect(root.querySelector(".wui-donut-chart__tooltip")).toBeNull();
    expect(segments[1]).not.toHaveClass("wui-donut-chart__segment--dim");

    await vueFocus(segments[2]);
    tooltip = root.querySelector(".wui-donut-chart__tooltip");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-label").textContent).toBe("C");
    expect(segments[0]).toHaveClass("wui-donut-chart__segment--dim");
    expect(segments[1]).toHaveClass("wui-donut-chart__segment--dim");
    expect(segments[2]).not.toHaveClass("wui-donut-chart__segment--dim");

    await vueBlur(segments[2]);
    expect(root.querySelector(".wui-donut-chart__tooltip")).toBeNull();
    expect(segments[0]).not.toHaveClass("wui-donut-chart__segment--dim");
  });

  it("Vue DonutChart hides tooltip when showTooltip is false while dim still applies", async () => {
    const { host } = await mountVue(() =>
      h(VueDonutChart, {
        data: [{ label: "A", value: 1 }, { label: "B", value: 2 }],
        showTooltip: false,
      })
    );
    const segments = getSegments(host);
    await vueFocus(segments[0]);
    expect(host.querySelector(".wui-donut-chart__tooltip")).toBeNull();
    expect(segments[1]).toHaveClass("wui-donut-chart__segment--dim");
    await vueBlur(segments[0]);
    expect(segments[1]).not.toHaveClass("wui-donut-chart__segment--dim");
  });

  it("Vue DonutChart supports custom aria-label, size viewBox, and single-segment tooltip position", async () => {
    const { host } = await mountVue(() =>
      h(VueDonutChart, {
        data: [{ label: "全部", value: 100 }],
        ariaLabel: "销售占比",
        size: 240,
      })
    );
    const root = host.firstElementChild;
    const svg = root.querySelector("svg");
    expect(svg).toHaveAttribute("aria-label", "销售占比");
    expect(svg).toHaveAttribute("viewBox", "0 0 240 240");
    expect(svg).toHaveAttribute("width", "240");
    expect(svg).toHaveAttribute("height", "240");
    await vueFocus(getSegments(root)[0]);
    const tooltip = root.querySelector(".wui-donut-chart__tooltip");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-label").textContent).toBe("全部");
    expect(tooltip.querySelector(".wui-donut-chart__tooltip-value").textContent).toBe("100 · 100%");
    expect(parseFloat(tooltip.style.left)).toBeCloseTo(100, 5);
    expect(parseFloat(tooltip.style.top)).toBeCloseTo((167.5 / 240) * 100, 5);
    expect(tooltip).toHaveClass("wui-donut-chart__tooltip--right", "wui-donut-chart__tooltip--below");
  });
});
