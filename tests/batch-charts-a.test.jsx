import { act } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createApp, h, nextTick } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ReactSparklineDefault, { Sparkline as ReactSparkline } from "../components/react/sparkline.jsx";
import ReactLineChartDefault, { LineChart as ReactLineChart } from "../components/react/line-chart.jsx";
import VueSparkline from "../components/vue/sparkline.vue";
import VueLineChart from "../components/vue/line-chart.vue";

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

async function keydownVue(el, init) {
  await act(async () => {
    fireEvent.keyDown(el, init);
    await nextTick();
  });
}

async function pointerMoveVue(el, init) {
  await act(async () => {
    fireEvent(el, new MouseEvent("pointermove", { bubbles: true, cancelable: true, clientX: 0, ...init }));
    await nextTick();
  });
}

async function pointerLeaveVue(el) {
  await act(async () => {
    fireEvent(el, new MouseEvent("pointerleave", { bubbles: false, cancelable: true }));
    await nextTick();
  });
}

async function blurVue(el) {
  await act(async () => {
    fireEvent.blur(el);
    await nextTick();
  });
}

const countChar = (text, ch) => String(text || "").split(ch).length - 1;
const textsOf = (scope, selector) =>
  Array.from(scope.querySelectorAll(selector)).map((el) => el.textContent);
const attrsOf = (scope, selector, attr) =>
  Array.from(scope.querySelectorAll(selector)).map((el) => el.getAttribute(attr));
const xLabels = (scope, y = "230") => Array.from(scope.querySelectorAll(`text[y="${y}"]`));
const mockSvgRect = (svg) => {
  svg.getBoundingClientRect = () => ({
    left: 0,
    top: 0,
    width: 480,
    height: 240,
    right: 480,
    bottom: 240,
  });
};
const firePointerMove = (el, init) => {
  fireEvent(el, new MouseEvent("pointermove", { bubbles: true, cancelable: true, clientX: 0, ...init }));
};
const firePointerLeaveReact = (el) => {
  fireEvent(el, new MouseEvent("pointerout", { bubbles: true, cancelable: true, relatedTarget: document.body }));
};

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

describe("Sparkline (React + Vue)", () => {
  it("React Sparkline exports default === named and renders default SVG structure", () => {
    expect(ReactSparklineDefault).toBe(ReactSparkline);
    const { container } = render(<ReactSparkline data={[1, 3, 2, 4]} />);
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-sparkline");
    expect(root).not.toHaveClass("wui-sparkline--empty");
    expect(root).toHaveAttribute("role", "img");
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：4 个数据点，1 至 4");
    expect(root.querySelector(".wui-sparkline__empty")).toBeNull();

    const svg = root.querySelector("svg.wui-sparkline__svg");
    expect(svg).toBeTruthy();
    expect(svg).toHaveAttribute("viewBox", "0 0 120 32");
    expect(svg).toHaveAttribute("width", "120");
    expect(svg).toHaveAttribute("height", "32");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");

    const line = root.querySelector(".wui-sparkline__line");
    expect(line).toBeTruthy();
    expect(line).toHaveAttribute("stroke-width", "2");
    const d = line.getAttribute("d");
    expect(d.startsWith("M")).toBe(true);
    expect(d.includes("L")).toBe(true);
    expect(d.includes("C")).toBe(false);
    expect(root.querySelector(".wui-sparkline__area")).toBeNull();

    const dot = root.querySelector(".wui-sparkline__dot");
    expect(dot).toBeTruthy();
    expect(dot).toHaveAttribute("r", "2");
    expect(dot).toHaveAttribute("stroke-width", "2");
    expect(parseFloat(dot.getAttribute("cx"))).toBeCloseTo(118, 5);
  });

  it("React Sparkline renders empty state for empty and non-finite data", () => {
    const { container, rerender } = render(<ReactSparkline data={[]} className="extra" />);
    let root = container.firstElementChild;
    expect(root).toHaveClass("wui-sparkline", "wui-sparkline--empty", "extra");
    expect(root).toHaveAttribute("role", "img");
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：暂无数据");
    const empty = root.querySelector("span.wui-sparkline__empty");
    expect(empty).toBeTruthy();
    expect(empty).toHaveAttribute("aria-hidden", "true");
    expect(empty.textContent).toBe("—");
    expect(root.querySelector("svg")).toBeNull();

    rerender(<ReactSparkline data={[NaN, Infinity, -Infinity, "3", null, undefined]} />);
    root = container.firstElementChild;
    expect(root).toHaveClass("wui-sparkline--empty");
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：暂无数据");
    expect(root.querySelector("svg")).toBeNull();

    rerender(<ReactSparkline data="bad" />);
    root = container.firstElementChild;
    expect(root).toHaveClass("wui-sparkline--empty");
    expect(root.querySelector(".wui-sparkline__empty").textContent).toBe("—");
  });

  it("React Sparkline renders a single point as a centered dot without paths", () => {
    const { container } = render(
      <ReactSparkline data={[5]} width={100} height={40} strokeWidth={4} area smooth />
    );
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：1 个数据点，5 至 5");
    const svg = root.querySelector(".wui-sparkline__svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 100 40");
    expect(root.querySelector(".wui-sparkline__line")).toBeNull();
    expect(root.querySelector(".wui-sparkline__area")).toBeNull();
    const dot = root.querySelector(".wui-sparkline__dot");
    expect(dot).toBeTruthy();
    expect(dot).toHaveAttribute("cx", "50");
    expect(dot).toHaveAttribute("cy", "20");
    expect(dot).toHaveAttribute("r", "4");
    expect(dot).toHaveAttribute("stroke-width", "4");
  });

  it("React Sparkline breaks line and area paths at non-finite values", () => {
    const { container } = render(
      <ReactSparkline data={[1, 2, NaN, 4, 5]} area />
    );
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：5 个数据点，1 至 5");
    const d = root.querySelector(".wui-sparkline__line").getAttribute("d");
    expect(countChar(d, "M")).toBe(2);
    expect(countChar(d, "L")).toBe(2);
    const areaD = root.querySelector(".wui-sparkline__area").getAttribute("d");
    expect(countChar(areaD, "M")).toBe(2);
    expect(countChar(areaD, "Z")).toBe(2);
  });

  it("React Sparkline renders smooth cubic paths and optional area path", () => {
    const { container, rerender } = render(
      <ReactSparkline data={[1, 4, 2, 5]} smooth />
    );
    let root = container.firstElementChild;
    let d = root.querySelector(".wui-sparkline__line").getAttribute("d");
    expect(d.includes("C")).toBe(true);
    expect(d.includes("L")).toBe(false);
    expect(root.querySelector(".wui-sparkline__area")).toBeNull();

    rerender(<ReactSparkline data={[1, 4, 2, 5]} smooth area />);
    root = container.firstElementChild;
    const area = root.querySelector(".wui-sparkline__area");
    expect(area).toBeTruthy();
    const areaD = area.getAttribute("d");
    expect(areaD.includes("C")).toBe(true);
    expect(areaD.endsWith("Z")).toBe(true);
    expect(areaD.endsWith(" 30Z")).toBe(true);
    expect(areaD.includes(" 30L")).toBe(true);
  });

  it("React Sparkline applies color, style, className, and rest attributes to root", () => {
    const { container, rerender } = render(
      <ReactSparkline
        data={[1, 2]}
        color="red"
        className="extra"
        id="sp"
        data-testid="spark"
        style={{ opacity: 0.5 }}
      />
    );
    let root = container.firstElementChild;
    expect(root).toHaveClass("wui-sparkline", "extra");
    expect(root).toHaveAttribute("id", "sp");
    expect(root).toHaveAttribute("data-testid", "spark");
    expect(root.style.color).toBe("red");
    expect(root.style.opacity).toBe("0.5");

    rerender(<ReactSparkline data={[1, 2]} color="red" style={{ color: "blue" }} />);
    root = container.firstElementChild;
    expect(root.style.color).toBe("blue");
  });

  it("React Sparkline uses custom ariaLabel and sanitizes invalid dimensions", () => {
    const { container, rerender } = render(
      <ReactSparkline data={[1, 2]} ariaLabel="自定义趋势" width={0} height={-5} strokeWidth={NaN} />
    );
    let root = container.firstElementChild;
    expect(root).toHaveAttribute("aria-label", "自定义趋势");
    let svg = root.querySelector(".wui-sparkline__svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 120 32");
    expect(svg).toHaveAttribute("width", "120");
    expect(svg).toHaveAttribute("height", "32");
    expect(root.querySelector(".wui-sparkline__line")).toHaveAttribute("stroke-width", "2");

    rerender(<ReactSparkline data={[1, 2]} ariaLabel="" width={200} height={50} strokeWidth={3} />);
    root = container.firstElementChild;
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：2 个数据点，1 至 2");
    svg = root.querySelector(".wui-sparkline__svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 200 50");
    expect(root.querySelector(".wui-sparkline__line")).toHaveAttribute("stroke-width", "3");
  });

  it("React Sparkline rounds default aria-label values via formatDefault", () => {
    const { container } = render(<ReactSparkline data={[0.126, 2.345]} />);
    const root = container.firstElementChild;
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：2 个数据点，0.13 至 2.35");
  });

  it("Vue Sparkline renders default SVG structure and merges className, style, and attrs", async () => {
    const { host } = await mountVue(() =>
      h(VueSparkline, {
        data: [1, 3, 2, 4],
        width: 120,
        height: 32,
        strokeWidth: 2,
        color: "tomato",
        className: "extra",
        class: "from-attrs",
        style: { opacity: 0.4 },
        id: "vsp",
        "data-testid": "vspark",
      })
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-sparkline", "extra", "from-attrs");
    expect(root).not.toHaveClass("wui-sparkline--empty");
    expect(root).toHaveAttribute("role", "img");
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：4 个数据点，1 至 4");
    expect(root).toHaveAttribute("id", "vsp");
    expect(root).toHaveAttribute("data-testid", "vspark");
    expect(root.style.color).toBe("tomato");
    expect(root.style.opacity).toBe("0.4");
    expect(root.querySelector(".wui-sparkline__empty")).toBeNull();

    const svg = root.querySelector("svg.wui-sparkline__svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 120 32");
    expect(svg).toHaveAttribute("width", "120");
    expect(svg).toHaveAttribute("height", "32");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    const line = root.querySelector(".wui-sparkline__line");
    expect(line).toHaveAttribute("stroke-width", "2");
    const d = line.getAttribute("d");
    expect(d.startsWith("M")).toBe(true);
    expect(d.includes("L")).toBe(true);
    expect(root.querySelector(".wui-sparkline__area")).toBeNull();
    const dot = root.querySelector(".wui-sparkline__dot");
    expect(dot).toHaveAttribute("r", "2");
    expect(parseFloat(dot.getAttribute("cx"))).toBeCloseTo(118, 5);
  });

  it("Vue Sparkline renders empty state for empty and non-finite data", async () => {
    const empty = await mountVue(() => h(VueSparkline, { data: [] }));
    let root = empty.host.firstElementChild;
    expect(root).toHaveClass("wui-sparkline", "wui-sparkline--empty");
    expect(root).toHaveAttribute("role", "img");
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：暂无数据");
    const span = root.querySelector("span.wui-sparkline__empty");
    expect(span).toBeTruthy();
    expect(span).toHaveAttribute("aria-hidden", "true");
    expect(span.textContent).toBe("—");
    expect(root.querySelector("svg")).toBeNull();

    const nonFinite = await mountVue(() =>
      h(VueSparkline, { data: [NaN, Infinity, -Infinity, "3", null, undefined], className: "extra" })
    );
    root = nonFinite.host.firstElementChild;
    expect(root).toHaveClass("wui-sparkline", "wui-sparkline--empty", "extra");
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：暂无数据");
    expect(root.querySelector("svg")).toBeNull();
  });

  it("Vue Sparkline renders a single point as a centered dot without paths", async () => {
    const { host } = await mountVue(() =>
      h(VueSparkline, { data: [5], width: 100, height: 40, strokeWidth: 4, area: true, smooth: true })
    );
    const root = host.firstElementChild;
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：1 个数据点，5 至 5");
    expect(root.querySelector(".wui-sparkline__svg")).toHaveAttribute("viewBox", "0 0 100 40");
    expect(root.querySelector(".wui-sparkline__line")).toBeNull();
    expect(root.querySelector(".wui-sparkline__area")).toBeNull();
    const dot = root.querySelector(".wui-sparkline__dot");
    expect(dot).toBeTruthy();
    expect(dot).toHaveAttribute("cx", "50");
    expect(dot).toHaveAttribute("cy", "20");
    expect(dot).toHaveAttribute("r", "4");
    expect(dot).toHaveAttribute("stroke-width", "4");
  });

  it("Vue Sparkline breaks paths at non-finite values and supports smooth area paths", async () => {
    const broken = await mountVue(() =>
      h(VueSparkline, { data: [1, 2, NaN, 4, 5], area: true, smooth: true })
    );
    let root = broken.host.firstElementChild;
    expect(root).toHaveAttribute("aria-label", "迷你趋势图：5 个数据点，1 至 5");
    let d = root.querySelector(".wui-sparkline__line").getAttribute("d");
    expect(countChar(d, "M")).toBe(2);
    expect(countChar(d, "C")).toBe(2);
    const areaD = root.querySelector(".wui-sparkline__area").getAttribute("d");
    expect(countChar(areaD, "M")).toBe(2);
    expect(countChar(areaD, "Z")).toBe(2);

    const sharp = await mountVue(() => h(VueSparkline, { data: [1, 4, 2, 5] }));
    root = sharp.host.firstElementChild;
    d = root.querySelector(".wui-sparkline__line").getAttribute("d");
    expect(d.includes("L")).toBe(true);
    expect(d.includes("C")).toBe(false);
    expect(root.querySelector(".wui-sparkline__area")).toBeNull();
  });

  it("Vue Sparkline applies color override, custom ariaLabel, and dimension fallbacks", async () => {
    const { host } = await mountVue(() =>
      h(VueSparkline, {
        data: [1, 2],
        color: "gold",
        ariaLabel: "自定义趋势",
        width: 0,
        height: -5,
        strokeWidth: 0,
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveAttribute("aria-label", "自定义趋势");
    expect(root.style.color).toBe("gold");
    const svg = root.querySelector(".wui-sparkline__svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 120 32");
    expect(svg).toHaveAttribute("width", "120");
    expect(svg).toHaveAttribute("height", "32");
    expect(root.querySelector(".wui-sparkline__line")).toHaveAttribute("stroke-width", "2");
  });
});

describe("LineChart (React + Vue)", () => {
  const SERIES = [
    { name: "访问", data: [10, 20, 30] },
    { data: [5, 15, 25] },
  ];
  const LABELS = ["一", "二", "三"];

  it("React LineChart exports default === named and renders plot, grid, axis, legend, and default aria-label", () => {
    expect(ReactLineChartDefault).toBe(ReactLineChart);
    const { container } = render(<ReactLineChart series={SERIES} labels={LABELS} />);
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-line-chart");
    expect(root).not.toHaveAttribute("role");
    expect(root.querySelector(".wui-line-chart__plot")).toBeTruthy();

    const svg = root.querySelector("svg.wui-line-chart__svg");
    expect(svg).toBeTruthy();
    expect(svg).toHaveAttribute("role", "img");
    expect(svg).toHaveAttribute("aria-label", "折线图：2 个系列，3 个数据点");
    expect(svg).toHaveAttribute("viewBox", "0 0 480 240");
    expect(svg).toHaveAttribute("width", "480");
    expect(svg).toHaveAttribute("height", "240");
    expect(svg).toHaveAttribute("tabindex", "0");

    expect(root.querySelectorAll("line.wui-line-chart__grid")).toHaveLength(5);
    expect(root.querySelectorAll("line.wui-line-chart__axis")).toHaveLength(1);
    expect(textsOf(root, ".wui-line-chart__axis-label")).toEqual([
      "2.5",
      "10",
      "17.5",
      "25",
      "32.5",
      "一",
      "二",
      "三",
    ]);

    const lines = Array.from(root.querySelectorAll("path.wui-line-chart__line"));
    expect(lines).toHaveLength(2);
    expect(lines[0]).toHaveAttribute("stroke", "var(--winery-accent)");
    expect(lines[1]).toHaveAttribute("stroke", "var(--winery-success)");
    const d = lines[0].getAttribute("d");
    expect(d.startsWith("M")).toBe(true);
    expect(d.includes("L")).toBe(true);

    const xl = xLabels(root);
    expect(xl).toHaveLength(3);
    expect(xl.map((el) => el.textContent)).toEqual(["一", "二", "三"]);
    expect(xl.map((el) => el.getAttribute("text-anchor"))).toEqual(["start", "middle", "end"]);

    const legend = root.querySelector("ul.wui-line-chart__legend");
    expect(legend).toBeTruthy();
    expect(legend).toHaveAttribute("aria-label", "图例");
    const legendItems = Array.from(legend.querySelectorAll(".wui-line-chart__legend-item"));
    expect(legendItems).toHaveLength(2);
    expect(legendItems.map((li) => li.textContent.trim())).toEqual(["访问", "系列 2"]);
    expect(legendItems[0].querySelector(".wui-line-chart__swatch")).toHaveAttribute("aria-hidden", "true");
  });

  it("React LineChart renders empty status for empty series, empty points, and non-finite data", () => {
    const { container, rerender } = render(
      <ReactLineChart series={[]} className="extra" style={{ opacity: 0.5 }} id="empty-lc" />
    );
    let root = container.firstElementChild;
    expect(root).toHaveClass("wui-line-chart", "extra");
    expect(root.style.opacity).toBe("0.5");
    expect(root).toHaveAttribute("id", "empty-lc");
    let empty = root.querySelector(".wui-line-chart__empty");
    expect(empty).toBeTruthy();
    expect(empty).toHaveAttribute("role", "status");
    expect(empty.textContent).toBe("暂无数据");
    expect(root.querySelector("svg")).toBeNull();
    expect(root.querySelector(".wui-line-chart__legend")).toBeNull();

    rerender(
      <ReactLineChart
        series={[{ name: "x", data: [NaN, Infinity] }]}
        labels={["a", "b"]}
        emptyText="没有记录"
      />
    );
    root = container.firstElementChild;
    empty = root.querySelector(".wui-line-chart__empty");
    expect(empty).toHaveAttribute("role", "status");
    expect(empty.textContent).toBe("没有记录");

    rerender(<ReactLineChart series={[{ name: "x", data: [] }]} />);
    root = container.firstElementChild;
    expect(root.querySelector(".wui-line-chart__empty").textContent).toBe("暂无数据");
  });

  it("React LineChart renders a single data point centered with a visible point", () => {
    const { container } = render(
      <ReactLineChart series={[{ name: "A", data: [7] }]} labels={["单点"]} />
    );
    const root = container.firstElementChild;
    expect(root).not.toHaveAttribute("aria-label");
    expect(root.querySelector("svg")).toHaveAttribute("aria-label", "折线图：1 个系列，1 个数据点");
    expect(root.querySelector(".wui-line-chart__line")).toBeNull();
    expect(root.querySelector(".wui-line-chart__area")).toBeNull();
    const points = Array.from(root.querySelectorAll("circle.wui-line-chart__point"));
    expect(points).toHaveLength(1);
    expect(points[0]).toHaveAttribute("cx", "254");
    expect(points[0]).toHaveAttribute("r", "3");
    expect(points[0]).toHaveAttribute("fill", "var(--winery-accent)");
    const xl = xLabels(root);
    expect(xl).toHaveLength(1);
    expect(xl[0].textContent).toBe("单点");
    expect(xl[0]).toHaveAttribute("text-anchor", "middle");
    expect(xl[0]).toHaveAttribute("x", "254");
  });

  it("React LineChart breaks line paths at non-finite values and counts slots", () => {
    const { container } = render(
      <ReactLineChart
        series={[{ name: "A", data: [1, 2, NaN, 4, 5] }]}
        labels={["1", "2", "3", "4", "5"]}
      />
    );
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-label", "折线图：1 个系列，5 个数据点");
    const d = container.querySelector(".wui-line-chart__line").getAttribute("d");
    expect(countChar(d, "M")).toBe(2);
    expect(countChar(d, "L")).toBe(2);
    expect(xLabels(container)).toHaveLength(5);
  });

  it("React LineChart overlays area paths when area is true and smooth switches to cubic curves", () => {
    const { container, rerender } = render(
      <ReactLineChart series={[{ data: [1, 4, 2, 5] }]} labels={[]} area smooth />
    );
    const lineD = container.querySelector(".wui-line-chart__line").getAttribute("d");
    expect(lineD.includes("C")).toBe(true);
    expect(lineD.includes("L")).toBe(false);
    const area = container.querySelector("path.wui-line-chart__area");
    expect(area).toBeTruthy();
    expect(area).toHaveAttribute("fill", "var(--winery-accent)");
    const areaD = area.getAttribute("d");
    expect(areaD.includes("C")).toBe(true);
    expect(areaD.endsWith(" 212Z")).toBe(true);
    expect(countChar(areaD, "Z")).toBe(1);

    rerender(<ReactLineChart series={[{ data: [1, 4, 2, 5] }]} labels={[]} />);
    expect(container.querySelector(".wui-line-chart__area")).toBeNull();
    const sharpD = container.querySelector(".wui-line-chart__line").getAttribute("d");
    expect(sharpD.includes("C")).toBe(false);
    expect(sharpD.includes("L")).toBe(true);
  });

  it("React LineChart applies palette and custom colors, fallback names, and hides legend", () => {
    const series = [
      { name: "", data: [1, 2] },
      { name: null, data: [2, 3], color: "#123456" },
      { data: [3, 4] },
      { name: "D", data: [4, 5] },
      { name: "E", data: [5, 6] },
      { name: "F", data: [6, 7] },
    ];
    const { container, rerender } = render(
      <ReactLineChart series={series} labels={[]} showLegend={false} />
    );
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-label", "折线图：6 个系列，2 个数据点");
    expect(container.querySelector(".wui-line-chart__legend")).toBeNull();
    expect(attrsOf(container, "path.wui-line-chart__line", "stroke")).toEqual([
      "var(--winery-accent)",
      "#123456",
      "var(--winery-warning)",
      "var(--winery-danger)",
      "var(--winery-text-secondary)",
      "var(--winery-accent)",
    ]);

    rerender(<ReactLineChart series={series} labels={[]} showLegend />);
    const items = Array.from(container.querySelectorAll(".wui-line-chart__legend-item"));
    expect(items.map((li) => li.textContent.trim())).toEqual([
      "系列 1",
      "系列 2",
      "系列 3",
      "D",
      "E",
      "F",
    ]);
  });

  it("React LineChart hides grid and y labels when showGrid is false but keeps baseline axis", () => {
    const { container, rerender } = render(
      <ReactLineChart series={[{ data: [10, 20] }]} labels={[]} showGrid={false} />
    );
    expect(container.querySelectorAll("line.wui-line-chart__grid")).toHaveLength(0);
    expect(container.querySelectorAll(".wui-line-chart__axis-label")).toHaveLength(0);
    expect(container.querySelectorAll("line.wui-line-chart__axis")).toHaveLength(1);

    rerender(<ReactLineChart series={[{ data: [10, 20] }]} labels={[]} showGrid />);
    expect(container.querySelectorAll("line.wui-line-chart__grid")).toHaveLength(5);
    expect(textsOf(container, ".wui-line-chart__axis-label")).toEqual(["9", "12", "15", "18", "21"]);
    expect(container.querySelectorAll("line.wui-line-chart__axis")).toHaveLength(1);
  });

  it("React LineChart honors yMin, yMax, yTicks, and area includeZero domain", () => {
    const { container, rerender } = render(
      <ReactLineChart series={[{ data: [10, 20] }]} labels={[]} />
    );
    expect(textsOf(container, ".wui-line-chart__axis-label")).toEqual(["9", "12", "15", "18", "21"]);

    rerender(
      <ReactLineChart series={[{ data: [10, 20] }]} labels={[]} yMin={0} yMax={10} yTicks={2} />
    );
    expect(textsOf(container, ".wui-line-chart__axis-label")).toEqual(["0", "5", "10"]);
    expect(attrsOf(container, "line.wui-line-chart__grid", "y1")).toEqual(["212", "114", "16"]);

    rerender(
      <ReactLineChart series={[{ data: [10, 20] }]} labels={[]} yMin={5} yMax={5} yTicks={4} />
    );
    expect(textsOf(container, ".wui-line-chart__axis-label")).toEqual([
      "5",
      "5.25",
      "5.5",
      "5.75",
      "6",
    ]);

    rerender(<ReactLineChart series={[{ data: [10, 20] }]} labels={[]} area />);
    expect(textsOf(container, ".wui-line-chart__axis-label")).toEqual([
      "-2",
      "4",
      "10",
      "16",
      "22",
    ]);

    rerender(<ReactLineChart series={[{ data: [10, 20] }]} labels={[]} yTicks={0} />);
    expect(container.querySelectorAll("line.wui-line-chart__grid")).toHaveLength(5);
  });

  it("React LineChart uses formatValue for y labels and tooltip values", () => {
    const { container } = render(
      <ReactLineChart
        series={[{ name: "A", data: [10, 20] }]}
        labels={["一", "二"]}
        yMin={0}
        yMax={20}
        yTicks={2}
        formatValue={(value) => `${value.toFixed(1)}%`}
      />
    );
    expect(textsOf(container, ".wui-line-chart__axis-label").slice(0, 3)).toEqual([
      "0.0%",
      "10.0%",
      "20.0%",
    ]);
    const svg = container.querySelector("svg");
    fireEvent.keyDown(svg, { key: "ArrowLeft" });
    expect(container.querySelector(".wui-line-chart__tooltip")).toBeTruthy();
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("一");
    expect(container.querySelector(".wui-line-chart__tooltip-value").textContent).toBe("10.0%");
  });

  it("React LineChart renders X labels only when labels exist and thins dense labels", () => {
    const { container, rerender } = render(
      <ReactLineChart series={[{ data: [1, 2, 3] }]} labels={[]} />
    );
    expect(xLabels(container)).toHaveLength(0);
    expect(container.querySelectorAll(".wui-line-chart__axis-label")).toHaveLength(5);

    rerender(<ReactLineChart series={[{ data: [1, 2, 3] }]} labels={["A"]} />);
    let xl = xLabels(container);
    expect(xl).toHaveLength(3);
    expect(xl.map((el) => el.textContent)).toEqual(["A", "", ""]);
    expect(xl.map((el) => el.getAttribute("text-anchor"))).toEqual(["start", "middle", "end"]);
    expect(container.querySelectorAll(".wui-line-chart__axis-label")).toHaveLength(8);

    const denseLabels = Array.from({ length: 20 }, (_, i) => `L${i + 1}`);
    const denseData = Array.from({ length: 20 }, (_, i) => i + 1);
    rerender(<ReactLineChart series={[{ data: denseData }]} labels={denseLabels} />);
    xl = xLabels(container);
    expect(xl).toHaveLength(8);
    expect(xl.map((el) => el.textContent)).toEqual([
      "L1",
      "L4",
      "L7",
      "L10",
      "L13",
      "L16",
      "L19",
      "L20",
    ]);
    expect(xl[0]).toHaveAttribute("text-anchor", "start");
    expect(xl[xl.length - 1]).toHaveAttribute("text-anchor", "end");
  });

  it("React LineChart keyboard navigation shows, moves, clamps, and clears tooltip", () => {
    const { container } = render(
      <ReactLineChart
        series={[
          { name: "A", data: [10, 20, 30] },
          { name: "B", data: [30, 20, 10] },
        ]}
        labels={LABELS}
      />
    );
    const svg = container.querySelector("svg");
    fireEvent.keyDown(svg, { key: "ArrowLeft" });
    let tooltip = container.querySelector(".wui-line-chart__tooltip");
    expect(tooltip).toBeTruthy();
    expect(tooltip).toHaveAttribute("role", "status");
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("一");
    expect(textsOf(container, ".wui-line-chart__tooltip-name")).toEqual(["A", "B"]);
    expect(textsOf(container, ".wui-line-chart__tooltip-value")).toEqual(["10", "30"]);
    const crosshair = container.querySelector("line.wui-line-chart__crosshair");
    expect(crosshair).toBeTruthy();
    expect(crosshair).toHaveAttribute("x1", "44");
    expect(crosshair).toHaveAttribute("x2", "44");
    expect(crosshair).toHaveAttribute("y1", "16");
    expect(crosshair).toHaveAttribute("y2", "212");
    let hoverPoints = Array.from(container.querySelectorAll("circle.wui-line-chart__point"));
    expect(hoverPoints).toHaveLength(2);
    expect(hoverPoints[0]).toHaveAttribute("r", "4");

    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("二");
    expect(textsOf(container, ".wui-line-chart__tooltip-value")).toEqual(["20", "20"]);

    fireEvent.keyDown(svg, { key: "End" });
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("三");
    expect(textsOf(container, ".wui-line-chart__tooltip-value")).toEqual(["30", "10"]);
    expect(container.querySelector("line.wui-line-chart__crosshair")).toHaveAttribute("x1", "464");

    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("三");

    fireEvent.keyDown(svg, { key: "Home" });
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("一");

    fireEvent.keyDown(svg, { key: "Escape" });
    tooltip = container.querySelector(".wui-line-chart__tooltip");
    expect(tooltip).toBeNull();
    expect(container.querySelector("line.wui-line-chart__crosshair")).toBeNull();
    expect(container.querySelectorAll("circle.wui-line-chart__point")).toHaveLength(0);

    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("二");
  });

  it("React LineChart pointer movement computes tooltip index and percentage coordinates", () => {
    const { container } = render(
      <ReactLineChart series={[{ name: "A", data: [0, 5, 10] }]} labels={["零", "五", "十"]} />
    );
    const svg = container.querySelector("svg");
    mockSvgRect(svg);

    firePointerMove(svg, { clientX: 254 });
    let tooltip = container.querySelector(".wui-line-chart__tooltip");
    expect(tooltip).toBeTruthy();
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("五");
    expect(container.querySelector(".wui-line-chart__tooltip-value").textContent).toBe("5");
    expect(container.querySelector("line.wui-line-chart__crosshair")).toHaveAttribute("x1", "254");
    expect(Math.abs(parseFloat(tooltip.style.left) - (254 / 480) * 100)).toBeLessThan(0.001);
    expect(Math.abs(parseFloat(tooltip.style.top) - 47.5)).toBeLessThan(0.001);

    firePointerMove(svg, { clientX: 44 });
    tooltip = container.querySelector(".wui-line-chart__tooltip");
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("零");
    expect(container.querySelector(".wui-line-chart__tooltip-value").textContent).toBe("0");
    expect(container.querySelector("line.wui-line-chart__crosshair")).toHaveAttribute("x1", "44");
    expect(Math.abs(parseFloat(tooltip.style.left) - (44 / 480) * 100)).toBeLessThan(0.001);

    firePointerMove(svg, { clientX: 1000 });
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("十");
    expect(container.querySelector("line.wui-line-chart__crosshair")).toHaveAttribute("x1", "464");
    tooltip = container.querySelector(".wui-line-chart__tooltip");
    expect(tooltip).toHaveClass("wui-line-chart__tooltip--end");
    expect(tooltip.style.left).toBe("100%");

    firePointerMove(svg, { clientX: -100 });
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("零");

    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 });
    firePointerMove(svg, { clientX: 254 });
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("零");
  });

  it("React LineChart clears tooltip on pointer leave and blur, and disables it when showTooltip is false", () => {
    const { container, rerender } = render(
      <ReactLineChart series={[{ data: [1, 2, 3] }]} labels={["a", "b", "c"]} />
    );
    const svg = container.querySelector("svg");
    mockSvgRect(svg);
    firePointerMove(svg, { clientX: 254 });
    expect(container.querySelector(".wui-line-chart__tooltip")).toBeTruthy();
    firePointerLeaveReact(svg);
    expect(container.querySelector(".wui-line-chart__tooltip")).toBeNull();
    expect(container.querySelector("line.wui-line-chart__crosshair")).toBeNull();

    firePointerMove(svg, { clientX: 254 });
    expect(container.querySelector(".wui-line-chart__tooltip")).toBeTruthy();
    fireEvent.blur(svg);
    expect(container.querySelector(".wui-line-chart__tooltip")).toBeNull();

    rerender(
      <ReactLineChart series={[{ data: [1, 2, 3] }]} labels={["a", "b", "c"]} showTooltip={false} />
    );
    const disabledSvg = container.querySelector("svg");
    expect(disabledSvg).not.toHaveAttribute("tabindex");
    mockSvgRect(disabledSvg);
    firePointerMove(disabledSvg, { clientX: 254 });
    expect(container.querySelector(".wui-line-chart__tooltip")).toBeNull();
    fireEvent.keyDown(disabledSvg, { key: "ArrowLeft" });
    expect(container.querySelector(".wui-line-chart__tooltip")).toBeNull();
    expect(container.querySelector("line.wui-line-chart__crosshair")).toBeNull();
  });

  it("React LineChart renders points only when showPoints is true or for a single point", () => {
    const { container, rerender } = render(
      <ReactLineChart series={[{ data: [1, 2, 3] }]} labels={[]} />
    );
    expect(container.querySelectorAll("circle.wui-line-chart__point")).toHaveLength(0);

    rerender(<ReactLineChart series={[{ data: [1, 2, 3] }]} labels={[]} showPoints />);
    const points = Array.from(container.querySelectorAll("circle.wui-line-chart__point"));
    expect(points).toHaveLength(3);
    expect(points.map((el) => el.getAttribute("cx"))).toEqual(["44", "254", "464"]);
    expect(points[0]).toHaveAttribute("r", "3");
    expect(points[0]).toHaveAttribute("fill", "var(--winery-accent)");
  });

  it("React LineChart skips null tooltip rows and handles empty labels in hover title", () => {
    const { container } = render(
      <ReactLineChart
        series={[
          { name: "A", data: [1, null, 3] },
          { name: "B", data: [4, 5, 6] },
        ]}
        labels={["", "", ""]}
      />
    );
    const svg = container.querySelector("svg");
    fireEvent.keyDown(svg, { key: "End" });
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("第 3 项");
    expect(textsOf(container, ".wui-line-chart__tooltip-name")).toEqual(["A", "B"]);
    expect(textsOf(container, ".wui-line-chart__tooltip-value")).toEqual(["3", "6"]);

    fireEvent.keyDown(svg, { key: "Home" });
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("第 1 项");
    expect(textsOf(container, ".wui-line-chart__tooltip-value")).toEqual(["1", "4"]);

    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(container.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("第 2 项");
    expect(container.querySelectorAll(".wui-line-chart__tooltip-list li")).toHaveLength(1);
    expect(container.querySelector(".wui-line-chart__tooltip-name").textContent).toBe("B");
    expect(container.querySelector(".wui-line-chart__tooltip-value").textContent).toBe("5");
    expect(xLabels(container).map((el) => el.textContent)).toEqual(["1", "2", "3"]);
  });

  it("React LineChart forwards className, style, rest attributes, and custom ariaLabel", () => {
    const { container } = render(
      <ReactLineChart
        series={[{ name: "A", data: [1, 2] }]}
        className="extra"
        style={{ opacity: 0.9 }}
        id="line-root"
        data-testid="line"
        ariaLabel="自定义折线"
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-line-chart", "extra");
    expect(root.style.opacity).toBe("0.9");
    expect(root).toHaveAttribute("id", "line-root");
    expect(root).toHaveAttribute("data-testid", "line");
    expect(root).not.toHaveAttribute("aria-label");
    expect(root.querySelector("svg")).toHaveAttribute("aria-label", "自定义折线");
  });

  it("Vue LineChart renders plot, grid, axis, legend, default aria-label, and merges attrs", async () => {
    const { host } = await mountVue(() =>
      h(VueLineChart, {
        series: SERIES,
        labels: LABELS,
        className: "extra",
        class: "from-attrs",
        style: { opacity: 0.8 },
        id: "vlc",
        "data-testid": "vlc",
      })
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-line-chart", "extra", "from-attrs");
    expect(root.style.opacity).toBe("0.8");
    expect(root).toHaveAttribute("id", "vlc");
    expect(root).toHaveAttribute("data-testid", "vlc");
    expect(root).not.toHaveAttribute("role");
    expect(root.querySelector(".wui-line-chart__plot")).toBeTruthy();

    const svg = root.querySelector("svg.wui-line-chart__svg");
    expect(svg).toHaveAttribute("role", "img");
    expect(svg).toHaveAttribute("aria-label", "折线图：2 个系列，3 个数据点");
    expect(svg).toHaveAttribute("viewBox", "0 0 480 240");
    expect(svg).toHaveAttribute("width", "480");
    expect(svg).toHaveAttribute("height", "240");
    expect(svg).toHaveAttribute("tabindex", "0");
    expect(root.querySelectorAll("line.wui-line-chart__grid")).toHaveLength(5);
    expect(root.querySelectorAll("line.wui-line-chart__axis")).toHaveLength(1);
    expect(attrsOf(root, "path.wui-line-chart__line", "stroke")).toEqual([
      "var(--winery-accent)",
      "var(--winery-success)",
    ]);
    const xl = xLabels(root);
    expect(xl).toHaveLength(3);
    expect(xl.map((el) => el.textContent)).toEqual(["一", "二", "三"]);
    expect(xl.map((el) => el.getAttribute("text-anchor"))).toEqual(["start", "middle", "end"]);
    const legend = root.querySelector("ul.wui-line-chart__legend");
    expect(legend).toHaveAttribute("aria-label", "图例");
    const items = Array.from(legend.querySelectorAll(".wui-line-chart__legend-item"));
    expect(items.map((li) => li.textContent.trim())).toEqual(["访问", "系列 2"]);
  });

  it("Vue LineChart renders empty status for empty series and all non-finite data", async () => {
    const empty = await mountVue(() =>
      h(VueLineChart, { series: [], className: "extra", style: { opacity: 0.5 }, id: "ve" })
    );
    let root = empty.host.firstElementChild;
    expect(root).toHaveClass("wui-line-chart", "extra");
    expect(root.style.opacity).toBe("0.5");
    expect(root).toHaveAttribute("id", "ve");
    const status = root.querySelector(".wui-line-chart__empty");
    expect(status).toBeTruthy();
    expect(status).toHaveAttribute("role", "status");
    expect(status.textContent).toBe("暂无数据");
    expect(root.querySelector("svg")).toBeNull();
    expect(root.querySelector(".wui-line-chart__legend")).toBeNull();

    const nonFinite = await mountVue(() =>
      h(VueLineChart, {
        series: [{ name: "x", data: [NaN, Infinity] }],
        labels: ["a", "b"],
        emptyText: "没有记录",
      })
    );
    root = nonFinite.host.firstElementChild;
    const status2 = root.querySelector(".wui-line-chart__empty");
    expect(status2).toHaveAttribute("role", "status");
    expect(status2.textContent).toBe("没有记录");
  });

  it("Vue LineChart renders a single centered point and showPoints circles", async () => {
    const single = await mountVue(() =>
      h(VueLineChart, { series: [{ name: "A", data: [7] }], labels: ["单点"] })
    );
    let root = single.host.firstElementChild;
    expect(root.querySelector("svg")).toHaveAttribute("aria-label", "折线图：1 个系列，1 个数据点");
    expect(root.querySelector(".wui-line-chart__line")).toBeNull();
    let points = Array.from(root.querySelectorAll("circle.wui-line-chart__point"));
    expect(points).toHaveLength(1);
    expect(points[0]).toHaveAttribute("cx", "254");
    expect(points[0]).toHaveAttribute("r", "3");
    expect(points[0]).toHaveAttribute("fill", "var(--winery-accent)");
    const xl = xLabels(root);
    expect(xl).toHaveLength(1);
    expect(xl[0].textContent).toBe("单点");
    expect(xl[0]).toHaveAttribute("text-anchor", "middle");

    const many = await mountVue(() =>
      h(VueLineChart, { series: [{ data: [1, 2, 3] }], labels: [], showPoints: true })
    );
    root = many.host.firstElementChild;
    points = Array.from(root.querySelectorAll("circle.wui-line-chart__point"));
    expect(points).toHaveLength(3);
    expect(points.map((el) => el.getAttribute("cx"))).toEqual(["44", "254", "464"]);
  });

  it("Vue LineChart breaks paths at non-finite values and switches area and smooth paths", async () => {
    const smoothArea = await mountVue(() =>
      h(VueLineChart, {
        series: [{ data: [1, 2, NaN, 4, 5] }],
        labels: ["1", "2", "3", "4", "5"],
        area: true,
        smooth: true,
      })
    );
    let root = smoothArea.host.firstElementChild;
    expect(root.querySelector("svg")).toHaveAttribute("aria-label", "折线图：1 个系列，5 个数据点");
    let d = root.querySelector(".wui-line-chart__line").getAttribute("d");
    expect(countChar(d, "M")).toBe(2);
    expect(countChar(d, "C")).toBe(2);
    expect(d.includes("L")).toBe(false);
    const area = root.querySelector("path.wui-line-chart__area");
    expect(area).toHaveAttribute("fill", "var(--winery-accent)");
    const areaD = area.getAttribute("d");
    expect(countChar(areaD, "Z")).toBe(2);
    expect(areaD.endsWith(" 212Z")).toBe(true);

    const sharp = await mountVue(() =>
      h(VueLineChart, { series: [{ data: [1, 4, 2, 5] }], labels: [] })
    );
    root = sharp.host.firstElementChild;
    d = root.querySelector(".wui-line-chart__line").getAttribute("d");
    expect(d.includes("L")).toBe(true);
    expect(d.includes("C")).toBe(false);
    expect(root.querySelector(".wui-line-chart__area")).toBeNull();
  });

  it("Vue LineChart applies colors, hidden legend and grid, and custom formatValue", async () => {
    const colored = await mountVue(() =>
      h(VueLineChart, {
        series: [
          { name: "", data: [1, 2] },
          { name: null, data: [2, 3], color: "#123456" },
          { data: [3, 4] },
          { name: "D", data: [4, 5] },
          { name: "E", data: [5, 6] },
          { name: "F", data: [6, 7] },
        ],
        labels: [],
        showLegend: false,
        showGrid: false,
      })
    );
    let root = colored.host.firstElementChild;
    expect(root.querySelector("svg")).toHaveAttribute("aria-label", "折线图：6 个系列，2 个数据点");
    expect(root.querySelector(".wui-line-chart__legend")).toBeNull();
    expect(root.querySelectorAll("line.wui-line-chart__grid")).toHaveLength(0);
    expect(root.querySelectorAll(".wui-line-chart__axis-label")).toHaveLength(0);
    expect(root.querySelectorAll("line.wui-line-chart__axis")).toHaveLength(1);
    expect(attrsOf(root, "path.wui-line-chart__line", "stroke")).toEqual([
      "var(--winery-accent)",
      "#123456",
      "var(--winery-warning)",
      "var(--winery-danger)",
      "var(--winery-text-secondary)",
      "var(--winery-accent)",
    ]);

    const formatted = await mountVue(() =>
      h(VueLineChart, {
        series: [{ data: [10, 20] }],
        labels: [],
        yMin: 0,
        yMax: 20,
        yTicks: 2,
        formatValue: (value) => `${value.toFixed(1)}%`,
      })
    );
    root = formatted.host.firstElementChild;
    expect(root.querySelectorAll("line.wui-line-chart__grid")).toHaveLength(3);
    expect(textsOf(root, ".wui-line-chart__axis-label")).toEqual(["0.0%", "10.0%", "20.0%"]);
  });

  it("Vue LineChart honors yMin, yMax, yTicks, and area includeZero domain", async () => {
    const auto = await mountVue(() =>
      h(VueLineChart, { series: [{ data: [10, 20] }], labels: [] })
    );
    let root = auto.host.firstElementChild;
    expect(textsOf(root, ".wui-line-chart__axis-label")).toEqual(["9", "12", "15", "18", "21"]);

    const fixed = await mountVue(() =>
      h(VueLineChart, {
        series: [{ data: [10, 20] }],
        labels: [],
        yMin: 0,
        yMax: 10,
        yTicks: 2,
      })
    );
    root = fixed.host.firstElementChild;
    expect(textsOf(root, ".wui-line-chart__axis-label")).toEqual(["0", "5", "10"]);
    expect(attrsOf(root, "line.wui-line-chart__grid", "y1")).toEqual(["212", "114", "16"]);

    const degenerate = await mountVue(() =>
      h(VueLineChart, { series: [{ data: [10, 20] }], labels: [], yMin: 5, yMax: 5, yTicks: 4 })
    );
    root = degenerate.host.firstElementChild;
    expect(textsOf(root, ".wui-line-chart__axis-label")).toEqual([
      "5",
      "5.25",
      "5.5",
      "5.75",
      "6",
    ]);

    const area = await mountVue(() =>
      h(VueLineChart, { series: [{ data: [10, 20] }], labels: [], area: true })
    );
    root = area.host.firstElementChild;
    expect(textsOf(root, ".wui-line-chart__axis-label")).toEqual([
      "-2",
      "4",
      "10",
      "16",
      "22",
    ]);

    const ticksFallback = await mountVue(() =>
      h(VueLineChart, { series: [{ data: [10, 20] }], labels: [], yTicks: 0 })
    );
    root = ticksFallback.host.firstElementChild;
    expect(root.querySelectorAll("line.wui-line-chart__grid")).toHaveLength(5);
  });

  it("Vue LineChart keyboard navigation shows, moves, clamps, and clears tooltip", async () => {
    const { host } = await mountVue(() =>
      h(VueLineChart, {
        series: [
          { name: "A", data: [10, 20, 30] },
          { name: "B", data: [30, 20, 10] },
        ],
        labels: LABELS,
      })
    );
    const svg = host.querySelector("svg");
    await keydownVue(svg, { key: "ArrowLeft" });
    let tooltip = host.querySelector(".wui-line-chart__tooltip");
    expect(tooltip).toBeTruthy();
    expect(tooltip).toHaveAttribute("role", "status");
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("一");
    expect(textsOf(host, ".wui-line-chart__tooltip-name")).toEqual(["A", "B"]);
    expect(textsOf(host, ".wui-line-chart__tooltip-value")).toEqual(["10", "30"]);
    const crosshair = host.querySelector("line.wui-line-chart__crosshair");
    expect(crosshair).toHaveAttribute("x1", "44");
    expect(crosshair).toHaveAttribute("x2", "44");
    expect(crosshair).toHaveAttribute("y1", "16");
    expect(crosshair).toHaveAttribute("y2", "212");
    let hoverPoints = Array.from(host.querySelectorAll("circle.wui-line-chart__point"));
    expect(hoverPoints).toHaveLength(2);
    expect(hoverPoints[0]).toHaveAttribute("r", "4");

    await keydownVue(svg, { key: "ArrowRight" });
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("二");
    expect(textsOf(host, ".wui-line-chart__tooltip-value")).toEqual(["20", "20"]);

    await keydownVue(svg, { key: "End" });
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("三");
    expect(textsOf(host, ".wui-line-chart__tooltip-value")).toEqual(["30", "10"]);
    expect(host.querySelector("line.wui-line-chart__crosshair")).toHaveAttribute("x1", "464");

    await keydownVue(svg, { key: "ArrowRight" });
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("三");

    await keydownVue(svg, { key: "Home" });
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("一");

    await keydownVue(svg, { key: "Escape" });
    tooltip = host.querySelector(".wui-line-chart__tooltip");
    expect(tooltip).toBeNull();
    expect(host.querySelector("line.wui-line-chart__crosshair")).toBeNull();
    expect(host.querySelectorAll("circle.wui-line-chart__point")).toHaveLength(0);

    await keydownVue(svg, { key: "ArrowRight" });
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("二");
  });

  it("Vue LineChart pointer movement shows tooltip with percentage coordinates and hides on leave and blur", async () => {
    const { host } = await mountVue(() =>
      h(VueLineChart, {
        series: [{ name: "A", data: [0, 5, 10] }],
        labels: ["零", "五", "十"],
      })
    );
    const svg = host.querySelector("svg");
    mockSvgRect(svg);

    await pointerMoveVue(svg, { clientX: 254 });
    let tooltip = host.querySelector(".wui-line-chart__tooltip");
    expect(tooltip).toBeTruthy();
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("五");
    expect(host.querySelector(".wui-line-chart__tooltip-value").textContent).toBe("5");
    expect(host.querySelector("line.wui-line-chart__crosshair")).toHaveAttribute("x1", "254");
    expect(Math.abs(parseFloat(tooltip.style.left) - (254 / 480) * 100)).toBeLessThan(0.001);
    expect(Math.abs(parseFloat(tooltip.style.top) - 47.5)).toBeLessThan(0.001);

    await pointerMoveVue(svg, { clientX: 44 });
    tooltip = host.querySelector(".wui-line-chart__tooltip");
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("零");
    expect(host.querySelector(".wui-line-chart__tooltip-value").textContent).toBe("0");
    expect(host.querySelector("line.wui-line-chart__crosshair")).toHaveAttribute("x1", "44");
    expect(Math.abs(parseFloat(tooltip.style.left) - (44 / 480) * 100)).toBeLessThan(0.001);

    await pointerMoveVue(svg, { clientX: 1000 });
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("十");
    expect(host.querySelector("line.wui-line-chart__crosshair")).toHaveAttribute("x1", "464");
    tooltip = host.querySelector(".wui-line-chart__tooltip");
    expect(tooltip).toHaveClass("wui-line-chart__tooltip--end");
    expect(tooltip.style.left).toBe("100%");

    await pointerMoveVue(svg, { clientX: -100 });
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("零");

    await pointerLeaveVue(svg);
    expect(host.querySelector(".wui-line-chart__tooltip")).toBeNull();
    expect(host.querySelector("line.wui-line-chart__crosshair")).toBeNull();

    await keydownVue(svg, { key: "ArrowLeft" });
    expect(host.querySelector(".wui-line-chart__tooltip")).toBeTruthy();
    await blurVue(svg);
    expect(host.querySelector(".wui-line-chart__tooltip")).toBeNull();
  });

  it("Vue LineChart disables tabstop and tooltip interactions when showTooltip is false", async () => {
    const { host } = await mountVue(() =>
      h(VueLineChart, {
        series: [{ data: [1, 2, 3] }],
        labels: ["a", "b", "c"],
        showTooltip: false,
      })
    );
    const svg = host.querySelector("svg");
    expect(svg.getAttribute("tabindex")).toBeNull();
    mockSvgRect(svg);
    await pointerMoveVue(svg, { clientX: 254 });
    expect(host.querySelector(".wui-line-chart__tooltip")).toBeNull();
    expect(host.querySelector("line.wui-line-chart__crosshair")).toBeNull();
    await keydownVue(svg, { key: "ArrowLeft" });
    expect(host.querySelector(".wui-line-chart__tooltip")).toBeNull();
    expect(host.querySelector("line.wui-line-chart__crosshair")).toBeNull();
  });

  it("Vue LineChart skips null tooltip rows, falls back titles, and thins dense X labels", async () => {
    const { host } = await mountVue(() =>
      h(VueLineChart, {
        series: [
          { name: "A", data: [1, null, 3] },
          { name: "B", data: [4, 5, 6] },
        ],
        labels: ["", "", ""],
      })
    );
    const svg = host.querySelector("svg");
    await keydownVue(svg, { key: "End" });
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("第 3 项");
    expect(textsOf(host, ".wui-line-chart__tooltip-name")).toEqual(["A", "B"]);
    expect(textsOf(host, ".wui-line-chart__tooltip-value")).toEqual(["3", "6"]);

    await keydownVue(svg, { key: "Home" });
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("第 1 项");
    expect(textsOf(host, ".wui-line-chart__tooltip-value")).toEqual(["1", "4"]);

    await keydownVue(svg, { key: "ArrowRight" });
    expect(host.querySelector(".wui-line-chart__tooltip-title").textContent).toBe("第 2 项");
    expect(host.querySelectorAll(".wui-line-chart__tooltip-list li")).toHaveLength(1);
    expect(host.querySelector(".wui-line-chart__tooltip-name").textContent).toBe("B");
    expect(host.querySelector(".wui-line-chart__tooltip-value").textContent).toBe("5");
    expect(xLabels(host).map((el) => el.textContent)).toEqual(["1", "2", "3"]);

    const denseLabels = Array.from({ length: 20 }, (_, i) => `L${i + 1}`);
    const denseData = Array.from({ length: 20 }, (_, i) => i + 1);
    const dense = await mountVue(() =>
      h(VueLineChart, { series: [{ data: denseData }], labels: denseLabels })
    );
    const xl = xLabels(dense.host);
    expect(xl).toHaveLength(8);
    expect(xl.map((el) => el.textContent)).toEqual([
      "L1",
      "L4",
      "L7",
      "L10",
      "L13",
      "L16",
      "L19",
      "L20",
    ]);
    expect(xl[0]).toHaveAttribute("text-anchor", "start");
    expect(xl[xl.length - 1]).toHaveAttribute("text-anchor", "end");
  });

  it("Vue LineChart renders X labels only when labels exist and falls back numeric labels", async () => {
    const noLabels = await mountVue(() =>
      h(VueLineChart, { series: [{ data: [1, 2, 3] }], labels: [] })
    );
    let root = noLabels.host.firstElementChild;
    expect(xLabels(root)).toHaveLength(0);
    expect(root.querySelectorAll(".wui-line-chart__axis-label")).toHaveLength(5);

    const shortLabels = await mountVue(() =>
      h(VueLineChart, { series: [{ data: [1, 2, 3] }], labels: ["A"] })
    );
    root = shortLabels.host.firstElementChild;
    const xl = xLabels(root);
    expect(xl).toHaveLength(3);
    expect(xl.map((el) => el.textContent)).toEqual(["A", "2", "3"]);
    expect(xl.map((el) => el.getAttribute("text-anchor"))).toEqual(["start", "middle", "end"]);
    expect(root.querySelectorAll(".wui-line-chart__axis-label")).toHaveLength(8);
  });
});
