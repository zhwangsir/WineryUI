import { act, createElement } from "react";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { createApp, h, nextTick } from "vue";

import ReactSpace, { Space as ReactSpaceNamed } from "../components/react/space.jsx";
import ReactGrid, { Grid as ReactGridNamed, GridItem as ReactGridItemNamed } from "../components/react/grid.jsx";
import ReactTimePicker, { TimePicker as ReactTimePickerNamed } from "../components/react/time-picker.jsx";
import ReactCalendar, { Calendar as ReactCalendarNamed } from "../components/react/calendar.jsx";
import ReactTreeSelect, { TreeSelect as ReactTreeSelectNamed } from "../components/react/tree-select.jsx";
import ReactPopConfirm, { PopConfirm as ReactPopConfirmNamed } from "../components/react/popconfirm.jsx";

import VueSpace from "../components/vue/space.vue";
import VueGrid, { GridItem as VueGridItemNamed } from "../components/vue/grid.vue";
import VueTimePicker from "../components/vue/time-picker.vue";
import VueCalendar from "../components/vue/calendar.vue";
import VueTreeSelect from "../components/vue/tree-select.vue";
import VuePopConfirm from "../components/vue/popconfirm.vue";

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

afterEach(() => {
  cleanup();
  vueUnmounts.splice(0).reverse().forEach((unmount) => unmount());
});

const isoDay = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const TREE_DATA = [
  {
    key: "root",
    title: "根目录",
    children: [
      { key: "a", title: "文档", children: [{ key: "a1", title: "说明" }] },
      { key: "b", title: "图片", disabled: true },
    ],
  },
];

describe("Space (React + Vue)", () => {
  it("React Space renders children directly with a horizontal flex gap and no wrapper", () => {
    const { container } = render(
      <ReactSpaceNamed size="md" align="center" wrap>
        <span>a</span>
        <span>b</span>
      </ReactSpaceNamed>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-space", "wui-space--horizontal", "wui-space--align-center", "wui-space--wrap");
    expect(root).toHaveClass("wui-space--md");
    // 子元素不被额外包裹，DOM 保持可预测。
    expect(root.children).toHaveLength(2);
    expect(root.children[0].tagName).toBe("SPAN");
    expect(root.children[0].textContent).toBe("a");
  });

  it("React Space applies the md variant class and appends className", () => {
    const { container } = render(
      <ReactSpaceNamed size="md" className="extra">
        <span>a</span>
      </ReactSpaceNamed>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-space--md");
    expect(root).toHaveClass("extra");
    expect(root.className).toContain("wui-space");
  });

  it("React Space uses a numeric size as an inline pixel gap", () => {
    const { container } = render(
      <ReactSpaceNamed size={24}>
        <span>a</span>
        <span>b</span>
      </ReactSpaceNamed>
    );
    const root = container.firstElementChild;
    expect(root.style.gap).toBe("24px");
    expect(root).not.toHaveClass("wui-space--sm");
  });

  it("React Space inserts the split element between children", () => {
    const { container } = render(
      <ReactSpaceNamed split={<i>|</i>}>
        <span>a</span>
        <span>b</span>
        <span>c</span>
      </ReactSpaceNamed>
    );
    const root = container.firstElementChild;
    expect(root.children).toHaveLength(5);
    const splits = root.querySelectorAll(".wui-space__split");
    expect(splits).toHaveLength(2);
    expect(splits[0].textContent).toBe("|");
    expect(splits[0]).toHaveAttribute("aria-hidden", "true");
  });

  it("React Space supports the vertical direction", () => {
    const { container } = render(
      <ReactSpaceNamed direction="vertical">
        <span>a</span>
      </ReactSpaceNamed>
    );
    expect(container.firstElementChild).toHaveClass("wui-space--vertical");
  });

  it("Vue Space renders children with the same DOM order and split handling", async () => {
    const { host } = await mountVue(() =>
      h(VueSpace, { size: "lg", split: "/" }, { default: () => [h("span", "a"), h("span", "b")] })
    );
    const root = host.querySelector(".wui-space");
    expect(root).toHaveClass("wui-space--horizontal", "wui-space--lg");
    expect(root.children).toHaveLength(3);
    expect(root.children[1]).toHaveClass("wui-space__split");
    expect(root.children[1].textContent).toBe("/");
    expect(root.children[0].textContent).toBe("a");
    expect(root.children[2].textContent).toBe("b");
  });

  it("Vue Space applies a numeric size as an inline pixel gap", async () => {
    const { host } = await mountVue(() => h(VueSpace, { size: 12 }, { default: () => [h("span", "a")] }));
    expect(host.querySelector(".wui-space").style.gap).toBe("12px");
  });
});

describe("Grid (React + Vue)", () => {
  it("React Grid renders a row and GridItem renders columns with span and offset", () => {
    const { container } = render(
      <ReactGridNamed gutter={16} justify="center" align="middle">
        <ReactGridItemNamed span={6} offset={2}>
          <span>x</span>
        </ReactGridItemNamed>
        <ReactGridItemNamed span={12}>y</ReactGridItemNamed>
      </ReactGridNamed>
    );
    const row = container.firstElementChild;
    expect(row).toHaveClass("wui-grid", "wui-grid--justify-center", "wui-grid--align-middle");
    expect(row.style.getPropertyValue("--wui-grid-gutter-x")).toBe("16px");
    expect(row.style.getPropertyValue("--wui-grid-gutter-y")).toBe("16px");
    const items = row.querySelectorAll(".wui-grid__item");
    expect(items).toHaveLength(2);
    expect(items[0].style.getPropertyValue("--wui-grid-item-span")).toBe("6");
    expect(items[0].style.getPropertyValue("--wui-grid-item-offset")).toBe("2");
    expect(items[1].style.getPropertyValue("--wui-grid-item-span")).toBe("12");
    expect(items[1].style.getPropertyValue("--wui-grid-item-offset")).toBe("0");
  });

  it("React Grid supports a [horizontal, vertical] gutter pair", () => {
    const { container } = render(
      <ReactGridNamed gutter={[8, 24]}>
        <span>x</span>
      </ReactGridNamed>
    );
    const row = container.firstElementChild;
    expect(row.style.getPropertyValue("--wui-grid-gutter-x")).toBe("8px");
    expect(row.style.getPropertyValue("--wui-grid-gutter-y")).toBe("24px");
  });

  it("React Grid clamps the span into the 1-24 range", () => {
    const { container } = render(
      <ReactGridNamed>
        <ReactGridItemNamed span={40}>a</ReactGridItemNamed>
        <ReactGridItemNamed span={0}>b</ReactGridItemNamed>
      </ReactGridNamed>
    );
    const items = container.querySelectorAll(".wui-grid__item");
    expect(items[0].style.getPropertyValue("--wui-grid-item-span")).toBe("24");
    expect(items[1].style.getPropertyValue("--wui-grid-item-span")).toBe("1");
  });

  it("Vue Grid renders the row and GridItem columns with the same variables", async () => {
    const { host } = await mountVue(() =>
      h(
        VueGrid,
        { gutter: [8, 16], justify: "end", align: "bottom" },
        {
          default: () => [
            h(VueGridItemNamed, { span: 8, offset: 1 }, { default: () => [h("span", "x")] }),
          ],
        }
      )
    );
    const row = host.querySelector(".wui-grid");
    expect(row).toHaveClass("wui-grid--justify-end", "wui-grid--align-bottom");
    expect(row.style.getPropertyValue("--wui-grid-gutter-x")).toBe("8px");
    expect(row.style.getPropertyValue("--wui-grid-gutter-y")).toBe("16px");
    const item = host.querySelector(".wui-grid__item");
    expect(item.style.getPropertyValue("--wui-grid-item-span")).toBe("8");
    expect(item.style.getPropertyValue("--wui-grid-item-offset")).toBe("1");
  });
});

describe("TimePicker (React + Vue)", () => {
  it("React TimePicker is uncontrolled by default and reports value plus time string", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactTimePickerNamed onChange={onChange} />);
    const trigger = container.querySelector(".wui-time-picker__trigger");
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await act(async () => {
      trigger.click();
    });
    const panel = container.querySelector(".wui-time-picker__panel");
    expect(panel).toHaveAttribute("role", "dialog");
    expect(panel.querySelectorAll('[role="listbox"]')).toHaveLength(2);
    const hours = within(panel).getByRole("listbox", { name: "小时" });
    const options = within(hours).getAllByRole("option");
    expect(options).toHaveLength(24);
    await act(async () => {
      options[9].click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBe("09:00");
    expect(onChange.mock.calls[0][1]).toBe("09:00:00");
    // 非受控：触发器文本跟随内部状态。
    expect(container.querySelector(".wui-time-picker__value").textContent).toBe("09:00");
  });

  it("React TimePicker stays on the controlled value and does not self-update", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactTimePickerNamed value="10:30" onChange={onChange} />);
    expect(container.querySelector(".wui-time-picker__value").textContent).toBe("10:30");
    await act(async () => {
      container.querySelector(".wui-time-picker__trigger").click();
    });
    const hours = within(container.querySelector(".wui-time-picker__panel")).getByRole("listbox", { name: "小时" });
    await act(async () => {
      within(hours).getAllByRole("option")[3].click();
    });
    expect(onChange).toHaveBeenCalledWith("03:30", "03:30:00");
    // 受控：显示值仍由外部 value 决定。
    expect(container.querySelector(".wui-time-picker__value").textContent).toBe("10:30");
  });

  it("React TimePicker shows a third column only for the HH:mm:ss format", async () => {
    const { container } = render(<ReactTimePickerNamed value="10:30:15" format="HH:mm:ss" />);
    await act(async () => {
      container.querySelector(".wui-time-picker__trigger").click();
    });
    const panel = container.querySelector(".wui-time-picker__panel");
    expect(panel.querySelectorAll('[role="listbox"]')).toHaveLength(3);
    expect(within(panel).getByRole("listbox", { name: "秒" })).toBeTruthy();
  });

  it("React TimePicker honours hourStep and minuteStep", async () => {
    const { container } = render(<ReactTimePickerNamed hourStep={3} minuteStep={15} value="09:00" />);
    await act(async () => {
      container.querySelector(".wui-time-picker__trigger").click();
    });
    const panel = container.querySelector(".wui-time-picker__panel");
    const hours = within(panel).getByRole("listbox", { name: "小时" });
    const minutes = within(panel).getByRole("listbox", { name: "分钟" });
    expect(within(hours).getAllByRole("option")).toHaveLength(8);
    expect(within(minutes).getAllByRole("option")).toHaveLength(4);
  });

  it("React TimePicker disables options through disabledTime and skips them on click", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactTimePickerNamed
        value="09:00"
        onChange={onChange}
        disabledTime={(hour) => hour === 9}
      />
    );
    await act(async () => {
      container.querySelector(".wui-time-picker__trigger").click();
    });
    const hours = within(container.querySelector(".wui-time-picker__panel")).getByRole("listbox", { name: "小时" });
    const nine = within(hours).getAllByRole("option")[9];
    expect(nine).toBeDisabled();
    await act(async () => {
      fireEvent.click(nine);
    });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("React TimePicker clears the value and closes the panel", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactTimePickerNamed value="09:30" onChange={onChange} />);
    await act(async () => {
      container.querySelector(".wui-time-picker__clear").click();
    });
    expect(onChange).toHaveBeenCalledWith(null, "");
    expect(container.querySelector(".wui-time-picker__panel")).toBeNull();
  });

  it("React TimePicker closes on Escape and reports open state through onOpenChange", async () => {
    const onOpenChange = vi.fn();
    const { container } = render(<ReactTimePickerNamed onOpenChange={onOpenChange} />);
    const trigger = container.querySelector(".wui-time-picker__trigger");
    await act(async () => {
      trigger.click();
    });
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await act(async () => {
      fireEvent.keyDown(document, { key: "Escape" });
    });
    expect(container.querySelector(".wui-time-picker__panel")).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("React TimePicker opens from the keyboard with ArrowDown", async () => {
    const { container } = render(<ReactTimePickerNamed />);
    const trigger = container.querySelector(".wui-time-picker__trigger");
    trigger.focus();
    await act(async () => {
      fireEvent.keyDown(trigger, { key: "ArrowDown" });
    });
    expect(container.querySelector(".wui-time-picker__panel")).not.toBeNull();
  });

  it("React TimePicker moves the active option with the arrow keys inside a column", async () => {
    const { container } = render(<ReactTimePickerNamed value="09:00" />);
    await act(async () => {
      container.querySelector(".wui-time-picker__trigger").click();
    });
    const hours = within(container.querySelector(".wui-time-picker__panel")).getByRole("listbox", { name: "小时" });
    expect(hours).toHaveAttribute("aria-activedescendant", "hour-9");
    await act(async () => {
      fireEvent.keyDown(hours, { key: "ArrowDown" });
    });
    expect(hours).toHaveAttribute("aria-activedescendant", "hour-10");
  });

  it("React TimePicker does not open when disabled", async () => {
    const { container } = render(<ReactTimePickerNamed disabled />);
    const trigger = container.querySelector(".wui-time-picker__trigger");
    expect(trigger).toBeDisabled();
    await act(async () => {
      trigger.click();
    });
    expect(container.querySelector(".wui-time-picker__panel")).toBeNull();
  });

  it("Vue TimePicker emits update:modelValue and change with the same payload", async () => {
    const update = vi.fn();
    const change = vi.fn();
    const { host } = await mountVue(() =>
      h(VueTimePicker, { "onUpdate:modelValue": update, onChange: change })
    );
    const trigger = host.querySelector(".wui-time-picker__trigger");
    await act(async () => {
      trigger.click();
    });
    await flush();
    const panel = host.querySelector(".wui-time-picker__panel");
    expect(panel.getAttribute("role")).toBe("dialog");
    const options = panel.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(84);
    await act(async () => {
      options[9].click();
    });
    await flush();
    expect(update).toHaveBeenCalledWith("09:00");
    expect(change).toHaveBeenCalledWith("09:00", "09:00:00");
    expect(host.querySelector(".wui-time-picker__value").textContent).toBe("09:00");
  });

  it("Vue TimePicker honours the controlled modelValue", async () => {
    const update = vi.fn();
    const { host } = await mountVue(() =>
      h(VueTimePicker, { modelValue: "10:30", "onUpdate:modelValue": update })
    );
    expect(host.querySelector(".wui-time-picker__value").textContent).toBe("10:30");
    await act(async () => {
      host.querySelector(".wui-time-picker__trigger").click();
    });
    await flush();
    const options = host.querySelectorAll('[role="option"]');
    await act(async () => {
      options[3].click();
    });
    await flush();
    expect(update).toHaveBeenCalledWith("03:30");
    // 受控：显示值仍由外部 modelValue 决定。
    expect(host.querySelector(".wui-time-picker__value").textContent).toBe("10:30");
  });

  it("Vue TimePicker clears the value", async () => {
    const change = vi.fn();
    const { host } = await mountVue(() =>
      h(VueTimePicker, { modelValue: "09:30", onChange: change })
    );
    await act(async () => {
      host.querySelector(".wui-time-picker__clear").click();
    });
    await flush();
    expect(change).toHaveBeenCalledWith(null, "");
    expect(host.querySelector(".wui-time-picker__panel")).toBeNull();
  });
});

describe("Calendar (React + Vue)", () => {
  it("React Calendar renders 42 cells, marks today and highlights the selected day", () => {
    const selected = new Date(2024, 2, 15);
    const { container } = render(<ReactCalendarNamed value={selected} />);
    const root = container.querySelector(".wui-calendar");
    expect(root).toBeTruthy();
    expect(root.querySelectorAll('[role="gridcell"]')).toHaveLength(42);
    const target = within(root).getByLabelText("2024-03-15");
    expect(target).toHaveClass("wui-calendar__day--selected");
    expect(target).toHaveAttribute("aria-selected", "true");
  });

  it("React Calendar highlights today inside the visible month", () => {
    const today = new Date();
    const { container } = render(
      <ReactCalendarNamed value={new Date(today.getFullYear(), today.getMonth(), 1)} />
    );
    const todayCell = within(container.querySelector(".wui-calendar")).getByLabelText(isoDay(today));
    expect(todayCell).toHaveClass("wui-calendar__day--today");
    expect(todayCell).toHaveAttribute("aria-current", "date");
  });

  it("React Calendar switches the visible month and reports onPanelChange", async () => {
    const onPanelChange = vi.fn();
    const { container } = render(
      <ReactCalendarNamed value={new Date(2024, 2, 15)} onPanelChange={onPanelChange} />
    );
    const next = within(container.querySelector(".wui-calendar")).getByRole("button", { name: "下个月" });
    await act(async () => {
      next.click();
    });
    expect(onPanelChange).toHaveBeenCalledTimes(1);
    const panelDate = onPanelChange.mock.calls[0][0];
    expect(panelDate.getFullYear()).toBe(2024);
    expect(panelDate.getMonth()).toBe(3);
    expect(container.querySelector(".wui-calendar__title").textContent).toBe("2024年 4月");
  });

  it("React Calendar selects a day and reports the Date", async () => {
    const onSelect = vi.fn();
    const { container } = render(
      <ReactCalendarNamed value={new Date(2024, 2, 15)} onSelect={onSelect} />
    );
    const target = within(container.querySelector(".wui-calendar")).getByLabelText("2024-03-20");
    await act(async () => {
      target.click();
    });
    expect(onSelect).toHaveBeenCalledTimes(1);
    const date = onSelect.mock.calls[0][0];
    expect(date).toBeInstanceOf(Date);
    expect(date.getDate()).toBe(20);
  });

  it("React Calendar disables dates through disabledDate", async () => {
    const onSelect = vi.fn();
    const { container } = render(
      <ReactCalendarNamed
        value={new Date(2024, 2, 15)}
        disabledDate={(date) => date.getDate() === 20}
        onSelect={onSelect}
      />
    );
    const target = within(container.querySelector(".wui-calendar")).getByLabelText("2024-03-20");
    expect(target).toBeDisabled();
    await act(async () => {
      fireEvent.click(target);
    });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("React Calendar jumps to today with the today button", async () => {
    const onSelect = vi.fn();
    const { container } = render(
      <ReactCalendarNamed value={new Date(2024, 2, 15)} onSelect={onSelect} />
    );
    const todayButton = within(container.querySelector(".wui-calendar")).getByRole("button", { name: "今天" });
    await act(async () => {
      todayButton.click();
    });
    expect(onSelect).toHaveBeenCalledTimes(1);
    const today = new Date();
    expect(onSelect.mock.calls[0][0].getDate()).toBe(today.getDate());
    expect(container.querySelector(".wui-calendar__title").textContent).toBe(
      `${today.getFullYear()}年 ${today.getMonth() + 1}月`
    );
  });

  it("React Calendar accepts a string value", () => {
    const { container } = render(<ReactCalendarNamed value="2024-03-15" />);
    expect(within(container.querySelector(".wui-calendar")).getByLabelText("2024-03-15")).toHaveClass(
      "wui-calendar__day--selected"
    );
  });

  it("React Calendar moves the focused day with the arrow keys", async () => {
    const { container } = render(<ReactCalendarNamed value={new Date(2024, 2, 15)} />);
    const grid = container.querySelector(".wui-calendar__grid");
    await act(async () => {
      fireEvent.keyDown(grid, { key: "ArrowRight" });
    });
    expect(within(container.querySelector(".wui-calendar")).getByLabelText("2024-03-16")).toHaveAttribute(
      "tabindex",
      "0"
    );
  });

  it("Vue Calendar emits select and panelChange with Date payloads", async () => {
    const select = vi.fn();
    const panelChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueCalendar, { modelValue: new Date(2024, 2, 15), onSelect: select, onPanelChange: panelChange })
    );
    expect(host.querySelectorAll('[role="gridcell"]')).toHaveLength(42);
    const target = host.querySelector('[aria-label="2024-03-20"]');
    await act(async () => {
      target.click();
    });
    await flush();
    expect(select).toHaveBeenCalledTimes(1);
    expect(select.mock.calls[0][0]).toBeInstanceOf(Date);
    expect(select.mock.calls[0][0].getDate()).toBe(20);

    const next = host.querySelector('[aria-label="下个月"]');
    await act(async () => {
      next.click();
    });
    await flush();
    expect(panelChange).toHaveBeenCalledTimes(1);
    expect(panelChange.mock.calls[0][0].getMonth()).toBe(3);
    expect(host.querySelector(".wui-calendar__title").textContent).toBe("2024年 4月");
  });

  it("Vue Calendar disables dates and keeps the today button", async () => {
    const select = vi.fn();
    const { host } = await mountVue(() =>
      h(VueCalendar, {
        modelValue: new Date(2024, 2, 15),
        disabledDate: (date) => date.getDate() === 20,
        onSelect: select,
      })
    );
    const target = host.querySelector('[aria-label="2024-03-20"]');
    expect(target.disabled).toBe(true);
    await act(async () => {
      target.click();
    });
    await flush();
    expect(select).not.toHaveBeenCalled();
    expect(host.querySelector(".wui-calendar__today").textContent).toBe("今天");
  });
});

describe("TreeSelect (React + Vue)", () => {
  it("React TreeSelect renders tree nodes with its own node markup", async () => {
    const { container } = render(<ReactTreeSelectNamed treeData={TREE_DATA} />);
    const trigger = container.querySelector(".wui-tree-select__trigger");
    expect(trigger).toHaveAttribute("aria-haspopup", "tree");
    await act(async () => {
      trigger.click();
    });
    const panel = container.querySelector(".wui-tree-select__panel");
    expect(panel).toBeTruthy();
    expect(panel.querySelector('[role="tree"]')).toBeTruthy();
    const root = panel.querySelector('[role="treeitem"]');
    expect(root).toHaveAttribute("aria-level", "1");
    expect(root).toHaveAttribute("aria-expanded", "false");
    expect(root.querySelector(".wui-tree-select__title").textContent).toBe("根目录");
  });

  it("React TreeSelect expands a node on the switcher", async () => {
    const { container } = render(<ReactTreeSelectNamed treeData={TREE_DATA} />);
    await act(async () => {
      container.querySelector(".wui-tree-select__trigger").click();
    });
    const root = container.querySelector('[role="treeitem"]');
    await act(async () => {
      root.querySelector(".wui-tree-select__switcher").click();
    });
    expect(container.querySelector('[role="treeitem"]')).toHaveAttribute("aria-expanded", "true");
    expect(container.querySelectorAll('[role="treeitem"]')).toHaveLength(3);
  });

  it("React TreeSelect selects a single value and reports the key", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactTreeSelectNamed treeData={TREE_DATA} onChange={onChange} />
    );
    await act(async () => {
      container.querySelector(".wui-tree-select__trigger").click();
    });
    await act(async () => {
      container.querySelector('[role="treeitem"] .wui-tree-select__node-content').click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBe("root");
  });

  it("React TreeSelect checks a parent and cascades to descendants in multiple mode", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactTreeSelectNamed multiple treeData={TREE_DATA} onChange={onChange} />
    );
    await act(async () => {
      container.querySelector(".wui-tree-select__trigger").click();
    });
    const checkbox = container.querySelector(".wui-tree-select__checkbox");
    await act(async () => {
      fireEvent.click(checkbox);
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    const keys = onChange.mock.calls[0][0];
    expect(Array.isArray(keys)).toBe(true);
    expect(keys).toContain("root");
    expect(keys).toContain("a");
    expect(keys).toContain("a1");
  });

  it("React TreeSelect reports a half-checked parent when only one child is checked", async () => {
    const { container } = render(
      <ReactTreeSelectNamed multiple treeData={TREE_DATA} value={["a1"]} />
    );
    await act(async () => {
      container.querySelector(".wui-tree-select__trigger").click();
    });
    const root = container.querySelector('[role="treeitem"]');
    expect(root).toHaveAttribute("aria-checked", "mixed");
  });

  it("React TreeSelect skips a disabled node", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactTreeSelectNamed treeData={TREE_DATA} onChange={onChange} />
    );
    await act(async () => {
      container.querySelector(".wui-tree-select__trigger").click();
    });
    await act(async () => {
      container.querySelector('[role="treeitem"] .wui-tree-select__switcher').click();
    });
    const disabledNode = [...container.querySelectorAll('[role="treeitem"]')].find(
      (node) => node.getAttribute("aria-disabled") === "true"
    );
    expect(disabledNode).toBeTruthy();
    await act(async () => {
      disabledNode.querySelector(".wui-tree-select__node-content").click();
    });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("React TreeSelect filters nodes when searchable", async () => {
    const { container } = render(<ReactTreeSelectNamed searchable treeData={TREE_DATA} />);
    await act(async () => {
      container.querySelector(".wui-tree-select__trigger").click();
    });
    const search = container.querySelector(".wui-tree-select__search");
    expect(search).toBeTruthy();
    await act(async () => {
      fireEvent.change(search, { target: { value: "图片" } });
    });
    const titles = [...container.querySelectorAll(".wui-tree-select__title")].map((node) => node.textContent);
    expect(titles).toContain("图片");
    expect(titles).not.toContain("文档");
  });

  it("React TreeSelect clears the selection", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactTreeSelectNamed treeData={TREE_DATA} value="root" onChange={onChange} />
    );
    await act(async () => {
      container.querySelector(".wui-tree-select__clear").click();
    });
    expect(onChange).toHaveBeenCalledWith(null, null);
  });

  it("Vue TreeSelect renders its own nodes and emits select", async () => {
    const change = vi.fn();
    const { host } = await mountVue(() => h(VueTreeSelect, { treeData: TREE_DATA, onChange: change }));
    await act(async () => {
      host.querySelector(".wui-tree-select__trigger").click();
    });
    await flush();
    expect(host.querySelector('[role="tree"]')).toBeTruthy();
    const root = host.querySelector('[role="treeitem"]');
    expect(root.getAttribute("aria-level")).toBe("1");
    expect(root.getAttribute("aria-expanded")).toBe("false");
    await act(async () => {
      root.querySelector(".wui-tree-select__node-content").click();
    });
    await flush();
    expect(change).toHaveBeenCalledTimes(1);
    expect(change.mock.calls[0][0]).toBe("root");
  });

  it("Vue TreeSelect expands nodes and reports a mixed parent", async () => {
    const { host } = await mountVue(() =>
      h(VueTreeSelect, { multiple: true, modelValue: ["a1"], treeData: TREE_DATA })
    );
    await act(async () => {
      host.querySelector(".wui-tree-select__trigger").click();
    });
    await flush();
    const root = host.querySelector('[role="treeitem"]');
    expect(root.getAttribute("aria-checked")).toBe("mixed");
    await act(async () => {
      root.querySelector(".wui-tree-select__switcher").click();
    });
    await flush();
    expect(host.querySelector('[role="treeitem"]').getAttribute("aria-expanded")).toBe("true");
  });
});

describe("PopConfirm (React + Vue)", () => {
  it("React PopConfirm opens on the trigger and confirms", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const { container } = render(
      <ReactPopConfirmNamed title="删除" description="不可恢复" onConfirm={onConfirm} onCancel={onCancel}>
        <button type="button">删除</button>
      </ReactPopConfirmNamed>
    );
    const trigger = container.querySelector(".wui-popconfirm__trigger");
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await act(async () => {
      trigger.click();
    });
    const bubble = container.querySelector(".wui-popconfirm__bubble");
    expect(bubble).toHaveAttribute("role", "dialog");
    expect(bubble.querySelector(".wui-popconfirm__title").textContent).toBe("删除");
    expect(bubble.querySelector(".wui-popconfirm__description").textContent).toBe("不可恢复");
    await act(async () => {
      within(bubble).getByRole("button", { name: "确定" }).click();
    });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    expect(container.querySelector(".wui-popconfirm__bubble")).toBeNull();
  });

  it("React PopConfirm cancels and restores focus to the trigger", async () => {
    const onCancel = vi.fn();
    const { container } = render(
      <ReactPopConfirmNamed title="删除" onCancel={onCancel}>
        <button type="button">删除</button>
      </ReactPopConfirmNamed>
    );
    const trigger = container.querySelector(".wui-popconfirm__trigger");
    await act(async () => {
      trigger.click();
    });
    await act(async () => {
      within(container.querySelector(".wui-popconfirm__bubble")).getByRole("button", { name: "取消" }).click();
    });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".wui-popconfirm__bubble")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("React PopConfirm closes on Escape without confirming", async () => {
    const onConfirm = vi.fn();
    const { container } = render(
      <ReactPopConfirmNamed title="删除" onConfirm={onConfirm}>
        <button type="button">删除</button>
      </ReactPopConfirmNamed>
    );
    await act(async () => {
      container.querySelector(".wui-popconfirm__trigger").click();
    });
    await act(async () => {
      fireEvent.keyDown(document, { key: "Escape" });
    });
    expect(container.querySelector(".wui-popconfirm__bubble")).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("React PopConfirm closes when clicking outside", async () => {
    const { container } = render(
      <ReactPopConfirmNamed title="删除">
        <button type="button">删除</button>
      </ReactPopConfirmNamed>
    );
    await act(async () => {
      container.querySelector(".wui-popconfirm__trigger").click();
    });
    expect(container.querySelector(".wui-popconfirm__bubble")).not.toBeNull();
    await act(async () => {
      fireEvent.mouseDown(document.body);
    });
    expect(container.querySelector(".wui-popconfirm__bubble")).toBeNull();
  });

  it("React PopConfirm applies the placement modifier and the custom button labels", async () => {
    const { container } = render(
      <ReactPopConfirmNamed title="删除" placement="right" okText="好" cancelText="算了">
        <button type="button">删除</button>
      </ReactPopConfirmNamed>
    );
    const root = container.querySelector(".wui-popconfirm");
    expect(root).toHaveClass("wui-popconfirm--right");
    await act(async () => {
      root.querySelector(".wui-popconfirm__trigger").click();
    });
    const bubble = container.querySelector(".wui-popconfirm__bubble");
    expect(within(bubble).getByRole("button", { name: "好" })).toBeTruthy();
    expect(within(bubble).getByRole("button", { name: "算了" })).toBeTruthy();
  });

  it("React PopConfirm does not open when disabled", async () => {
    const { container } = render(
      <ReactPopConfirmNamed title="删除" disabled>
        <button type="button">删除</button>
      </ReactPopConfirmNamed>
    );
    const trigger = container.querySelector(".wui-popconfirm__trigger");
    await act(async () => {
      trigger.click();
    });
    expect(container.querySelector(".wui-popconfirm__bubble")).toBeNull();
  });

  it("Vue PopConfirm opens, confirms and cancels", async () => {
    const confirm = vi.fn();
    const cancel = vi.fn();
    const { host } = await mountVue(() =>
      h(VuePopConfirm, { title: "删除", description: "不可恢复", onConfirm: confirm, onCancel: cancel }, {
        default: () => [h("button", "删除")],
      })
    );
    await act(async () => {
      host.querySelector(".wui-popconfirm__trigger").click();
    });
    await flush();
    const bubble = host.querySelector(".wui-popconfirm__bubble");
    expect(bubble.getAttribute("role")).toBe("dialog");
    expect(bubble.querySelector(".wui-popconfirm__title").textContent).toBe("删除");
    await act(async () => {
      bubble.querySelector(".wui-popconfirm__btn--primary").click();
    });
    await flush();
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(host.querySelector(".wui-popconfirm__bubble")).toBeNull();

    await act(async () => {
      host.querySelector(".wui-popconfirm__trigger").click();
    });
    await flush();
    await act(async () => {
      host.querySelector(".wui-popconfirm__btn:not(.wui-popconfirm__btn--primary)").click();
    });
    await flush();
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it("Vue PopConfirm applies the placement modifier and closes on Escape", async () => {
    const { host } = await mountVue(() =>
      h(VuePopConfirm, { title: "删除", placement: "bottom" }, { default: () => [h("button", "删除")] })
    );
    expect(host.querySelector(".wui-popconfirm")).toHaveClass("wui-popconfirm--bottom");
    await act(async () => {
      host.querySelector(".wui-popconfirm__trigger").click();
    });
    await flush();
    expect(host.querySelector(".wui-popconfirm__bubble")).not.toBeNull();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    await flush();
    expect(host.querySelector(".wui-popconfirm__bubble")).toBeNull();
  });
});
