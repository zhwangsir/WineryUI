import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useEffect, useState } from "react";
import { createApp, h, nextTick, reactive } from "vue";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { Carousel as ReactCarousel } from "../components/react/carousel.jsx";
import { Collapse as ReactCollapse } from "../components/react/collapse.jsx";
import { Drawer as ReactDrawer } from "../components/react/drawer.jsx";
import { Dropdown as ReactDropdown } from "../components/react/dropdown.jsx";
import { Pagination as ReactPagination } from "../components/react/pagination.jsx";
import VueCarousel from "../components/vue/carousel.vue";
import VueCollapse from "../components/vue/collapse.vue";
import VueDrawer from "../components/vue/drawer.vue";
import VueDropdown from "../components/vue/dropdown.vue";
import VuePagination from "../components/vue/pagination.vue";

// Real components on both frameworks; no component mocks.
// test | input trace | unique old fault
// 1 | stylesheet read | base classes undefined (bare markup)
// 2 | carousel arrow/keys/hover | no navigation, no pause, no aria-current
// 3 | carousel out-of-range index | unbounded current index
// 4 | collapse two branches | accordion and multi-open identical
// 5 | drawer open/close | no focus trap, no scroll lock, no focus restore
// 6 | dropdown keys | menu items not keyboard reachable
// 7 | pagination render | page buttons, ellipsis and page size missing
// DOM/JSDOM assertions are not a real-browser Tab or screen-reader validation.
const read = (relative) => readFileSync(resolve(process.cwd(), relative), "utf8");
const cssSources = {
  carousel: read("components/css/carousel.css"),
  collapse: read("components/css/collapse.css"),
  drawer: read("components/css/drawer.css"),
  dropdown: read("components/css/dropdown.css"),
  pagination: read("components/css/pagination.css"),
};
const vueSources = {
  carousel: read("components/vue/carousel.vue"),
  collapse: read("components/vue/collapse.vue"),
  drawer: read("components/vue/drawer.vue"),
  dropdown: read("components/vue/dropdown.vue"),
  pagination: read("components/vue/pagination.vue"),
};

const REQUIRED_SELECTORS = {
  carousel: [".wui-carousel", ".wui-carousel__viewport", ".wui-carousel__indicators", ".wui-carousel__item"],
  collapse: [".wui-collapse", ".wui-collapse__header", ".wui-collapse__content"],
  drawer: [".wui-drawer", ".wui-drawer__overlay", ".wui-drawer__title", ".wui-drawer__body"],
  dropdown: [".wui-dropdown", ".wui-dropdown__trigger", ".wui-dropdown__caret", ".wui-dropdown__menu"],
  pagination: [".wui-pagination", ".wui-pagination__prev", ".wui-pagination__current", ".wui-pagination__next"],
};

const vueApps = [];
const looseNodes = [];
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
  return {
    host,
    unmount: () => {
      vueApps.splice(vueApps.indexOf(unmount), 1);
      unmount();
    },
  };
}

function externalButton(text) {
  const button = document.createElement("button");
  button.textContent = text;
  document.body.append(button);
  looseNodes.push(button);
  return button;
}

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
  vueApps.splice(0).reverse().forEach((unmount) => unmount());
  looseNodes.splice(0).forEach((node) => node.remove());
  vi.unstubAllGlobals();
});

describe("Batch 4 stylesheet contract", () => {
  it("defines every base class that the components render", () => {
    for (const [name, selectors] of Object.entries(REQUIRED_SELECTORS)) {
      for (const selector of selectors) {
        const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const flattened = cssSources[name].replace(/\s+/g, " ");
        const defined = new RegExp(escaped + "(?![\\w-])[^\\{]*\\{").test(flattened);
        expect(defined, `${name}.css must define ${selector}`).toBe(true);
      }
    }
  });

  it("gives the carousel viewport a height and absolutely positions the slides", () => {
    expect(cssSources.carousel).toMatch(/\.wui-carousel__viewport[^{]*\{[^}]*height:/);
    expect(cssSources.carousel).toMatch(/\.wui-carousel__item[^{]*\{[^}]*position:\s*absolute/);
    expect(cssSources.carousel).toMatch(/\.wui-carousel__item[^{]*\{[^}]*inset:\s*0/);
  });

  it("shares one stylesheet between the React and the Vue implementation", () => {
    for (const name of Object.keys(cssSources)) {
      expect(vueSources[name]).toContain(`import "../css/${name}.css"`);
    }
  });
});

const carouselSlides = ["幻灯片甲", "幻灯片乙", "幻灯片丙"];
const collapseItems = [
  { key: "a", title: "标题甲", content: "内容甲" },
  { key: "b", title: "标题乙", content: "内容乙" },
  { key: "c", title: "标题丙", content: "内容丙", disabled: true },
];
const dropdownOptions = [
  { value: "a", label: "选项甲" },
  { value: "b", label: "选项乙", disabled: true },
  { value: "c", label: "选项丙" },
];

describe("React Carousel contract", () => {
  it("exposes navigation buttons, keyboard control and aria-current indicators", async () => {
    const onChange = vi.fn();
    render(<ReactCarousel slides={carouselSlides} onChange={onChange} />);
    const region = screen.getByRole("region");
    expect(region).toHaveAttribute("aria-roledescription", "轮播");
    expect(region).toHaveAttribute("aria-label", "轮播");
    expect(screen.getByRole("button", { name: "上一张" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "下一张" })).toBeInTheDocument();

    const indicators = screen.getAllByRole("button", { name: /^第 \d 张$/ });
    expect(indicators).toHaveLength(3);
    expect(indicators[0]).toHaveAttribute("aria-current", "true");
    expect(indicators[1]).not.toHaveAttribute("aria-current");

    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith(1);
    expect(screen.getAllByRole("button", { name: /^第 \d 张$/ })[1]).toHaveAttribute("aria-current", "true");
    await waitFor(() => expect(screen.getByText("幻灯片乙")).toBeInTheDocument());

    fireEvent.keyDown(region, { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith(2);
    await waitFor(() => expect(screen.getByText("幻灯片丙")).toBeInTheDocument());

    fireEvent.keyDown(region, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith(0);
    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith(2);
  });

  it("clamps an out-of-range current index and stops the arrows at the edges without loop", () => {
    const { container } = render(<ReactCarousel slides={carouselSlides} current={99} loop={false} />);
    const indicators = screen.getAllByRole("button", { name: /^第 \d 张$/ });
    expect(indicators[2]).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("button", { name: "下一张" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "上一张" })).not.toBeDisabled();
    expect(container.querySelector(".wui-carousel__item")).toHaveAttribute("aria-label", "3 / 3");
  });

  it("keeps a controlled carousel on the parent value until the parent commits", () => {
    const onChange = vi.fn();
    render(<ReactCarousel slides={carouselSlides} current={0} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "下一张" }));
    expect(onChange).toHaveBeenCalledWith(1);
    expect(screen.getAllByRole("button", { name: /^第 \d 张$/ })[0]).toHaveAttribute("aria-current", "true");
  });

  it("pauses autoplay while the pointer rests on the carousel", () => {
    vi.useFakeTimers();
    try {
      render(<ReactCarousel slides={carouselSlides} autoplay interval={1000} />);
      const region = screen.getByRole("region");
      const indicators = () => screen.getAllByRole("button", { name: /^第 \d 张$/ });
      indicators();
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(indicators()[1]).toHaveAttribute("aria-current", "true");
      fireEvent.mouseEnter(region);
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(indicators()[1]).toHaveAttribute("aria-current", "true");
      fireEvent.mouseLeave(region);
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(indicators()[2]).toHaveAttribute("aria-current", "true");
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("React Collapse contract", () => {
  it("keeps a single panel open in accordion mode", () => {
    const onChange = vi.fn();
    render(<ReactCollapse items={collapseItems} accordion onChange={onChange} />);
    const headers = screen.getAllByRole("button");
    fireEvent.click(headers[0]);
    expect(onChange).toHaveBeenLastCalledWith(["a"]);
    expect(headers[0]).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(headers[1]);
    expect(onChange).toHaveBeenLastCalledWith(["b"]);
    expect(headers[0]).toHaveAttribute("aria-expanded", "false");
    expect(headers[1]).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(headers[1]);
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(headers[1]).toHaveAttribute("aria-expanded", "false");
  });

  it("allows several panels to stay open when accordion is off", () => {
    const onChange = vi.fn();
    render(<ReactCollapse items={collapseItems} onChange={onChange} />);
    const headers = screen.getAllByRole("button");
    fireEvent.click(headers[0]);
    fireEvent.click(headers[1]);
    expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);
    expect(headers[0]).toHaveAttribute("aria-expanded", "true");
    expect(headers[1]).toHaveAttribute("aria-expanded", "true");
  });

  it("wires header and panel together and refuses disabled items", () => {
    const onChange = vi.fn();
    render(<ReactCollapse items={collapseItems} onChange={onChange} />);
    const headers = screen.getAllByRole("button");
    expect(headers[0]).toHaveAttribute("aria-expanded", "false");
    // 折叠态不输出指向不存在面板的 aria-controls
    expect(headers[0]).not.toHaveAttribute("aria-controls");
    expect(headers[2]).toBeDisabled();
    fireEvent.click(headers[2]);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(headers[0]);
    const panelId = headers[0].getAttribute("aria-controls");
    expect(panelId).toBeTruthy();
    const panel = document.getElementById(panelId);
    expect(panel).toHaveAttribute("role", "region");
    expect(panel).toHaveAttribute("aria-labelledby", headers[0].id);
  });

  it("honours a controlled active key array", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <ReactCollapse items={collapseItems} activeKey={["a"]} onChange={onChange} />
    );
    const headers = screen.getAllByRole("button");
    expect(headers[0]).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(headers[1]);
    expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);
    expect(headers[1]).toHaveAttribute("aria-expanded", "false");
    rerender(<ReactCollapse items={collapseItems} activeKey={["a", "b"]} onChange={onChange} />);
    expect(screen.getAllByRole("button")[1]).toHaveAttribute("aria-expanded", "true");
  });
});

describe("React Drawer contract", () => {
  it("traps focus, locks scrolling and restores the opener on close", () => {
    const opener = externalButton("打开抽屉");
    const onClose = vi.fn();
    const view = (open) => (
      <ReactDrawer open={open} title="详情" onClose={onClose}>
        <button>内容按钮</button>
      </ReactDrawer>
    );
    const { rerender } = render(view(false));
    opener.focus();
    rerender(view(true));

    const dialog = screen.getByRole("dialog", { name: "详情" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(document.body.style.overflow).toBe("hidden");
    const close = screen.getByRole("button", { name: "关闭" });
    expect(dialog.contains(document.activeElement)).toBe(true);

    close.focus();
    const inner = screen.getByRole("button", { name: "内容按钮" });
    fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
    expect(inner).toHaveFocus();
    fireEvent.keyDown(inner, { key: "Tab" });
    expect(close).toHaveFocus();

    fireEvent.keyDown(document.activeElement, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(view(false));
    expect(opener).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  it("closes from the close button and from the mask, but not from the body", () => {
    const onClose = vi.fn();
    const { container } = render(
      <ReactDrawer open title="详情" onClose={onClose}>
        <button>内容按钮</button>
      </ReactDrawer>
    );
    fireEvent.click(screen.getByRole("button", { name: "内容按钮" }));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(container.querySelector(".wui-drawer__overlay"));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "关闭" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("React Dropdown contract", () => {
  it("moves the active option with the keyboard and announces it", () => {
    const onChange = vi.fn();
    render(<ReactDropdown options={dropdownOptions} onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: "下拉选择" });
    expect(trigger).toHaveAttribute("aria-haspopup", "listbox");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    const menuId = trigger.getAttribute("aria-controls");
    expect(menuId).toBeTruthy();

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById(menuId)).toHaveAttribute("role", "listbox");
    expect(trigger).toHaveAttribute("aria-activedescendant", `${menuId}-option-0`);

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(trigger).toHaveAttribute("aria-activedescendant", `${menuId}-option-2`);
    fireEvent.keyDown(trigger, { key: "Home" });
    expect(trigger).toHaveAttribute("aria-activedescendant", `${menuId}-option-0`);
    fireEvent.keyDown(trigger, { key: "End" });
    expect(trigger).toHaveAttribute("aria-activedescendant", `${menuId}-option-2`);

    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("c");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("closes on Escape without selecting and skips disabled options", () => {
    const onChange = vi.fn();
    render(<ReactDropdown options={dropdownOptions} onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: "下拉选择" });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const menuId = trigger.getAttribute("aria-controls");
    expect(document.getElementById(menuId).querySelectorAll('[role="option"]')).toHaveLength(3);
    expect(document.getElementById(menuId).querySelectorAll('[aria-disabled="true"]')).toHaveLength(1);
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onChange).not.toHaveBeenCalled();
    expect(trigger).toHaveFocus();
  });

  it("never opens while disabled", () => {
    const onChange = vi.fn();
    render(<ReactDropdown options={dropdownOptions} disabled onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: "下拉选择" });
    expect(trigger).toBeDisabled();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("React Pagination contract", () => {
  it("renders page buttons with a single aria-current page", () => {
    const onChange = vi.fn();
    render(<ReactPagination total={100} pageSize={10} onChange={onChange} />);
    const pages = screen.getAllByRole("button", { name: /^第 \d+ 页$/ });
    expect(pages).toHaveLength(7);
    expect(document.querySelectorAll(".wui-pagination__ellipsis").length).toBe(1);
    expect(screen.getByRole("button", { name: "第 1 页" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "上一页" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "下一页" })).not.toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "第 3 页" }));
    expect(onChange).toHaveBeenCalledWith(3, 10);
    expect(screen.getByRole("button", { name: "第 3 页" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "上一页" })).not.toBeDisabled();
  });

  it("collapses long page lists with an ellipsis", () => {
    const { container } = render(<ReactPagination total={1000} pageSize={10} />);
    expect(container.querySelectorAll(".wui-pagination__ellipsis").length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: /^第 \d+ 页$/ }).length).toBeLessThan(10);
  });

  it("changes the page size and reports it", () => {
    const onChange = vi.fn();
    render(<ReactPagination total={100} pageSize={10} showSizeChanger onChange={onChange} />);
    const select = screen.getByRole("combobox", { name: "每页条数" });
    fireEvent.change(select, { target: { value: "20" } });
    expect(onChange).toHaveBeenCalledWith(1, 20);
  });

  it("stops at both edges and disables every control when disabled", () => {
    const onChange = vi.fn();
    const { rerender } = render(<ReactPagination total={20} pageSize={10} onChange={onChange} />);
    expect(screen.getByRole("button", { name: "下一页" })).not.toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "第 2 页" }));
    expect(onChange).toHaveBeenCalledWith(2, 10);
    expect(screen.getByRole("button", { name: "下一页" })).toBeDisabled();

    rerender(<ReactPagination total={20} pageSize={10} disabled onChange={onChange} />);
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });
});

describe("Vue Carousel contract", () => {
  it("navigates with the keyboard and marks the active indicator", async () => {
    const onChange = vi.fn();
    await mountVue(() => h(VueCarousel, { slides: carouselSlides, onChange }));
    const region = screen.getByRole("region");
    expect(region).toHaveAttribute("aria-roledescription", "轮播");
    expect(screen.getByRole("button", { name: "上一张" })).toBeInTheDocument();

    const indicators = () => screen.getAllByRole("button", { name: /^第 \d 张$/ });
    expect(indicators()[0]).toHaveAttribute("aria-current", "true");

    fireEvent.keyDown(region, { key: "ArrowRight" });
    await flush();
    expect(onChange).toHaveBeenCalledWith(1);
    expect(indicators()[1]).toHaveAttribute("aria-current", "true");
    await waitFor(() => expect(screen.getByText("幻灯片乙")).toBeInTheDocument());

    fireEvent.keyDown(region, { key: "End" });
    await flush();
    expect(onChange).toHaveBeenLastCalledWith(2);
  });

  it("pauses autoplay while the pointer rests on the carousel", async () => {
    vi.useFakeTimers();
    try {
      await mountVue(() => h(VueCarousel, { slides: carouselSlides, autoplay: true, interval: 1000 }));
      const region = screen.getByRole("region");
      const indicators = () => screen.getAllByRole("button", { name: /^第 \d 张$/ });
      await vi.advanceTimersByTimeAsync(1000);
      expect(indicators()[1]).toHaveAttribute("aria-current", "true");
      fireEvent.mouseEnter(region);
      await vi.advanceTimersByTimeAsync(5000);
      expect(indicators()[1]).toHaveAttribute("aria-current", "true");
      fireEvent.mouseLeave(region);
      await vi.advanceTimersByTimeAsync(1000);
      expect(indicators()[2]).toHaveAttribute("aria-current", "true");
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("Vue Collapse contract", () => {
  it("separates accordion mode from multi-open mode", async () => {
    const onChange = vi.fn();
    await mountVue(() => h(VueCollapse, { items: collapseItems, accordion: true, onChange }));
    const headers = screen.getAllByRole("button");
    fireEvent.click(headers[0]);
    await flush();
    expect(onChange).toHaveBeenLastCalledWith(["a"]);
    expect(headers[0]).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(headers[1]);
    await flush();
    expect(headers[0]).toHaveAttribute("aria-expanded", "false");
    expect(headers[1]).toHaveAttribute("aria-expanded", "true");

    const second = await mountVue(() => h(VueCollapse, { items: collapseItems, onChange }));
    const multi = within(second.host).getAllByRole("button");
    fireEvent.click(multi[0]);
    fireEvent.click(multi[1]);
    await flush();
    expect(multi[0]).toHaveAttribute("aria-expanded", "true");
    expect(multi[1]).toHaveAttribute("aria-expanded", "true");
  });

  it("refuses disabled items and links header to panel", async () => {
    await mountVue(() => h(VueCollapse, { items: collapseItems }));
    const headers = screen.getAllByRole("button");
    expect(headers[2]).toBeDisabled();
    // 折叠态不输出指向不存在面板的 aria-controls
    expect(headers[0]).not.toHaveAttribute("aria-controls");
    fireEvent.click(headers[0]);
    await flush();
    const panelId = headers[0].getAttribute("aria-controls");
    expect(panelId).toBeTruthy();
    const panel = document.getElementById(panelId);
    expect(panel).toHaveAttribute("role", "region");
    expect(panel).toHaveAttribute("aria-labelledby", headers[0].id);
  });
});

describe("Vue Drawer contract", () => {
  it("closes on Escape, locks scrolling and restores the opener", async () => {
    const opener = externalButton("打开抽屉");
    const onClose = vi.fn();
    const state = reactive({ open: false });
    await mountVue(() =>
      h(VueDrawer, { open: state.open, title: "详情", onClose }, { default: () => h("button", "内容按钮") })
    );
    opener.focus();
    state.open = true;
    await flush();
    const dialog = screen.getByRole("dialog", { name: "详情" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(document.body.style.overflow).toBe("hidden");
    expect(dialog.contains(document.activeElement)).toBe(true);

    fireEvent.keyDown(document.activeElement, { key: "Escape" });
    await flush();
    expect(onClose).toHaveBeenCalledTimes(1);

    state.open = false;
    await flush();
    expect(opener).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });
});

describe("Vue Dropdown contract", () => {
  it("supports keyboard selection and aria-activedescendant", async () => {
    const onChange = vi.fn();
    await mountVue(() => h(VueDropdown, { options: dropdownOptions, onChange }));
    const trigger = screen.getByRole("button", { name: "下拉选择" });
    const menuId = trigger.getAttribute("aria-controls");
    expect(menuId).toBeTruthy();

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById(menuId)).toHaveAttribute("role", "listbox");
    expect(trigger).toHaveAttribute("aria-activedescendant", `${menuId}-option-0`);

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    await flush();
    expect(trigger).toHaveAttribute("aria-activedescendant", `${menuId}-option-2`);

    fireEvent.keyDown(trigger, { key: "Enter" });
    await flush();
    expect(onChange).toHaveBeenCalledWith("c");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("follows the pointer to the hovered option", async () => {
    await mountVue(() => h(VueDropdown, { options: dropdownOptions }));
    const trigger = screen.getByRole("button", { name: "下拉选择" });
    const menuId = trigger.getAttribute("aria-controls");
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    await flush();
    fireEvent.mouseEnter(screen.getAllByRole("option")[2]);
    await flush();
    expect(trigger).toHaveAttribute("aria-activedescendant", `${menuId}-option-2`);
  });

  it("closes on Escape and stays closed while disabled", async () => {
    const onChange = vi.fn();
    await mountVue(() => h(VueDropdown, { options: dropdownOptions, onChange }));
    const trigger = screen.getByRole("button", { name: "下拉选择" });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(trigger, { key: "Escape" });
    await flush();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onChange).not.toHaveBeenCalled();

    const second = await mountVue(() => h(VueDropdown, { options: dropdownOptions, disabled: true }));
    const disabledTrigger = within(second.host).getByRole("button", { name: "下拉选择" });
    expect(disabledTrigger).toBeDisabled();
  });
});

describe("Vue Pagination contract", () => {
  it("renders page buttons, an ellipsis and a page size changer", async () => {
    const onChange = vi.fn();
    await mountVue(() =>
      h(VuePagination, { total: 1000, pageSize: 10, showSizeChanger: true, onChange })
    );
    expect(screen.getAllByRole("button", { name: /^第 \d+ 页$/ }).length).toBeLessThan(10);
    expect(document.querySelectorAll(".wui-pagination__ellipsis").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "第 1 页" })).toHaveAttribute("aria-current", "page");

    fireEvent.click(screen.getByRole("button", { name: "第 2 页" }));
    await flush();
    expect(onChange).toHaveBeenCalledWith(2, 10);
    expect(screen.getByRole("button", { name: "第 2 页" })).toHaveAttribute("aria-current", "page");

    const select = screen.getByRole("combobox", { name: "每页条数" });
    fireEvent.change(select, { target: { value: "20" } });
    await flush();
    expect(onChange).toHaveBeenLastCalledWith(2, 20);
  });
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 把 CSS 切成 selector / body，便于断言"某个类名真的有对应规则"。
function cssRules(css) {
  return css
    .split("}")
    .map((chunk) => {
      const index = chunk.indexOf("{");
      if (index === -1) return null;
      return { selector: chunk.slice(0, index).trim(), body: chunk.slice(index + 1) };
    })
    .filter(Boolean);
}

function rulesForClass(css, className) {
  const pattern = new RegExp("\\." + className + "(?![\\w-])");
  return cssRules(css).filter((rule) => pattern.test(rule.selector));
}

describe("Class 合并：className 与原生 class 都不得抹掉基础类", () => {
  it("React 五个组件把 className 合并到根元素", () => {
    const { container: carousel } = render(<ReactCarousel slides={carouselSlides} className="my-cls" />);
    expect(carousel.querySelector(".wui-carousel")).toHaveClass("wui-carousel", "my-cls");

    const { container: collapse } = render(<ReactCollapse items={collapseItems} className="my-cls" />);
    expect(collapse.querySelector(".wui-collapse")).toHaveClass("wui-collapse", "my-cls");

    const { container: drawer } = render(<ReactDrawer open className="my-cls" onClose={() => {}} />);
    expect(drawer.querySelector(".wui-drawer")).toHaveClass("wui-drawer", "my-cls");

    const { container: dropdown } = render(<ReactDropdown options={dropdownOptions} className="my-cls" />);
    expect(dropdown.querySelector(".wui-dropdown")).toHaveClass("wui-dropdown", "my-cls");

    const { container: pagination } = render(
      <ReactPagination total={100} pageSize={10} className="my-cls" />
    );
    expect(pagination.querySelector(".wui-pagination")).toHaveClass("wui-pagination", "my-cls");
  });

  it("Vue 五个组件把 className 与原生 class 合并到根元素", async () => {
    const { host: carousel } = await mountVue(() =>
      h(VueCarousel, { slides: carouselSlides, className: "my-cls", class: "native-cls" })
    );
    expect(carousel.querySelector(".wui-carousel")).toHaveClass(
      "wui-carousel",
      "my-cls",
      "native-cls"
    );

    const { host: collapse } = await mountVue(() =>
      h(VueCollapse, { items: collapseItems, className: "my-cls", class: "native-cls" })
    );
    expect(collapse.querySelector(".wui-collapse")).toHaveClass(
      "wui-collapse",
      "my-cls",
      "native-cls"
    );

    const { host: drawer } = await mountVue(() =>
      h(VueDrawer, { open: true, className: "my-cls", class: "native-cls" })
    );
    expect(drawer.querySelector(".wui-drawer")).toHaveClass("wui-drawer", "my-cls", "native-cls");

    const { host: dropdown } = await mountVue(() =>
      h(VueDropdown, { options: dropdownOptions, className: "my-cls", class: "native-cls" })
    );
    expect(dropdown.querySelector(".wui-dropdown")).toHaveClass(
      "wui-dropdown",
      "my-cls",
      "native-cls"
    );

    const { host: pagination } = await mountVue(() =>
      h(VuePagination, { total: 100, pageSize: 10, className: "my-cls", class: "native-cls" })
    );
    expect(pagination.querySelector(".wui-pagination")).toHaveClass(
      "wui-pagination",
      "my-cls",
      "native-cls"
    );
  });

  it("Vue 的 className 不会漏进 $attrs 造成二次赋值", async () => {
    const { host: carousel } = await mountVue(() =>
      h(VueCarousel, { slides: carouselSlides, className: "my-cls" })
    );
    const root = carousel.querySelector(".wui-carousel");
    // 基础类 + 传入的 className，且 DOM 上没有多出 className 属性
    expect(root.className).toContain("wui-carousel");
    expect(root.className).toContain("my-cls");
    expect(root.getAttribute("className")).toBeNull();
  });
});

describe("位置类名：placement 类必须在 CSS 中有对应规则", () => {
  it("Dropdown 四个 placement 的类名在 dropdown.css 中都有定位规则", async () => {
    for (const placement of ["bottomLeft", "bottomRight", "topLeft", "topRight"]) {
      const { container } = render(
        <ReactDropdown options={dropdownOptions} placement={placement} />
      );
      expect(container.querySelector(".wui-dropdown")).toHaveClass(`wui-dropdown--${placement}`);

      const { host } = await mountVue(() =>
        h(VueDropdown, { options: dropdownOptions, placement })
      );
      expect(host.querySelector(".wui-dropdown")).toHaveClass(`wui-dropdown--${placement}`);

      const rules = rulesForClass(cssSources.dropdown, `wui-dropdown--${placement}`);
      expect(rules.length, `dropdown.css must define .wui-dropdown--${placement}`).toBeGreaterThan(0);
      expect(
        rules.some((rule) => /(top|bottom|left|right)\s*:/.test(rule.body)),
        `.wui-dropdown--${placement} must have a positioning rule`
      ).toBe(true);
    }
  });

  it("Drawer 非法 placement 回落到默认 right，React 与 Vue 一致", async () => {
    const { container } = render(<ReactDrawer open placement="nowhere" onClose={() => {}} />);
    const reactPanel = container.querySelector(".wui-drawer");
    expect(reactPanel).toHaveClass("wui-drawer--right");
    expect(reactPanel.className).not.toContain("nowhere");

    const { host } = await mountVue(() => h(VueDrawer, { open: true, placement: "nowhere" }));
    const vuePanel = host.querySelector(".wui-drawer");
    expect(vuePanel).toHaveClass("wui-drawer--right");
    expect(vuePanel.className).not.toContain("nowhere");
    expect([...vuePanel.classList].sort()).toEqual([...reactPanel.classList].sort());
  });
});

describe("Carousel 自动播放：父组件重渲染不得重置计时器", () => {
  it("React 行内 onChange 在父组件每 50ms 重渲染时仍按 interval 推进", async () => {
    const inlineCalls = [];
    const stableCalls = [];
    const stableOnChange = (value) => stableCalls.push(value);

    function useParentTick() {
      const [, setTick] = useState(0);
      useEffect(() => {
        const timer = setInterval(() => setTick((tick) => tick + 1), 50);
        return () => clearInterval(timer);
      }, []);
    }

    function InlineParent() {
      useParentTick();
      // 行内 onChange：父组件每次渲染都是新引用
      return (
        <ReactCarousel
          slides={carouselSlides}
          autoplay
          interval={150}
          onChange={(value) => inlineCalls.push(value)}
        />
      );
    }

    function StableParent() {
      useParentTick();
      return (
        <ReactCarousel slides={carouselSlides} autoplay interval={150} onChange={stableOnChange} />
      );
    }

    // 每 50ms 一个 act 窗口：窗口结束时父组件的 setTick 才真正落地，
    // "父组件每 50ms 重渲染"这一前提必须在测试里真实成立。
    const runFor = async (totalMs) => {
      for (let elapsed = 0; elapsed < totalMs; elapsed += 50) {
        await act(async () => {
          await sleep(50);
        });
      }
    };

    render(<InlineParent />);
    await runFor(1000);
    cleanup();
    render(<StableParent />);
    await runFor(1000);

    expect(inlineCalls.length).toBeGreaterThanOrEqual(4);
    expect(stableCalls.length).toBeGreaterThanOrEqual(4);
    // 修好之后两种写法推进次数一致（回归前行内 onChange 是 0 次）
    expect(Math.abs(inlineCalls.length - stableCalls.length)).toBeLessThanOrEqual(1);
  });

  it("Vue 在同样条件下同样推进", async () => {
    const vueCalls = [];
    const state = reactive({ tick: 0 });
    await mountVue(() =>
      h(VueCarousel, {
        slides: carouselSlides,
        autoplay: true,
        interval: 150,
        onChange: (value) => vueCalls.push(value),
        "data-tick": state.tick,
      })
    );
    const timer = setInterval(() => {
      state.tick += 1;
    }, 50);
    try {
      await sleep(1000);
    } finally {
      clearInterval(timer);
    }
    expect(vueCalls.length).toBeGreaterThanOrEqual(4);
  });
});

describe("Collapse 的 aria-controls 不得指向不存在的元素", () => {
  it("React 折叠态没有悬空引用，展开后指向真实面板", () => {
    render(<ReactCollapse items={collapseItems} />);
    const headers = screen.getAllByRole("button");
    for (const header of headers) {
      const controls = header.getAttribute("aria-controls");
      if (controls) expect(document.getElementById(controls)).toBeInTheDocument();
    }
    fireEvent.click(headers[0]);
    const controls = headers[0].getAttribute("aria-controls");
    expect(controls).toBeTruthy();
    expect(document.getElementById(controls)).toHaveAttribute("role", "region");
  });

  it("Vue 折叠态没有悬空引用，展开后指向真实面板", async () => {
    await mountVue(() => h(VueCollapse, { items: collapseItems }));
    const headers = screen.getAllByRole("button");
    for (const header of headers) {
      const controls = header.getAttribute("aria-controls");
      if (controls) expect(document.getElementById(controls)).toBeInTheDocument();
    }
    fireEvent.click(headers[0]);
    await flush();
    const controls = headers[0].getAttribute("aria-controls");
    expect(controls).toBeTruthy();
    expect(document.getElementById(controls)).toHaveAttribute("role", "region");
  });
});
