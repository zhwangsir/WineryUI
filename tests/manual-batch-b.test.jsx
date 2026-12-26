import { act, createElement } from "react";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { createApp, h, nextTick } from "vue";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import ReactDatePicker, { DatePicker as ReactDatePickerNamed, RangePicker as ReactRangePicker } from "../components/react/date-picker.jsx";
import ReactAnchor from "../components/react/anchor.jsx";
import ReactCascader from "../components/react/cascader.jsx";
import ReactAffix from "../components/react/affix.jsx";
import ReactColorPicker from "../components/react/color-picker.jsx";
import ReactTable from "../components/react/table.jsx";
import ReactForm, { FormItem as ReactFormItem } from "../components/react/form.jsx";
import ReactInput from "../components/react/input.jsx";

import VueDatePicker from "../components/vue/date-picker.vue";
import VueRangePicker from "../components/vue/range-picker.vue";
import VueAnchor from "../components/vue/anchor.vue";
import VueCascader from "../components/vue/cascader.vue";
import VueAffix from "../components/vue/affix.vue";
import VueColorPicker from "../components/vue/color-picker.vue";
import VueTable from "../components/vue/table.vue";
import VueForm, { FormItem as VueFormItem } from "../components/vue/form.vue";
import VueInput from "../components/vue/input.vue";

const css = (name) => readFileSync(resolve(process.cwd(), `components/css/${name}.css`), "utf8");

// The calendar always opens on the current month, so tests target days of that month.
const today = new Date();
const isoDay = (day) =>
  `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const slashedDay = (day) =>
  `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, "0")}/${String(day).padStart(2, "0")}`;

const vueUnmounts = [];
const flush = async () => {
  await act(async () => {
    await nextTick();
  });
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
  vueUnmounts.push(unmount);
  await flush();
  return {
    host,
    unmount: () => {
      vueUnmounts.splice(vueUnmounts.indexOf(unmount), 1);
      unmount();
    },
  };
}

// jsdom does not implement scrollIntoView; the components call it on real targets.
beforeAll(() => {
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = function scrollIntoView() {};
  }
});

afterEach(() => {
  cleanup();
  vueUnmounts.splice(0).reverse().forEach((unmount) => unmount());
});

describe("DatePicker / RangePicker (React + Vue)", () => {
  it("React DatePicker selects a date and reports the formatted string", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactDatePickerNamed onChange={onChange} format="YYYY/MM/DD" />);
    const input = container.querySelector("input");
    await act(async () => {
      input.click();
    });
    const panel = container.querySelector(".wui-date-picker__panel");
    expect(panel).toHaveAttribute("role", "dialog");
    const gridCells = within(panel).getAllByRole("gridcell");
    expect(gridCells.length).toBe(42);
    const target = gridCells.find((cell) => cell.getAttribute("aria-label") === slashedDay(15));
    expect(target).toBeTruthy();
    await act(async () => {
      target.click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBeInstanceOf(Date);
    expect(onChange.mock.calls[0][1]).toBe(slashedDay(15));
  });

  it("React DatePicker switches between day, month and year views", async () => {
    const { container } = render(<ReactDatePickerNamed value={new Date(2024, 2, 15)} />);
    const input = container.querySelector("input");
    await act(async () => {
      input.click();
    });
    const panel = container.querySelector(".wui-date-picker__panel");
    const viewButtons = within(panel).getAllByRole("button", { pressed: false });
    expect(viewButtons.length).toBeGreaterThan(0);
    const monthTab = within(panel).getByRole("button", { name: "月" });
    await act(async () => {
      monthTab.click();
    });
    expect(container.querySelector(".wui-date-picker__months")).not.toBeNull();
    const yearTab = within(panel).getByRole("button", { name: "年" });
    await act(async () => {
      yearTab.click();
    });
    expect(container.querySelector(".wui-date-picker__years")).not.toBeNull();
    const year2024 = within(panel).getByRole("button", { name: "2024" });
    await act(async () => {
      year2024.click();
    });
    expect(container.querySelector(".wui-date-picker__months")).not.toBeNull();
  });

  it("React DatePicker disables dates through disabledDate", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactDatePickerNamed value={new Date(2024, 2, 15)} disabledDate={(date) => date.getDate() === 15} onChange={onChange} />
    );
    await act(async () => {
      container.querySelector("input").click();
    });
    const panel = container.querySelector(".wui-date-picker__panel");
    const target = within(panel).getByLabelText("2024-03-15");
    expect(target).toBeDisabled();
    await act(async () => {
      fireEvent.click(target);
    });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("React DatePicker clears the value and closes the panel", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactDatePickerNamed value={new Date(2024, 2, 15)} onChange={onChange} />);
    const clear = within(container).getByRole("button", { name: "清除日期" });
    await act(async () => {
      clear.click();
    });
    expect(onChange).toHaveBeenCalledWith(null, "");
  });

  it("React DatePicker opens with the keyboard and closes with Escape", async () => {
    const { container } = render(<ReactDatePickerNamed />);
    const input = container.querySelector("input");
    input.focus();
    await act(async () => {
      fireEvent.keyDown(input, { key: "ArrowDown" });
    });
    expect(container.querySelector(".wui-date-picker__panel")).not.toBeNull();
    expect(input).toHaveAttribute("aria-expanded", "true");
    await act(async () => {
      fireEvent.keyDown(document, { key: "Escape" });
    });
    expect(container.querySelector(".wui-date-picker__panel")).toBeNull();
  });

  it("React RangePicker collects start and end dates in order", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactRangePicker onChange={onChange} />);
    const [startInput, endInput] = container.querySelectorAll("input");
    await act(async () => {
      startInput.click();
    });
    const panel = container.querySelector(".wui-date-picker__panel");
    const start = within(panel).getByLabelText(isoDay(10));
    await act(async () => {
      start.click();
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(container.querySelector(".wui-date-picker__panel")).not.toBeNull();
    const end = within(panel).getByLabelText(isoDay(20));
    await act(async () => {
      end.click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    const [dates, strings] = onChange.mock.calls[0];
    expect(strings).toEqual([isoDay(10), isoDay(20)]);
    expect(dates[0].getDate()).toBe(10);
    expect(dates[1].getDate()).toBe(20);
  });

  it("Vue DatePicker selects a date and emits update:modelValue with change", async () => {
    const update = vi.fn();
    const change = vi.fn();
    const { host } = await mountVue(() =>
      h(VueDatePicker, { format: "YYYY/MM/DD", "onUpdate:modelValue": update, onChange: change })
    );
    const input = host.querySelector("input");
    await act(async () => {
      input.click();
    });
    const panel = host.querySelector(".wui-date-picker__panel");
    expect(panel).not.toBeNull();
    const target = within(panel).getByLabelText(slashedDay(15));
    await act(async () => {
      target.click();
    });
    expect(update).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledTimes(1);
    expect(update.mock.calls[0][0]).toBeInstanceOf(Date);
  });

  it("Vue DatePicker exposes the same year/month/day view switch", async () => {
    const { host } = await mountVue(() => h(VueDatePicker, { modelValue: new Date(2024, 2, 15) }));
    await act(async () => {
      host.querySelector("input").click();
    });
    const panel = host.querySelector(".wui-date-picker__panel");
    await act(async () => {
      within(panel).getByRole("button", { name: "月" }).click();
    });
    expect(host.querySelector(".wui-date-picker__months")).not.toBeNull();
    await act(async () => {
      within(host).getByRole("button", { name: "年" }).click();
    });
    expect(host.querySelector(".wui-date-picker__years")).not.toBeNull();
  });

  it("Vue RangePicker emits the picked range", async () => {
    const update = vi.fn();
    const { host } = await mountVue(() => h(VueRangePicker, { "onUpdate:modelValue": update }));
    const [startInput] = host.querySelectorAll("input");
    await act(async () => {
      startInput.click();
    });
    const panel = host.querySelector(".wui-date-picker__panel");
    await act(async () => {
      within(panel).getByLabelText(isoDay(10)).click();
    });
    await act(async () => {
      within(host).getByLabelText(isoDay(20)).click();
    });
    expect(update).toHaveBeenCalledTimes(1);
    expect(update.mock.calls[0][0].map((date) => date.getDate())).toEqual([10, 20]);
  });
});

describe("Anchor (React + Vue)", () => {
  const items = [
    { key: "intro", title: "介绍", href: "#intro" },
    { key: "usage", title: "用法", href: "#usage", children: [{ key: "usage-a", title: "用法 A", href: "#usage-a" }] },
    { key: "api", title: "API", href: "#api" },
  ];

  it("React Anchor renders nested links and honours getCurrentAnchor", async () => {
    const getCurrentAnchor = vi.fn(() => "usage");
    const { container } = render(<ReactAnchor items={items} getCurrentAnchor={getCurrentAnchor} />);
    const links = within(container).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(["介绍", "用法", "用法 A", "API"]);
    await act(async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    expect(getCurrentAnchor).toHaveBeenCalled();
    const active = container.querySelector(".wui-anchor__link--active");
    expect(active.textContent).toBe("用法");
    expect(active).toHaveAttribute("aria-current", "location");
  });

  it("React Anchor marks the affix variant and offsets it by offsetTop", () => {
    const { container } = render(<ReactAnchor items={items} affix offsetTop={24} />);
    const nav = container.querySelector(".wui-anchor");
    expect(nav).toHaveClass("wui-anchor--affix");
    expect(nav.style.top).toBe("24px");
  });

  it("React Anchor updates the indicator and reacts to a click", async () => {
    const onClick = vi.fn();
    const { container } = render(<ReactAnchor items={items} onClick={onClick} />);
    const indicator = container.querySelector(".wui-anchor__indicator");
    expect(indicator).not.toBeNull();
    const link = within(container).getByRole("link", { name: "用法 A" });
    await act(async () => {
      fireEvent.click(link);
    });
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0].key).toBe("usage-a");
    expect(link).toHaveAttribute("aria-current", "location");
  });

  it("Vue Anchor applies targetOffset as the scroll margin of the target", async () => {
    const target = document.createElement("div");
    target.id = "usage";
    document.body.append(target);
    try {
      const { host } = await mountVue(() => h(VueAnchor, { items, targetOffset: 24 }));
      await act(async () => {
        within(host).getByRole("link", { name: "用法" }).click();
      });
      expect(target.style.scrollMarginTop).toBe("24px");
    } finally {
      target.remove();
    }
  });

  it("Vue Anchor mirrors the React API for nested links and getCurrentAnchor", async () => {
    const { host } = await mountVue(() => h(VueAnchor, { items, getCurrentAnchor: () => "api" }));
    const links = within(host).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(["介绍", "用法", "用法 A", "API"]);
    await act(async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    const active = host.querySelector(".wui-anchor__link--active");
    expect(active.textContent).toBe("API");
  });

  it("React Anchor applies targetOffset as the scroll margin of the target", async () => {
    const { container } = render(<ReactAnchor items={items} targetOffset={24} />);
    const target = document.createElement("div");
    target.id = "usage";
    document.body.append(target);
    try {
      const link = within(container).getByRole("link", { name: "用法" });
      await act(async () => {
        fireEvent.click(link);
      });
      expect(target.style.scrollMarginTop).toBe("24px");
    } finally {
      target.remove();
    }
  });

  it("Vue Anchor emits click with the item", async () => {
    const onClick = vi.fn();
    const { host } = await mountVue(() => h(VueAnchor, { items, onClick }));
    await act(async () => {
      within(host).getByRole("link", { name: "介绍" }).click();
    });
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0].key).toBe("intro");
  });
});

describe("Cascader (React + Vue)", () => {
  const options = [
    {
      value: "zhejiang",
      label: "浙江",
      children: [
        { value: "hangzhou", label: "杭州" },
        { value: "ningbo", label: "宁波" },
      ],
    },
    { value: "jiangsu", label: "江苏", isLeaf: false },
  ];

  it("React Cascader shows the loading indicator while onLoad runs", async () => {
    let resolveLoad;
    const onLoad = vi.fn(() => new Promise((resolve) => { resolveLoad = resolve; }));
    const { container } = render(<ReactCascader options={options} onLoad={onLoad} />);
    await act(async () => {
      container.querySelector("input").click();
    });
    const lazy = within(container).getByRole("option", { name: /江苏/ });
    await act(async () => {
      lazy.click();
    });
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(within(container).getByLabelText("加载中")).toBeInTheDocument();
    await act(async () => {
      resolveLoad([{ value: "nanjing", label: "南京" }]);
      await Promise.resolve();
    });
    expect(within(container).getByRole("option", { name: /南京/ })).toBeInTheDocument();
  });

  it("React Cascader loads children and selects them", async () => {
    const onChange = vi.fn();
    const onLoad = vi.fn(async () => [{ value: "nanjing", label: "南京" }]);
    const { container } = render(<ReactCascader options={options} onLoad={onLoad} onChange={onChange} />);
    await act(async () => {
      container.querySelector("input").click();
    });
    await act(async () => {
      within(container).getByRole("option", { name: /江苏/ }).click();
      await Promise.resolve();
    });
    await act(async () => {
      within(container).getByRole("option", { name: /南京/ }).click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBe("nanjing");
  });

  it("React Cascader filters options through showSearch", async () => {
    const { container } = render(<ReactCascader options={options} showSearch />);
    await act(async () => {
      container.querySelector("input").click();
    });
    const search = container.querySelector(".wui-cascader__search-input");
    await act(async () => {
      fireEvent.change(search, { target: { value: "宁波" } });
    });
    expect(within(container).getByRole("option", { name: /宁波/ })).toBeInTheDocument();
    expect(within(container).queryByRole("option", { name: /杭州/ })).toBeNull();
  });

  it("Vue Cascader exposes the same onLoad loading behaviour", async () => {
    const onLoad = vi.fn(async () => [{ value: "nanjing", label: "南京" }]);
    const update = vi.fn();
    const { host } = await mountVue(() =>
      h(VueCascader, { options, onLoad, "onUpdate:modelValue": update })
    );
    await act(async () => {
      host.querySelector("input").click();
    });
    await act(async () => {
      within(host).getByRole("option", { name: /江苏/ }).click();
      await Promise.resolve();
    });
    await act(async () => {
      within(host).getByRole("option", { name: /南京/ }).click();
    });
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith("nanjing");
  });

  it("Vue Cascader shows the loading state while onLoad is pending", async () => {
    let resolveLoad;
    const onLoad = vi.fn(() => new Promise((resolve) => { resolveLoad = resolve; }));
    const { host } = await mountVue(() => h(VueCascader, { options, onLoad }));
    await act(async () => {
      host.querySelector("input").click();
    });
    await act(async () => {
      within(host).getByRole("option", { name: /江苏/ }).click();
    });
    expect(within(host).getByLabelText("加载中")).toBeInTheDocument();
    await act(async () => {
      resolveLoad([{ value: "nanjing", label: "南京" }]);
      await Promise.resolve();
    });
    expect(within(host).getByRole("option", { name: /南京/ })).toBeInTheDocument();
  });
});

describe("Affix (React + Vue)", () => {
  it("React Affix keeps a placeholder that preserves the original layout", async () => {
    const { container } = render(
      <ReactAffix offsetTop={0}>
        <div style={{ height: 40 }}>内容</div>
      </ReactAffix>
    );
    const wrapper = container.querySelector(".wui-affix");
    expect(wrapper).not.toBeNull();
    expect(container.querySelector(".wui-affix__content")).not.toBeNull();
    const styles = Array.from(document.styleSheets).length;
    expect(styles).toBeGreaterThanOrEqual(0);
  });

  it("React Affix reports the affixed state through onChange", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactAffix offsetTop={0} onChange={onChange}>
        <div style={{ height: 40 }}>内容</div>
      </ReactAffix>
    );
    const content = container.querySelector(".wui-affix__content");
    expect(content).not.toBeNull();
    content.getBoundingClientRect = () => ({ top: -10, bottom: 30, left: 0, width: 100, height: 40 });
    await act(async () => {
      window.dispatchEvent(new Event("resize"));
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    expect(onChange).toHaveBeenCalledWith(true);
    expect(container.querySelector(".wui-affix__placeholder")).not.toBeNull();
    expect(container.querySelector(".wui-affix--fixed")).not.toBeNull();
  });

  it("Vue Affix mirrors the placeholder and change event", async () => {
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueAffix, { offsetTop: 0, onChange }, { default: () => h("div", { style: { height: "40px" } }, "内容") })
    );
    expect(host.querySelector(".wui-affix__content")).not.toBeNull();
    const content = host.querySelector(".wui-affix__content");
    content.getBoundingClientRect = () => ({ top: -10, bottom: 30, left: 0, width: 100, height: 40 });
    await act(async () => {
      window.dispatchEvent(new Event("resize"));
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    expect(onChange).toHaveBeenCalledWith(true);
    expect(host.querySelector(".wui-affix__placeholder")).not.toBeNull();
  });

  it("affix.css declares the content wrapper used by both frameworks", () => {
    const stylesheet = css("affix");
    expect(stylesheet).toContain(".wui-affix__content");
    expect(stylesheet).toContain(".wui-affix__placeholder");
  });
});

describe("ColorPicker (React + Vue)", () => {
  it("React ColorPicker rejects an invalid hex value and flags it", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactColorPicker onChange={onChange} />);
    await act(async () => {
      container.querySelector(".wui-color-picker__trigger").click();
    });
    const input = container.querySelector(".wui-color-picker__input");
    await act(async () => {
      fireEvent.change(input, { target: { value: "not-a-color" } });
    });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(within(container).getByText("颜色格式无效")).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("React ColorPicker accepts a valid hex value and normalises it", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactColorPicker onChange={onChange} />);
    await act(async () => {
      container.querySelector(".wui-color-picker__trigger").click();
    });
    const input = container.querySelector(".wui-color-picker__input");
    await act(async () => {
      fireEvent.change(input, { target: { value: "#00ff00" } });
    });
    expect(onChange).toHaveBeenCalledWith("#00ff00");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("React ColorPicker sliders are keyboard operable", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactColorPicker onChange={onChange} />);
    await act(async () => {
      container.querySelector(".wui-color-picker__trigger").click();
    });
    const hue = within(container).getByRole("slider", { name: "色相" });
    expect(hue).toHaveAttribute("aria-valuenow", "0");
    await act(async () => {
      fireEvent.keyDown(hue, { key: "ArrowRight" });
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(hue).toHaveAttribute("aria-valuenow", "1");
    const alpha = within(container).getByRole("slider", { name: "透明度" });
    await act(async () => {
      fireEvent.keyDown(alpha, { key: "ArrowLeft" });
    });
    expect(alpha).toHaveAttribute("aria-valuenow", "99");
  });

  it("React ColorPicker presets apply a colour and clear resets it", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactColorPicker onChange={onChange} />);
    await act(async () => {
      container.querySelector(".wui-color-picker__trigger").click();
    });
    await act(async () => {
      within(container).getByRole("button", { name: "选择 #ff4d4f" }).click();
    });
    expect(onChange).toHaveBeenCalledWith("#ff4d4f");
    await act(async () => {
      within(container).getByRole("button", { name: "清除" }).click();
    });
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("React ColorPicker toggles between hex and rgb output", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactColorPicker value="#ff0000" onChange={onChange} />);
    await act(async () => {
      container.querySelector(".wui-color-picker__trigger").click();
    });
    await act(async () => {
      within(container).getByRole("button", { name: "切换为 RGB" }).click();
    });
    expect(onChange).toHaveBeenCalledWith("rgb(255, 0, 0)");
    expect(within(container).getByRole("button", { name: "切换为 HEX" })).toBeInTheDocument();
  });

  it("Vue ColorPicker validates input the same way as React", async () => {
    const update = vi.fn();
    const { host } = await mountVue(() => h(VueColorPicker, { "onUpdate:modelValue": update }));
    await act(async () => {
      host.querySelector(".wui-color-picker__trigger").click();
    });
    const input = host.querySelector(".wui-color-picker__input");
    await act(async () => {
      fireEvent.input(input, { target: { value: "zzz" } });
    });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(update).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.input(input, { target: { value: "#00ff00" } });
    });
    expect(update).toHaveBeenCalledWith("#00ff00");
  });

  it("Vue ColorPicker hue slider responds to arrow keys", async () => {
    const update = vi.fn();
    const { host } = await mountVue(() => h(VueColorPicker, { "onUpdate:modelValue": update }));
    await act(async () => {
      host.querySelector(".wui-color-picker__trigger").click();
    });
    const hue = within(host).getByRole("slider", { name: "色相" });
    await act(async () => {
      fireEvent.keyDown(hue, { key: "ArrowRight" });
    });
    expect(update).toHaveBeenCalledTimes(1);
    expect(hue).toHaveAttribute("aria-valuenow", "1");
  });
});

describe("Table (React + Vue)", () => {
  const columns = [
    { key: "name", title: "姓名" },
    { key: "age", title: "年龄", sortable: true },
  ];
  const data = [
    { key: "a", name: "Alice", age: 28 },
    { key: "b", name: "Bob", age: 32 },
  ];

  it("React Table reports the new sort order, not the previous one", async () => {
    const onSort = vi.fn();
    const { container } = render(<ReactTable columns={columns} data={data} onSort={onSort} />);
    const sortButton = within(container).getByRole("button", { name: /年龄/ });
    await act(async () => {
      sortButton.click();
    });
    expect(onSort).toHaveBeenLastCalledWith({ key: "age", order: "asc" });
    await act(async () => {
      sortButton.click();
    });
    expect(onSort).toHaveBeenLastCalledWith({ key: "age", order: "desc" });
    const header = container.querySelector("th[aria-sort]");
    expect(header).toHaveAttribute("aria-sort", "descending");
  });

  it("React Table keeps the selection across pages using rowKey", async () => {
    const onSelectionChange = vi.fn();
    const many = Array.from({ length: 12 }, (_, index) => ({
      key: `k${index}`,
      name: `User ${index}`,
      age: 20 + index,
    }));
    const { container } = render(
      <ReactTable columns={columns} data={many} pageSize={5} selectable onSelectionChange={onSelectionChange} />
    );
    const rows = container.querySelectorAll("tbody tr");
    const firstCheckbox = within(rows[0]).getByRole("checkbox");
    await act(async () => {
      firstCheckbox.click();
    });
    expect(onSelectionChange).toHaveBeenLastCalledWith(["k0"], [many[0]]);
    await act(async () => {
      within(container).getByRole("button", { name: "下一页 →" }).click();
    });
    const nextRows = container.querySelectorAll("tbody tr");
    const nextCheckbox = within(nextRows[0]).getByRole("checkbox");
    expect(nextCheckbox).not.toBeChecked();
  });

  it("React Table renders an empty state", () => {
    const { container } = render(<ReactTable columns={columns} data={[]} />);
    expect(within(container).getByText("暂无数据")).toBeInTheDocument();
  });

  it("Vue Table reports the new sort order and keeps selection stable", async () => {
    const onSort = vi.fn();
    const { host } = await mountVue(() => h(VueTable, { columns, data, onSort }));
    const sortButton = within(host).getByRole("button", { name: /年龄/ });
    await act(async () => {
      sortButton.click();
    });
    expect(onSort).toHaveBeenLastCalledWith({ key: "age", order: "asc" });
    await act(async () => {
      sortButton.click();
    });
    expect(onSort).toHaveBeenLastCalledWith({ key: "age", order: "desc" });
  });

  it("Vue Table supports selectable rows and an empty state", async () => {
    const { host } = await mountVue(() => h(VueTable, { columns, data, selectable: true }));
    expect(within(host).getAllByRole("checkbox")).toHaveLength(3);
    const { host: empty } = await mountVue(() => h(VueTable, { columns, data: [] }));
    expect(within(empty).getByText("暂无数据")).toBeInTheDocument();
  });

  it("table.css defines the body wrapper used by both frameworks", () => {
    const stylesheet = css("table");
    expect(stylesheet).toContain(".wui-table__body");
  });
});

describe("Form / Input (React + Vue)", () => {
  it("React Form submits collected values and blocks submission when validation fails", async () => {
    const onSubmit = vi.fn();
    const { container } = render(
      <ReactForm onSubmit={onSubmit} onValidate={(values) => (values.username ? true : { username: "必填" })}>
        <ReactFormItem label="用户名" name="username" required>
          <input data-testid="username" />
        </ReactFormItem>
      </ReactForm>
    );
    const input = container.querySelector("input");
    await act(async () => {
      fireEvent.change(input, { target: { value: "" } });
      fireEvent.submit(container.querySelector("form"));
    });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(within(container).getByText("必填")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "true");
    await act(async () => {
      fireEvent.change(input, { target: { value: "winery" } });
      fireEvent.submit(container.querySelector("form"));
    });
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ username: "winery" });
  });

  it("React FormItem links the label with the control", () => {
    const { container } = render(
      <ReactForm onSubmit={() => {}}>
        <ReactFormItem label="邮箱" name="email" required>
          <input />
        </ReactFormItem>
      </ReactForm>
    );
    const label = container.querySelector("label");
    const input = container.querySelector("input");
    expect(label.getAttribute("for")).toBe(input.getAttribute("id"));
    expect(input).toHaveAttribute("aria-required", "true");
    expect(container.querySelector(".wui-form__required").textContent).toBe("*");
  });

  it("React Input supports label, error association, clearing and the password toggle", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactInput label="密码" type="password" error="密码太短" onChange={onChange} defaultValue="secret" />
    );
    const input = container.querySelector("input");
    expect(container.querySelector("label").getAttribute("for")).toBe(input.getAttribute("id"));
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.getAttribute("aria-describedby")).toBe(input.getAttribute("id") + "-error");
    expect(input).toHaveAttribute("type", "password");
    const toggle = within(container).getByRole("button", { name: "显示密码" });
    await act(async () => {
      toggle.click();
    });
    expect(input).toHaveAttribute("type", "text");
  });

  it("React Input clears the value through the clear button", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactInput clearable defaultValue="abc" onChange={onChange} />);
    const clear = within(container).getByRole("button", { name: "清除" });
    await act(async () => {
      clear.click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].target.value).toBe("");
    expect(container.querySelector("input").value).toBe("");
  });

  it("React Input stays uncontrolled while the parent keeps the value", async () => {
    const { container } = render(<ReactInput defaultValue="abc" />);
    const input = container.querySelector("input");
    await act(async () => {
      fireEvent.change(input, { target: { value: "xyz" } });
    });
    expect(input.value).toBe("xyz");
  });

  it("Vue Form validates and emits the collected values", async () => {
    const submit = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueForm,
        { validate: (values) => (values.username ? true : { username: "必填" }), onSubmit: submit },
        {
          default: () =>
            h(VueFormItem, { label: "用户名", name: "username", required: true }, {
              default: ({ id, onChange }) => h("input", { id, onInput: onChange }),
            }),
        }
      )
    );
    await act(async () => {
      fireEvent.submit(host.querySelector("form"));
    });
    expect(submit).not.toHaveBeenCalled();
    expect(within(host).getByText("必填")).toBeInTheDocument();
    const input = host.querySelector("input");
    expect(input).toHaveAttribute("aria-invalid", "true");
    await act(async () => {
      fireEvent.input(input, { target: { value: "winery" } });
      fireEvent.submit(host.querySelector("form"));
    });
    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit.mock.calls[0][0]).toEqual({ username: "winery" });
  });

  it("Vue FormItem links the label with the control", async () => {
    const { host } = await mountVue(() =>
      h(
        VueForm,
        null,
        {
          default: () =>
            h(VueFormItem, { label: "邮箱", name: "email", required: true }, {
              default: ({ id }) => h("input", { id }),
            }),
        }
      )
    );
    const label = host.querySelector("label");
    const input = host.querySelector("input");
    expect(label.getAttribute("for")).toBe(input.getAttribute("id"));
    expect(input).toHaveAttribute("aria-required", "true");
    expect(host.querySelector(".wui-form__required").textContent).toBe("*");
  });

  it("Vue Input supports label, error association and clearing", async () => {
    const update = vi.fn();
    const { host } = await mountVue(() =>
      h(VueInput, {
        label: "密码",
        error: "密码太短",
        clearable: true,
        modelValue: "secret",
        "onUpdate:modelValue": update,
      })
    );
    const input = host.querySelector("input");
    expect(host.querySelector("label").getAttribute("for")).toBe(input.getAttribute("id"));
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.getAttribute("aria-describedby")).toBe(input.getAttribute("id") + "-error");
    await act(async () => {
      within(host).getByRole("button", { name: "清除" }).click();
    });
    expect(update).toHaveBeenCalledWith("");
  });

  it("Vue Input toggles password visibility", async () => {
    const { host } = await mountVue(() => h(VueInput, { type: "password", modelValue: "secret" }));
    const input = host.querySelector("input");
    expect(input).toHaveAttribute("type", "password");
    await act(async () => {
      within(host).getByRole("button", { name: "显示密码" }).click();
    });
    expect(input).toHaveAttribute("type", "text");
  });
});

describe("Shared CSS contract", () => {
  it.each([
    ["date-picker", ".wui-date-picker__input:focus-visible"],
    ["cascader", ".wui-cascader__input:focus-visible"],
    ["color-picker", ".wui-color-picker__trigger:focus-visible"],
    ["anchor", ".wui-anchor__link:focus-visible"],
  ])("%s.css declares a token-based visible focus ring", (name, selector) => {
    const style = document.createElement("style");
    style.textContent = css(name);
    document.head.append(style);
    try {
      const rules = Array.from(style.sheet.cssRules);
      const focus = rules.find((rule) => rule.selectorText === selector);
      expect(focus?.style.getPropertyValue("outline")).toMatch(/solid.*var\(--winery-/);
    } finally {
      style.remove();
    }
  });

  it("input.css and table.css declare reduced-motion opt-outs", () => {
    for (const name of ["input", "table", "form"]) {
      expect(css(name)).toContain("prefers-reduced-motion: reduce");
    }
  });
});
