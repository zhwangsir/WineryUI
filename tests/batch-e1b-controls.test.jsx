import { act, useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createApp, h, nextTick, ref } from "vue";

import { Slider as ReactSlider } from "../components/react/slider.jsx";
import { Rate as ReactRate } from "../components/react/rate.jsx";
import ReactTooltip, { Tooltip as ReactTooltipNamed } from "../components/react/tooltip.jsx";
import { Popover as ReactPopover } from "../components/react/popover.jsx";
import ReactDropdown, { Dropdown as ReactDropdownNamed } from "../components/react/dropdown.jsx";
import ReactAlert, { Alert as ReactAlertNamed } from "../components/react/alert.jsx";

import VueSlider from "../components/vue/slider.vue";
import VueRate from "../components/vue/rate.vue";
import VueTooltip from "../components/vue/tooltip.vue";
import VuePopover from "../components/vue/popover.vue";
import VueDropdown from "../components/vue/dropdown.vue";
import VueAlert from "../components/vue/alert.vue";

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

function mockRect(element, rect) {
  return vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    toJSON: () => ({}),
    ...rect,
  });
}

const dropdownOptions = [
  { value: "a", label: "苹果" },
  { value: "b", label: "香蕉", disabled: true },
  { value: "c", label: "樱桃" },
];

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
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Slider (React + Vue)", () => {
  it("React Slider 键盘方向键 / Home / End / PageUp / PageDown 按 step 对齐并夹取边界", () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactSlider defaultValue={7} min={0} max={50} step={5} onChange={onChange} aria-label="音量" />
    );
    const thumb = screen.getByRole("slider", { name: "音量" });
    expect(thumb).toHaveAttribute("aria-valuenow", "7");
    expect(thumb).toHaveAttribute("aria-valuemin", "0");
    expect(thumb).toHaveAttribute("aria-valuemax", "50");

    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith(10);
    expect(thumb).toHaveAttribute("aria-valuenow", "10");
    expect(container.querySelector(".wui-slider__fill").style.width).toBe("20%");

    fireEvent.keyDown(thumb, { key: "PageUp" });
    expect(onChange).toHaveBeenLastCalledWith(50);
    fireEvent.keyDown(thumb, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith(50);

    fireEvent.keyDown(thumb, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith(0);
    fireEvent.keyDown(thumb, { key: "PageDown" });
    expect(onChange).toHaveBeenLastCalledWith(0);
    fireEvent.keyDown(thumb, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith(0);

    fireEvent.keyDown(thumb, { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith(50);
    fireEvent.keyDown(thumb, { key: "a" });
    expect(onChange).toHaveBeenCalledTimes(7);
  });

  it("React Slider 轨道按下与 document 拖拽更新数值，松开后停止，禁用态忽略指针与键盘", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <ReactSlider defaultValue={0} min={0} max={100} step={10} onChange={onChange} />
    );
    const track = container.querySelector(".wui-slider__track");
    mockRect(track, { left: 0, width: 200, right: 200, height: 6 });

    fireEvent.mouseDown(track, { clientX: 80 });
    expect(onChange).toHaveBeenLastCalledWith(40);
    fireEvent.mouseMove(document, { clientX: 150 });
    expect(onChange).toHaveBeenLastCalledWith(80);
    expect(container.querySelector(".wui-slider__thumb")).toHaveStyle({ left: "80%" });

    fireEvent.mouseUp(document);
    fireEvent.mouseMove(document, { clientX: 200 });
    expect(onChange).toHaveBeenCalledTimes(2);

    rerender(<ReactSlider value={20} disabled onChange={onChange} />);
    const thumb = screen.getByRole("slider");
    expect(container.firstElementChild).toHaveClass("wui-slider--disabled");
    expect(thumb).toHaveAttribute("aria-disabled", "true");
    expect(thumb).toHaveAttribute("tabindex", "-1");
    fireEvent.mouseDown(track, { clientX: 180 });
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("React Slider 受控模式下只回调 onChange，不自行改写显示值", () => {
    const onChange = vi.fn();
    render(<ReactSlider value={30} min={0} max={100} step={5} onChange={onChange} />);
    const thumb = screen.getByRole("slider");
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith(35);
    expect(thumb).toHaveAttribute("aria-valuenow", "30");
  });

  it("Vue Slider 键盘与指针拖拽同时派发 update:modelValue 与 change", async () => {
    const updates = [];
    const changes = [];
    const { host } = await mountVue(() =>
      h(VueSlider, {
        defaultValue: 7,
        min: 0,
        max: 50,
        step: 5,
        "aria-label": "音量",
        "onUpdate:modelValue": (v) => updates.push(v),
        onChange: (v) => changes.push(v),
      })
    );
    const root = host.querySelector(".wui-slider");
    const thumb = host.querySelector('[role="slider"]');
    const track = host.querySelector(".wui-slider__track");
    expect(root).not.toHaveAttribute("aria-label");
    expect(thumb).toHaveAttribute("aria-label", "音量");

    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    await flush();
    expect(updates).toEqual([10]);
    expect(changes).toEqual([10]);
    expect(thumb).toHaveAttribute("aria-valuenow", "10");

    mockRect(track, { left: 0, width: 200, right: 200, height: 6 });
    fireEvent.mouseDown(track, { clientX: 100 });
    await flush();
    fireEvent.mouseMove(document, { clientX: 180 });
    await flush();
    fireEvent.mouseUp(document);
    expect(updates).toEqual([10, 25, 45]);
    expect(changes).toEqual([10, 25, 45]);
  });

  it("Vue Slider 禁用态忽略键盘与指针，不派发任何事件", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueSlider, {
        modelValue: 20,
        disabled: true,
        "onUpdate:modelValue": onUpdate,
        onChange,
      })
    );
    const thumb = host.querySelector('[role="slider"]');
    expect(thumb).toHaveAttribute("aria-disabled", "true");
    expect(thumb).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    fireEvent.mouseDown(host.querySelector(".wui-slider__track"), { clientX: 100 });
    fireEvent.mouseMove(document, { clientX: 150 });
    await flush();
    expect(onUpdate).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("Rate (React + Vue)", () => {
  it("React Rate 点击星星提交分值，allowHalf 按指针左右半区预览半星并在移出后恢复", () => {
    const onChange = vi.fn();
    render(<ReactRate defaultValue={0} allowHalf onChange={onChange} />);
    const stars = screen.getAllByRole("radio");
    expect(stars).toHaveLength(5);
    expect(stars[0]).toHaveAttribute("tabindex", "0");
    stars.forEach((star) => expect(star).toHaveAttribute("aria-checked", "false"));

    mockRect(stars[2], { left: 100, width: 20 });
    fireEvent.mouseMove(stars[2], { clientX: 104 });
    expect(stars[0]).toHaveClass("wui-rate__star--active");
    expect(stars[1]).toHaveClass("wui-rate__star--active");
    expect(stars[2]).toHaveClass("wui-rate__star--half");
    expect(stars[2]).not.toHaveClass("wui-rate__star--active");

    fireEvent.mouseLeave(stars[2]);
    expect(stars[2]).not.toHaveClass("wui-rate__star--half");
    expect(stars[0]).not.toHaveClass("wui-rate__star--active");

    fireEvent.click(stars[2], { clientX: 104 });
    expect(onChange).toHaveBeenLastCalledWith(2.5);
    expect(stars[2]).toHaveClass("wui-rate__star--half");
    expect(stars[2]).toHaveAttribute("tabindex", "0");
    expect(stars[0]).toHaveAttribute("tabindex", "-1");

    mockRect(stars[3], { left: 140, width: 20 });
    fireEvent.click(stars[3], { clientX: 158 });
    expect(onChange).toHaveBeenLastCalledWith(4);
    expect(stars[3]).toHaveClass("wui-rate__star--active");
    expect(stars[3]).toHaveAttribute("aria-checked", "true");

    // 与 Vue change 语义对齐：重复提交相同分值不触发 onChange。
    fireEvent.click(stars[3], { clientX: 158 });
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("React Rate 键盘方向键 / Home / End 调节分值并移动焦点", () => {
    const onChange = vi.fn();
    render(<ReactRate defaultValue={2} onChange={onChange} />);
    const stars = screen.getAllByRole("radio");
    expect(stars[1]).toHaveAttribute("aria-checked", "true");
    expect(stars[1]).toHaveAttribute("tabindex", "0");

    act(() => {
      stars[1].focus();
    });
    fireEvent.keyDown(stars[1], { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(stars[2]).toHaveFocus();

    fireEvent.keyDown(stars[2], { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith(5);
    expect(stars[4]).toHaveFocus();

    const callsAtMax = onChange.mock.calls.length;
    fireEvent.keyDown(stars[4], { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledTimes(callsAtMax);

    fireEvent.keyDown(stars[4], { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(stars[0]).toHaveFocus();
  });

  it("React Rate 禁用态按钮不可点击且不响应悬停与键盘", () => {
    const onChange = vi.fn();
    render(<ReactRate value={3} disabled onChange={onChange} />);
    const root = document.querySelector(".wui-rate");
    const stars = screen.getAllByRole("radio");
    expect(root).toHaveClass("wui-rate--disabled");
    stars.forEach((star) => expect(star).toBeDisabled());
    fireEvent.click(stars[4]);
    fireEvent.mouseEnter(stars[4]);
    fireEvent.keyDown(stars[2], { key: "ArrowRight" });
    expect(onChange).not.toHaveBeenCalled();
    expect(stars[2]).toHaveClass("wui-rate__star--active");
  });

  it("Vue Rate 受控模式下 update:modelValue 每次都派发，change 仅在值变化时派发", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueRate, {
        modelValue: 2,
        "onUpdate:modelValue": onUpdate,
        onChange,
      })
    );
    const stars = host.querySelectorAll('[role="radio"]');
    expect(stars[1]).toHaveAttribute("aria-checked", "true");

    fireEvent.click(stars[1]);
    await flush();
    expect(onUpdate).toHaveBeenCalledWith(2);
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(stars[3]);
    await flush();
    expect(onUpdate).toHaveBeenLastCalledWith(4);
    expect(onChange).toHaveBeenLastCalledWith(4);
    expect(stars[1]).toHaveAttribute("aria-checked", "true");
  });

  it("Vue Rate 半星键盘步进（Home=0.5、步长 0.5）与禁用态", async () => {
    const onUpdate = vi.fn();
    const { host, unmount } = await mountVue(() =>
      h(VueRate, { defaultValue: 0, allowHalf: true, "onUpdate:modelValue": onUpdate })
    );
    let stars = host.querySelectorAll('[role="radio"]');
    fireEvent.keyDown(stars[0], { key: "Home" });
    await flush();
    expect(onUpdate).toHaveBeenLastCalledWith(0.5);
    expect(stars[0]).toHaveClass("wui-rate__star--half");

    fireEvent.keyDown(stars[0], { key: "ArrowRight" });
    await flush();
    expect(onUpdate).toHaveBeenLastCalledWith(1);

    fireEvent.keyDown(stars[0], { key: "End" });
    await flush();
    expect(onUpdate).toHaveBeenLastCalledWith(5);
    expect(stars[4]).toHaveFocus();

    unmount();
    const onDisabledUpdate = vi.fn();
    const disabled = await mountVue(() =>
      h(VueRate, { modelValue: 2, disabled: true, "onUpdate:modelValue": onDisabledUpdate })
    );
    stars = disabled.host.querySelectorAll('[role="radio"]');
    fireEvent.click(stars[4]);
    fireEvent.keyDown(stars[1], { key: "ArrowRight" });
    await flush();
    expect(onDisabledUpdate).not.toHaveBeenCalled();
  });
});

describe("Tooltip (React + Vue)", () => {
  it("React Tooltip 悬停展开、移出后经退场动画移除，焦点进入/离开同样触发", async () => {
    const { container } = render(
      <ReactTooltipNamed content="提示文字">
        <button type="button">悬停我</button>
      </ReactTooltipNamed>
    );
    const root = container.querySelector(".wui-tooltip");
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.mouseEnter(root);
    const tip = screen.getByRole("tooltip");
    expect(tip).toHaveTextContent("提示文字");
    expect(tip.querySelector(".wui-tooltip__arrow")).not.toBeNull();

    fireEvent.mouseLeave(root);
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());

    const button = screen.getByRole("button", { name: "悬停我" });
    fireEvent.focus(button);
    expect(screen.getByRole("tooltip")).toHaveTextContent("提示文字");
    fireEvent.blur(button);
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("React Tooltip composes external handlers and closes on Escape", async () => {
    const onMouseEnter = vi.fn();
    const onMouseLeave = vi.fn();
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <ReactTooltip
        content="提示"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        data-testid="tip"
      >
        <button type="button">触发</button>
      </ReactTooltip>
    );
    const root = screen.getByTestId("tip");
    const button = screen.getByRole("button", { name: "触发" });
    fireEvent.mouseEnter(root);
    expect(onMouseEnter).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    fireEvent.keyDown(root, { key: "Escape" });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    fireEvent.focus(button);
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    fireEvent.blur(button);
    expect(onBlur).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    fireEvent.mouseEnter(root);
    fireEvent.mouseLeave(root);
    expect(onMouseLeave).toHaveBeenCalledTimes(1);
  });

  it("React Tooltip links trigger via aria-describedby, merges existing ids, and supports placement", async () => {
    expect(ReactTooltip).toBe(ReactTooltipNamed);
    const { rerender } = render(
      <ReactTooltip content="帮助">
        <button type="button" aria-label="帮助按钮" aria-describedby="external-hint">?</button>
      </ReactTooltip>
    );
    const button = screen.getByRole("button", { name: "帮助按钮" });
    expect(button).toHaveAttribute("aria-describedby", "external-hint");
    fireEvent.mouseEnter(document.querySelector(".wui-tooltip"));
    const tip = screen.getByRole("tooltip");
    expect(tip).toHaveClass("wui-tooltip__content--top");
    expect(tip.id).not.toBe("");
    expect(button).toHaveAttribute("aria-describedby", "external-hint " + tip.id);
    expect(tip.querySelector(".wui-tooltip__arrow")).not.toBeNull();
    fireEvent.mouseLeave(document.querySelector(".wui-tooltip"));
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    expect(button).toHaveAttribute("aria-describedby", "external-hint");

    rerender(
      <ReactTooltip content="帮助" placement="bottom">
        <button type="button" aria-label="帮助按钮">?</button>
      </ReactTooltip>
    );
    fireEvent.mouseEnter(document.querySelector(".wui-tooltip"));
    const bottomTip = screen.getByRole("tooltip");
    expect(bottomTip).toHaveClass("wui-tooltip__content--bottom");
    expect(bottomTip.style.transformOrigin).toBe("top center");
  });

  it("Vue Tooltip 内容节点始终常驻 DOM，由 CSS hover / focus-within 控制显隐", async () => {
    const { host } = await mountVue(() =>
      h(
        VueTooltip,
        { content: "常驻提示", class: "extra", "data-tip": "1" },
        { default: () => h("button", { type: "button" }, "触发") }
      )
    );
    const root = host.querySelector(".wui-tooltip");
    const tip = root.querySelector('[role="tooltip"]');
    expect(root).toHaveClass("extra");
    expect(root).toHaveAttribute("data-tip", "1");
    expect(tip).not.toBeNull();
    expect(tip).toHaveTextContent("常驻提示");
    expect(tip.querySelector(".wui-tooltip__arrow")).not.toBeNull();
  });

  it("Vue Tooltip 不支持内容插槽或富文本 HTML，content 按纯文本插值", async () => {
    const { host } = await mountVue(() =>
      h(
        VueTooltip,
        { content: "<b>加粗</b>" },
        {
          default: () => h("span", "触发"),
          content: () => h("i", "不应渲染的插槽"),
        }
      )
    );
    const tip = host.querySelector('[role="tooltip"]');
    expect(tip.querySelector("b")).toBeNull();
    expect(tip.querySelector("i")).toBeNull();
    expect(tip.textContent).toContain("<b>加粗</b>");
    expect(host.querySelector("button")).toBeNull();
  });
});

describe("Popover (React + Vue)", () => {
  it("React Popover 点击展开，Escape 与外部 mousedown 关闭，关闭态移除 aria-controls", () => {
    render(
      <ReactPopover content={<div>详情内容</div>} placement="top">
        <span>打开气泡</span>
      </ReactPopover>
    );
    const trigger = screen.getByRole("button", { name: "打开气泡" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveAttribute("aria-controls");
    expect(document.querySelector(".wui-popover__content")).toBeNull();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const content = document.querySelector(".wui-popover__content");
    expect(content).toHaveClass("wui-popover__content--top");
    expect(content).toHaveAttribute("role", "tooltip");
    expect(trigger).toHaveAttribute("aria-controls", content.id);
    expect(content).toHaveTextContent("详情内容");

    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveAttribute("aria-controls");
    expect(document.querySelector(".wui-popover__content")).toBeNull();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.mouseDown(document.body);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("React Popover 非原生触发器支持 Enter/Space 切换，内嵌原生控件不重复切换", () => {
    const { rerender } = render(
      <ReactPopover content="文本内容">
        <span>文本触发</span>
      </ReactPopover>
    );
    const trigger = screen.getByRole("button", { name: "文本触发" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(trigger, { key: " " });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    rerender(
      <ReactPopover content="文本内容">
        <button type="button">内嵌按钮</button>
      </ReactPopover>
    );
    const outer = document.querySelector(".wui-popover__trigger");
    const innerButton = outer.querySelector("button");
    fireEvent.keyDown(innerButton, { key: "Enter" });
    expect(outer).toHaveAttribute("aria-expanded", "false");
    expect(screen.getAllByRole("button", { name: "内嵌按钮" })).toHaveLength(2);
  });

  it("React Popover hover 模式由根节点悬停控制，受控 open 模式下仅回调 onOpenChange", () => {
    const onOpenChange = vi.fn();
    const { container, rerender } = render(
      <ReactPopover trigger="hover" content="悬停内容" onOpenChange={onOpenChange}>
        <span>悬停触发</span>
      </ReactPopover>
    );
    const root = container.querySelector(".wui-popover");
    const trigger = screen.getByRole("button", { name: "悬停触发" });
    fireEvent.mouseEnter(root);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.mouseLeave(root);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    rerender(
      <ReactPopover open={false} content="受控内容" onOpenChange={onOpenChange}>
        <span>受控触发</span>
      </ReactPopover>
    );
    const controlledTrigger = screen.getByRole("button", { name: "受控触发" });
    fireEvent.click(controlledTrigger);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(controlledTrigger).toHaveAttribute("aria-expanded", "false");

    rerender(
      <ReactPopover open={true} content="受控内容" onOpenChange={onOpenChange}>
        <span>受控触发</span>
      </ReactPopover>
    );
    expect(controlledTrigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.mouseDown(document.body);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(controlledTrigger).toHaveAttribute("aria-expanded", "true");
  });

  it("Vue Popover 点击 / Escape / 外部点击切换开合，content 插槽优先于 content 文本属性", async () => {
    const onUpdateOpen = vi.fn();
    const onOpenChange = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VuePopover,
        {
          content: "文本内容",
          placement: "right",
          "onUpdate:open": onUpdateOpen,
          onOpenChange,
        },
        {
          default: () => h("span", "触发"),
          content: () => h("strong", { class: "custom-content" }, "插槽内容"),
        }
      )
    );
    const trigger = host.querySelector(".wui-popover__trigger");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveAttribute("aria-controls");

    fireEvent.click(trigger);
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(onUpdateOpen).toHaveBeenLastCalledWith(true);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    const content = host.querySelector(".wui-popover__content");
    expect(content).toHaveClass("wui-popover__content--right");
    expect(content.querySelector(".custom-content")).toHaveTextContent("插槽内容");
    expect(trigger).toHaveAttribute("aria-controls", content.id);

    fireEvent.keyDown(trigger, { key: "Escape" });
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    fireEvent.click(trigger);
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.mouseDown(document.body);
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("Vue Popover hover 触发模式在根节点 mouseenter / mouseleave 时开合", async () => {
    const onOpenChange = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VuePopover,
        { trigger: "hover", content: "悬停内容", onOpenChange },
        { default: () => h("span", "悬停触发") }
      )
    );
    const root = host.querySelector(".wui-popover");
    const trigger = host.querySelector(".wui-popover__trigger");
    fireEvent.mouseEnter(root);
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(host.querySelector(".wui-popover__content")).toHaveTextContent("悬停内容");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    fireEvent.mouseLeave(root);
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});

describe("Dropdown (React + Vue)", () => {
  it("React Dropdown 点击展开，键盘跳过禁用项，Enter 选中并恢复触发器焦点", () => {
    const onChange = vi.fn();
    render(<ReactDropdownNamed options={dropdownOptions} onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: "下拉选择" });
    expect(trigger).toHaveAttribute("aria-haspopup", "listbox");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveAttribute("role", "combobox");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const menuId = trigger.getAttribute("aria-controls");
    expect(document.getElementById(menuId)).toHaveAttribute("role", "listbox");
    expect(trigger).toHaveAttribute("aria-activedescendant", menuId + "-option-0");

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(trigger).toHaveAttribute("aria-activedescendant", menuId + "-option-2");
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(trigger).toHaveAttribute("aria-activedescendant", menuId + "-option-2");
    fireEvent.keyDown(trigger, { key: "Home" });
    expect(trigger).toHaveAttribute("aria-activedescendant", menuId + "-option-0");
    fireEvent.keyDown(trigger, { key: "End" });
    expect(trigger).toHaveAttribute("aria-activedescendant", menuId + "-option-2");

    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("c");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveAttribute("aria-activedescendant");
    expect(trigger).toHaveFocus();
  });

  it("React Dropdown 外部 mousedown 不抢焦点地关闭，Escape 关闭并恢复焦点，禁用项点击无效", () => {
    const onChange = vi.fn();
    const outside = document.createElement("button");
    document.body.append(outside);
    try {
      render(<ReactDropdown options={dropdownOptions} onChange={onChange} />);
      const trigger = screen.getByRole("button", { name: "下拉选择" });
      fireEvent.keyDown(trigger, { key: "ArrowUp" });
      const menuId = trigger.getAttribute("aria-controls");
      expect(trigger).toHaveAttribute("aria-activedescendant", menuId + "-option-2");

      fireEvent.click(document.getElementById(menuId + "-option-1"));
      expect(onChange).not.toHaveBeenCalled();
      expect(trigger).toHaveAttribute("aria-expanded", "true");

      fireEvent.mouseDown(document.body);
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      expect(onChange).not.toHaveBeenCalled();

      trigger.focus();
      fireEvent.keyDown(trigger, { key: "End" });
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      fireEvent.keyDown(trigger, { key: "Escape" });
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      expect(trigger).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
    } finally {
      outside.remove();
    }
  });

  it("React Dropdown 非法 placement 回退 bottomLeft，size 与 disabled 映射到根类", () => {
    const { container, rerender } = render(
      <ReactDropdown options={dropdownOptions} placement="center" size="large" className="mine" />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-dropdown", "wui-dropdown--bottomLeft", "wui-dropdown--large", "mine");
    expect(ReactDropdown).toBe(ReactDropdownNamed);

    rerender(<ReactDropdown options={dropdownOptions} disabled />);
    const trigger = screen.getByRole("button", { name: "下拉选择" });
    expect(root).toHaveClass("wui-dropdown--disabled");
    expect(trigger).toBeDisabled();
    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("Vue Dropdown 键盘与点击选项派发 update:modelValue 和 change 并关闭菜单", async () => {
    const onUpdate = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueDropdown, {
        options: dropdownOptions,
        "onUpdate:modelValue": onUpdate,
        onChange,
      })
    );
    const trigger = host.querySelector(".wui-dropdown__trigger");
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const menuId = trigger.getAttribute("aria-controls");
    expect(trigger).toHaveAttribute("aria-activedescendant", menuId + "-option-0");

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    await flush();
    expect(trigger).toHaveAttribute("aria-activedescendant", menuId + "-option-2");

    fireEvent.keyDown(trigger, { key: "Enter" });
    await flush();
    expect(onUpdate).toHaveBeenLastCalledWith("c");
    expect(onChange).toHaveBeenLastCalledWith("c");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(document.getElementById(menuId + "-option-0"));
    await flush();
    expect(onUpdate).toHaveBeenLastCalledWith("a");
    expect(onChange).toHaveBeenLastCalledWith("a");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("Vue Dropdown 禁用态不展开，外部 mousedown 关闭且不派发值变化", async () => {
    const onChange = vi.fn();
    const { host: disabledHost } = await mountVue(() =>
      h(VueDropdown, { options: dropdownOptions, disabled: true, onChange })
    );
    const disabledTrigger = disabledHost.querySelector(".wui-dropdown__trigger");
    expect(disabledTrigger).toBeDisabled();
    fireEvent.keyDown(disabledTrigger, { key: "ArrowDown" });
    fireEvent.keyDown(disabledTrigger, { key: "Enter" });
    await flush();
    expect(disabledTrigger).toHaveAttribute("aria-expanded", "false");

    // toggle() 自身有 disabled 守卫：即使程序化派发 click 也不会展开。
    fireEvent.click(disabledTrigger);
    await flush();
    expect(disabledTrigger).toHaveAttribute("aria-expanded", "false");

    const { host } = await mountVue(() =>
      h(VueDropdown, { options: dropdownOptions, placement: "topRight", onChange })
    );
    const root = host.querySelector(".wui-dropdown");
    expect(root).toHaveClass("wui-dropdown--topRight");
    const trigger = host.querySelector(".wui-dropdown__trigger");
    fireEvent.click(trigger);
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.mouseDown(document.body);
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("Alert (React + Vue)", () => {
  it("React Alert danger 输出 role=alert，其余变体输出 role=status，error 归一为 danger，标题与正文按条件渲染", () => {
    const { container, rerender } = render(<ReactAlertNamed title="提示标题">正文内容</ReactAlertNamed>);
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-alert");
    expect(root).not.toHaveClass("wui-alert--info");
    expect(root).toHaveAttribute("role", "status");
    expect(root.querySelector(".wui-alert__title")).toHaveTextContent("提示标题");
    expect(root.querySelector(".wui-alert__desc")).toHaveTextContent("正文内容");

    for (const variant of ["success", "warning"]) {
      rerender(<ReactAlert variant={variant} title="标题">内容</ReactAlert>);
      expect(root).toHaveClass("wui-alert--" + variant);
      expect(root).toHaveAttribute("role", "status");
    }

    rerender(<ReactAlert variant="danger" title="错误">危险内容</ReactAlert>);
    expect(root).toHaveClass("wui-alert--danger");
    expect(root).toHaveAttribute("role", "alert");

    rerender(<ReactAlert variant="error" title="错误">危险内容</ReactAlert>);
    expect(root).toHaveClass("wui-alert--danger");
    expect(root).not.toHaveClass("wui-alert--error");
    expect(root).toHaveAttribute("role", "alert");

    rerender(<ReactAlert />);
    expect(root.querySelector(".wui-alert__title")).toBeNull();
    expect(root.querySelector(".wui-alert__desc")).toBeNull();
  });

  it("React Alert closable 渲染关闭按钮并回调 onClose，不自动卸载；透传 rest 与 className", () => {
    const onClose = vi.fn();
    const { container } = render(
      <ReactAlert
        variant="warning"
        title="可关闭"
        closable
        onClose={onClose}
        id="alert-1"
        className="extra"
        data-testid="alert"
      >
        正文
      </ReactAlert>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-alert", "wui-alert--warning", "wui-alert--dismissible", "extra");
    expect(root).toHaveAttribute("id", "alert-1");
    expect(root).toHaveAttribute("data-testid", "alert");
    const close = screen.getByRole("button", { name: "关闭" });
    expect(close).toHaveClass("wui-alert__close");
    expect(close).toHaveAttribute("type", "button");
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose.mock.calls[0][0].target).toBe(close);
    expect(container.querySelector(".wui-alert")).toBe(root);
  });

  it("React Alert 默认不渲染关闭按钮，调用方可通过 children 组合自定义按钮并移除告警", () => {
    const plainView = render(<ReactAlert title="Heads Up">没有关闭按钮</ReactAlert>);
    expect(plainView.container.querySelector("button")).toBeNull();
    expect(plainView.container.querySelector(".wui-alert__close")).toBeNull();
    expect(plainView.container.firstElementChild).not.toHaveClass("wui-alert--dismissible");
    plainView.unmount();

    function Demo() {
      const [open, setOpen] = useState(true);
      return open ? (
        <ReactAlert title="可关闭通知">
          <span>操作已完成</span>
          <button type="button" onClick={() => setOpen(false)}>关闭通知</button>
        </ReactAlert>
      ) : null;
    }
    render(<Demo />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "关闭通知" }));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("Vue Alert 支持 description、默认插槽与 closable 关闭事件，error 归一为 danger 并透传 $attrs", async () => {
    const onClose = vi.fn();
    const { host } = await mountVue(() =>
      h(VueAlert, {
        variant: "error",
        title: "注意",
        description: "属性描述",
        closable: true,
        onClose,
        id: "vue-alert",
        class: "custom-alert",
        "data-x": "1",
      })
    );
    const root = host.querySelector(".wui-alert");
    expect(root).toHaveClass("wui-alert", "wui-alert--danger", "wui-alert--dismissible", "custom-alert");
    expect(root).not.toHaveClass("wui-alert--error");
    expect(root).toHaveAttribute("role", "alert");
    expect(root).toHaveAttribute("id", "vue-alert");
    expect(root).toHaveAttribute("data-x", "1");
    expect(root.querySelector(".wui-alert__title")).toHaveTextContent("注意");
    expect(root.querySelector(".wui-alert__desc")).toHaveTextContent("属性描述");
    const close = root.querySelector(".wui-alert__close");
    expect(close).not.toBeNull();
    expect(close).toHaveAttribute("type", "button");
    await act(async () => {
      close.click();
      await nextTick();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose.mock.calls[0][0]).toBeInstanceOf(MouseEvent);
    expect(host.querySelector(".wui-alert")).toBe(root);
  });

  it("Vue Alert 默认无关闭按钮，插槽优先于 description，调用方可经插槽组合关闭按钮", async () => {
    const { host } = await mountVue(() =>
      h(VueAlert, { variant: "warning", title: "警告", description: "属性描述" })
    );
    const root = host.querySelector(".wui-alert");
    expect(root).toHaveClass("wui-alert--warning");
    expect(root).toHaveAttribute("role", "status");
    expect(root.querySelector(".wui-alert__desc")).toHaveTextContent("属性描述");
    expect(root.querySelector("button")).toBeNull();
    expect(root).not.toHaveClass("wui-alert--dismissible");

    const slotted = await mountVue(() =>
      h(
        VueAlert,
        { variant: "danger", description: "会被插槽覆盖" },
        { default: () => h("em", { class: "slot-desc" }, "插槽正文") }
      )
    );
    const slottedRoot = slotted.host.querySelector(".wui-alert");
    expect(slottedRoot).toHaveAttribute("role", "alert");
    expect(slottedRoot.querySelector(".wui-alert__desc .slot-desc")).toHaveTextContent("插槽正文");
    expect(slottedRoot.textContent).not.toContain("会被插槽覆盖");
  });
});
