import { act } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createApp, h, nextTick, ref } from "vue";

import ReactTreeDefault, { Tree as ReactTree } from "../components/react/tree.jsx";
import ReactFormDefault, { Form as ReactForm, FormItem as ReactFormItem } from "../components/react/form.jsx";
import ReactTableDefault, { Table as ReactTable } from "../components/react/table.jsx";
import ReactCarouselDefault, { Carousel as ReactCarousel } from "../components/react/carousel.jsx";
import ReactCollapseDefault, { Collapse as ReactCollapse } from "../components/react/collapse.jsx";
import ReactDrawerDefault, { Drawer as ReactDrawer } from "../components/react/drawer.jsx";
import ReactPaginationDefault, { Pagination as ReactPagination } from "../components/react/pagination.jsx";
import * as ReactBreadcrumbModule from "../components/react/breadcrumb.jsx";
import * as ReactMenuModule from "../components/react/menu.jsx";

import VueTree from "../components/vue/tree.vue";
import VueTreeNode from "../components/vue/tree-node.vue";
import VueForm, { FormItem as VueFormItem, FORM_CONTEXT } from "../components/vue/form.vue";
import VueTable from "../components/vue/table.vue";
import VueCarousel from "../components/vue/carousel.vue";
import VueCollapse from "../components/vue/collapse.vue";
import VueDrawer from "../components/vue/drawer.vue";
import VuePagination from "../components/vue/pagination.vue";
import VueBreadcrumb from "../components/vue/breadcrumb.vue";
import VueBreadcrumbItem from "../components/vue/breadcrumb-item.vue";
import VueMenu, { createMenuLevel } from "../components/vue/menu.vue";
import VueMenuItem from "../components/vue/menu-item.vue";

const { Breadcrumb: ReactBreadcrumb, BreadcrumbItem: ReactBreadcrumbItem } = ReactBreadcrumbModule;
const { Menu: ReactMenu, MenuItem: ReactMenuItem, MenuSubmenu: ReactMenuSubmenu } = ReactMenuModule;

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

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

async function changeVue(el, init) {
  await act(async () => {
    if (init === undefined) fireEvent.change(el);
    else fireEvent.change(el, init);
    await nextTick();
  });
}

async function keydownVue(el, init) {
  await act(async () => {
    fireEvent.keyDown(el, init);
    await nextTick();
  });
}

const treeItem = (scope, title) =>
  Array.from(scope.querySelectorAll('[role="treeitem"]')).find(
    (el) => el.querySelector(".wui-tree__title")?.textContent === title
  );

const TREE_DATA = [
  {
    key: "a",
    title: "A",
    children: [
      { key: "a1", title: "A1" },
      { key: "a2", title: "A2" },
    ],
  },
  { key: "b", title: "B", disabled: true },
  { key: "c", title: "C" },
];

const TABLE_COLUMNS = [
  {
    key: "name",
    title: "姓名",
    sortable: true,
    filters: [{ value: "Alice", text: "Alice" }],
  },
  {
    key: "age",
    title: "年龄",
    width: "120px",
    align: "right",
    filters: [{ value: "adult", text: "成年" }],
    onFilter: (value, row) => (value === "adult" ? row.age >= 18 : false),
  },
];

const TABLE_DATA = [
  { key: "r1", name: "Alice", age: 30 },
  { key: "r2", name: "Bob", age: 20 },
  { key: "r3", name: "Cara", age: 16 },
];

const tableRowTexts = (scope) =>
  Array.from(scope.querySelectorAll("tbody .wui-table__row")).map((tr) =>
    Array.from(tr.querySelectorAll(".wui-table__td"))
      .map((td) => td.textContent.trim())
      .join("|")
  );

const SLIDES = ["一", "二", "三"];

const COLLAPSE_ITEMS = [
  { key: "1", title: "第一项", content: "内容一" },
  { key: "2", title: "第二项", content: "内容二" },
  { key: "3", title: "禁用项", content: "内容三", disabled: true },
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
  class MockObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("IntersectionObserver", MockObserver);
  vi.stubGlobal("ResizeObserver", MockObserver);
});

afterEach(() => {
  cleanup();
  vueUnmounts.splice(0).reverse().forEach((unmount) => unmount());
  document.body.style.overflow = "";
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Tree (React + Vue)", () => {
  it("React Tree exports default === named and renders tree/treeitem ARIA with roving tabindex", () => {
    expect(ReactTreeDefault).toBe(ReactTree);
    const { container } = render(
      <ReactTree treeData={TREE_DATA} className="extra" id="tree-root" data-testid="tree" />
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-tree", "extra");
    expect(root).toHaveAttribute("role", "tree");
    expect(root).toHaveAttribute("aria-multiselectable", "true");
    expect(root).toHaveAttribute("data-testid", "tree");
    expect(root).toHaveAttribute("id", "tree-root");

    const items = container.querySelectorAll('[role="treeitem"]');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveClass("wui-tree__node");
    expect(items[0]).toHaveAttribute("aria-level", "1");
    expect(items[0]).toHaveAttribute("aria-expanded", "false");
    expect(items[0]).toHaveAttribute("aria-selected", "false");
    expect(items[0]).not.toHaveAttribute("aria-checked");
    expect(items[0].tabIndex).toBe(0);
    expect(items[1].tabIndex).toBe(-1);
    expect(items[1]).toHaveClass("wui-tree__node--disabled");
    expect(items[1]).toHaveAttribute("aria-disabled", "true");
    expect(container.querySelector("input.wui-tree__checkbox")).toBeNull();
    expect(treeItem(container, "A").querySelector(".wui-tree__switcher--leaf")).toBeNull();
    expect(treeItem(container, "B").querySelector(".wui-tree__switcher--leaf")).not.toBeNull();
  });

  it("React Tree expands, selects, and cascades checks with half-checked indeterminate state", () => {
    const onCheck = vi.fn();
    const onSelect = vi.fn();
    const onExpand = vi.fn();
    const { container } = render(
      <ReactTree
        treeData={TREE_DATA}
        checkable
        onCheck={onCheck}
        onSelect={onSelect}
        onExpand={onExpand}
      />
    );

    fireEvent.click(treeItem(container, "A").querySelector(".wui-tree__switcher"));
    expect(onExpand).toHaveBeenLastCalledWith(["a"]);
    expect(treeItem(container, "A")).toHaveAttribute("aria-expanded", "true");
    expect(treeItem(container, "A1")).toBeTruthy();
    expect(treeItem(container, "A2")).toBeTruthy();

    fireEvent.click(treeItem(container, "A1").querySelector(".wui-tree__node-content"));
    expect(onSelect).toHaveBeenLastCalledWith(
      ["a1"],
      expect.objectContaining({
        node: expect.objectContaining({ key: "a1" }),
        selected: true,
      })
    );
    expect(treeItem(container, "A1")).toHaveClass("wui-tree__node--selected");
    expect(treeItem(container, "A1")).toHaveAttribute("aria-selected", "true");

    fireEvent.click(treeItem(container, "A").querySelector("input.wui-tree__checkbox"));
    expect(onCheck).toHaveBeenLastCalledWith(
      ["a", "a1", "a2"],
      expect.objectContaining({
        node: expect.objectContaining({ key: "a" }),
        checked: true,
      })
    );
    expect(treeItem(container, "A").querySelector("input").checked).toBe(true);
    expect(treeItem(container, "A1").querySelector("input").checked).toBe(true);

    fireEvent.click(treeItem(container, "A1").querySelector("input"));
    expect(onCheck).toHaveBeenLastCalledWith(
      ["a", "a2"],
      expect.objectContaining({
        node: expect.objectContaining({ key: "a1" }),
        checked: false,
      })
    );
    expect(treeItem(container, "A1").querySelector("input").checked).toBe(false);
    expect(treeItem(container, "A")).toHaveAttribute("aria-checked", "mixed");
    expect(treeItem(container, "A").querySelector("input").indeterminate).toBe(true);
  });

  it("React Tree supports controlled keys and emits callbacks without mutating controlled state", () => {
    const onCheck = vi.fn();
    const onSelect = vi.fn();
    const onExpand = vi.fn();
    const { container } = render(
      <ReactTree
        treeData={TREE_DATA}
        checkedKeys={["c"]}
        selectedKeys={["c"]}
        expandedKeys={[]}
        checkable
        onCheck={onCheck}
        onSelect={onSelect}
        onExpand={onExpand}
      />
    );

    fireEvent.click(treeItem(container, "A").querySelector(".wui-tree__switcher"));
    expect(onExpand).toHaveBeenLastCalledWith(["a"]);
    expect(treeItem(container, "A")).toHaveAttribute("aria-expanded", "false");
    expect(treeItem(container, "A1")).toBeUndefined();
    expect(container.querySelectorAll('[role="treeitem"]')).toHaveLength(3);

    fireEvent.click(treeItem(container, "C").querySelector(".wui-tree__node-content"));
    expect(onSelect).toHaveBeenLastCalledWith(
      [],
      expect.objectContaining({ node: expect.objectContaining({ key: "c" }), selected: false })
    );
    expect(treeItem(container, "C")).toHaveAttribute("aria-selected", "true");

    fireEvent.click(treeItem(container, "A").querySelector("input.wui-tree__checkbox"));
    expect(onCheck).toHaveBeenLastCalledWith(
      ["c", "a", "a1", "a2"],
      expect.objectContaining({ checked: true })
    );
    expect(treeItem(container, "A").querySelector("input").checked).toBe(false);

    fireEvent.click(treeItem(container, "C").querySelector("input"));
    expect(onCheck).toHaveBeenLastCalledWith(
      [],
      expect.objectContaining({ node: expect.objectContaining({ key: "c" }), checked: false })
    );
    expect(treeItem(container, "C").querySelector("input").checked).toBe(true);
  });

  it("React Tree keyboard navigation moves focus and selects visible nodes", () => {
    const onSelect = vi.fn();
    const { container } = render(
      <ReactTree treeData={TREE_DATA} defaultExpandedKeys={["a"]} onSelect={onSelect} />
    );
    const items = () => Array.from(container.querySelectorAll('[role="treeitem"]'));
    expect(items()).toHaveLength(5);
    expect(items()[0].tabIndex).toBe(0);

    fireEvent.keyDown(items()[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(items()[1]);
    // 子节点 focus 不再冒泡覆盖 focusedKey，roving tabindex 随焦点移动
    expect(items()[0].tabIndex).toBe(-1);
    expect(items()[1].tabIndex).toBe(0);

    fireEvent.keyDown(items()[1], { key: "Enter" });
    expect(onSelect).toHaveBeenLastCalledWith(
      ["a1"],
      expect.objectContaining({ node: expect.objectContaining({ key: "a1" }), selected: true })
    );

    fireEvent.keyDown(items()[1], { key: "ArrowLeft" });
    expect(document.activeElement).toBe(items()[0]);

    fireEvent.keyDown(items()[0], { key: "ArrowRight" });
    expect(document.activeElement).toBe(items()[1]);

    fireEvent.keyDown(items()[1], { key: "End" });
    expect(document.activeElement).toBe(items()[4]);
    expect(items()[4].tabIndex).toBe(0);

    fireEvent.keyDown(items()[4], { key: "Home" });
    expect(document.activeElement).toBe(items()[0]);
    expect(items()[0].tabIndex).toBe(0);

    fireEvent.keyDown(items()[0], { key: " " });
    expect(onSelect).toHaveBeenLastCalledWith(
      ["a1", "a"],
      expect.objectContaining({ node: expect.objectContaining({ key: "a" }), selected: true })
    );
  });

  it("Vue Tree renders tree/treeitem ARIA and exposes check/select/expand emits", async () => {
    const calls = { check: [], select: [], expand: [] };
    const { host } = await mountVue(() =>
      h(VueTree, {
        treeData: TREE_DATA,
        checkable: true,
        defaultExpandedKeys: ["a"],
        className: "extra",
        class: "from-attrs",
        id: "vt",
        "data-testid": "vtree",
        onCheck: (...args) => calls.check.push(args),
        onSelect: (...args) => calls.select.push(args),
        onExpand: (...args) => calls.expand.push(args),
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveAttribute("role", "tree");
    expect(root).toHaveAttribute("aria-multiselectable", "true");
    expect(root).toHaveClass("wui-tree", "extra", "from-attrs");
    expect(root).toHaveAttribute("id", "vt");
    expect(root).toHaveAttribute("data-testid", "vtree");

    expect(host.querySelectorAll('[role="treeitem"]')).toHaveLength(5);
    const itemA = treeItem(host, "A");
    expect(itemA).toHaveAttribute("aria-expanded", "true");
    expect(treeItem(host, "A1")).toHaveAttribute("aria-level", "2");
    expect(treeItem(host, "B")).toHaveClass("wui-tree__node--disabled");
    expect(treeItem(host, "B").querySelector("input").disabled).toBe(true);

    await clickVue(itemA.querySelector(".wui-tree__switcher"));
    expect(calls.expand[0][0]).toEqual([]);
    expect(treeItem(host, "A")).toHaveAttribute("aria-expanded", "false");
    await clickVue(treeItem(host, "A").querySelector(".wui-tree__switcher"));
    expect(calls.expand[1][0]).toEqual(["a"]);

    await clickVue(treeItem(host, "A1").querySelector(".wui-tree__node-content"));
    expect(calls.select[0][0]).toEqual(["a1"]);
    expect(calls.select[0][1].selected).toBe(true);
    expect(calls.select[0][1].node.key).toBe("a1");
    expect(treeItem(host, "A1")).toHaveClass("wui-tree__node--selected");
    expect(treeItem(host, "A1")).toHaveAttribute("aria-selected", "true");

    await changeVue(treeItem(host, "A").querySelector("input.wui-tree__checkbox"));
    expect(calls.check[0][0]).toEqual(["a", "a1", "a2"]);
    expect(calls.check[0][1].checked).toBe(true);
    expect(calls.check[0][1].node.key).toBe("a");
    expect(treeItem(host, "A1").querySelector("input").checked).toBe(true);

    await changeVue(treeItem(host, "A1").querySelector("input.wui-tree__checkbox"));
    expect(calls.check[1][0]).toEqual(["a", "a2"]);
    expect(calls.check[1][1].checked).toBe(false);
    expect(treeItem(host, "A1").querySelector("input").checked).toBe(false);
    expect(treeItem(host, "A")).toHaveAttribute("aria-checked", "mixed");
    expect(treeItem(host, "A").querySelector("input").indeterminate).toBe(true);
  });

  it("Vue Tree supports controlled keys, keyboard roving focus, and standalone tree-node", async () => {
    const events = { expand: [], select: [] };
    const controlled = await mountVue(() =>
      h(VueTree, {
        treeData: TREE_DATA,
        expandedKeys: [],
        selectedKeys: [],
        onExpand: (keys) => events.expand.push(keys),
        onSelect: (keys, info) => events.select.push([keys, info]),
      })
    );
    const cRoot = controlled.host;
    await clickVue(treeItem(cRoot, "A").querySelector(".wui-tree__switcher"));
    expect(events.expand).toEqual([["a"]]);
    expect(treeItem(cRoot, "A")).toHaveAttribute("aria-expanded", "false");
    expect(cRoot.querySelectorAll('[role="treeitem"]')).toHaveLength(3);
    await clickVue(treeItem(cRoot, "A").querySelector(".wui-tree__node-content"));
    expect(events.select[0][0]).toEqual(["a"]);
    expect(events.select[0][1].selected).toBe(true);
    expect(treeItem(cRoot, "A")).toHaveAttribute("aria-selected", "false");

    const onSelect = vi.fn();
    const keyboard = await mountVue(() =>
      h(VueTree, { treeData: TREE_DATA, defaultExpandedKeys: ["a"], onSelect })
    );
    const kRoot = keyboard.host;
    const items = () => Array.from(kRoot.querySelectorAll('[role="treeitem"]'));
    expect(items()).toHaveLength(5);
    expect(items()[0].getAttribute("tabindex")).toBe("0");
    expect(items()[1].getAttribute("tabindex")).toBe("-1");

    await keydownVue(items()[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(items()[1]);
    expect(items()[1].getAttribute("tabindex")).toBe("0");
    expect(items()[0].getAttribute("tabindex")).toBe("-1");

    await keydownVue(items()[1], { key: "ArrowLeft" });
    expect(document.activeElement).toBe(items()[0]);

    await keydownVue(items()[0], { key: "ArrowRight" });
    expect(document.activeElement).toBe(items()[1]);

    await keydownVue(items()[1], { key: " " });
    expect(onSelect).toHaveBeenLastCalledWith(
      ["a1"],
      expect.objectContaining({ node: expect.objectContaining({ key: "a1" }), selected: true })
    );
    expect(treeItem(kRoot, "A1")).toHaveAttribute("aria-selected", "true");

    const standalone = await mountVue(() =>
      h(VueTreeNode, {
        node: { key: "x", title: "孤立", children: [{ key: "y", title: "子" }] },
        checkable: true,
      })
    );
    const root = standalone.host.firstElementChild;
    expect(root).toHaveAttribute("role", "treeitem");
    expect(root).toHaveAttribute("aria-expanded", "false");
    await clickVue(root.querySelector(".wui-tree__switcher"));
    expect(root).toHaveAttribute("aria-expanded", "false");
    expect(root.querySelectorAll('[role="treeitem"]')).toHaveLength(0);
  });
});

describe("Form (React + Vue)", () => {
  it("React Form has default === named, renders layout classes, rest attrs, and built-in submit button", () => {
    expect(ReactFormDefault).toBe(ReactForm);
    const { container } = render(
      <ReactForm layout="horizontal" className="extra" id="form-id" data-testid="form">
        <p className="field">字段</p>
      </ReactForm>
    );
    const form = container.firstElementChild;
    expect(form.tagName).toBe("FORM");
    expect(form).toHaveClass("wui-form", "wui-form--horizontal", "extra");
    expect(form).toHaveAttribute("id", "form-id");
    expect(form).toHaveAttribute("data-testid", "form");
    expect(form.noValidate).toBe(true);
    expect(form.querySelector(".field").textContent).toBe("字段");
    const actions = form.querySelector(".wui-form__actions");
    expect(actions).not.toBeNull();
    const submit = actions.querySelector("button.wui-form__submit");
    expect(submit).toHaveAttribute("type", "submit");
    expect(submit.textContent).toBe("提交");
  });

  it("React Form validates on submit and renders function-child slot props with aria wiring", () => {
    const onSubmit = vi.fn();
    const onValidate = vi.fn((values) => (values.name ? true : { name: "请填写名称" }));
    const { container } = render(
      <ReactForm onValidate={onValidate} onSubmit={onSubmit}>
        <ReactFormItem label="名称" name="name" required>
          {(slot) => (
            <input
              data-testid="name-input"
              id={slot.id}
              value={slot.value}
              onChange={slot.onChange}
              onBlur={slot.onBlur}
              required={slot.required}
              aria-required={slot["aria-required"]}
              aria-invalid={slot["aria-invalid"]}
              aria-describedby={slot["aria-describedby"]}
            />
          )}
        </ReactFormItem>
      </ReactForm>
    );
    const form = container.querySelector("form");
    const input = container.querySelector('[data-testid="name-input"]');
    expect(container.querySelector(".wui-form__error")).toBeNull();

    fireEvent.submit(form);
    expect(onSubmit).not.toHaveBeenCalled();
    const item = container.querySelector(".wui-form__item");
    expect(item).toHaveClass("wui-form__item--error");
    const label = container.querySelector("label.wui-form__label");
    expect(label).toHaveAttribute("for", input.id);
    expect(label.querySelector(".wui-form__required")).toHaveAttribute("aria-hidden", "true");
    expect(input).toHaveAttribute("required");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const alert = container.querySelector(".wui-form__error");
    expect(alert).toHaveAttribute("role", "alert");
    expect(alert.textContent).toBe("请填写名称");
    expect(input.getAttribute("aria-describedby").split(" ")).toContain(alert.id);
    expect(onValidate).toHaveBeenCalledWith({});

    fireEvent.change(input, { target: { value: "Ada" } });
    expect(input.value).toBe("Ada");
    expect(container.querySelector(".wui-form__error")).toBeNull();
    expect(input).not.toHaveAttribute("aria-invalid");

    fireEvent.submit(form);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ name: "Ada" });
  });

  it("React FormItem clones element child, merges aria describedby, and shows own error prop", () => {
    const childChange = vi.fn();
    const childBlur = vi.fn();
    const { container } = render(
      <ReactForm>
        <ReactFormItem
          label="字段"
          name="x"
          id="custom-id"
          error="外部错误"
          required
          aria-describedby="outer-hint"
          className="extra"
          data-testid="item"
        >
          <input
            data-testid="i"
            onChange={childChange}
            onBlur={childBlur}
            aria-describedby="child-hint"
          />
        </ReactFormItem>
      </ReactForm>
    );
    const item = container.querySelector(".wui-form__item");
    expect(item).toHaveClass("wui-form__item--error", "extra");
    expect(item).toHaveAttribute("data-testid", "item");
    const input = container.querySelector('[data-testid="i"]');
    expect(input).toHaveAttribute("id", "custom-id");
    expect(input).toHaveAttribute("required");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "child-hint outer-hint custom-id-error");
    const label = container.querySelector("label.wui-form__label");
    expect(label).toHaveAttribute("for", "custom-id");
    expect(label.textContent).toBe("字段*");
    const alert = container.querySelector(".wui-form__error");
    expect(alert).toHaveAttribute("id", "custom-id-error");
    expect(alert).toHaveAttribute("role", "alert");
    expect(alert.textContent).toBe("外部错误");

    fireEvent.change(input, { target: { value: "值" } });
    fireEvent.blur(input);
    expect(childChange).toHaveBeenCalledTimes(1);
    expect(childBlur).toHaveBeenCalledTimes(1);
  });

  it("Vue Form renders layout class, emits invalid then submit, and validates via validate prop", async () => {
    const submit = vi.fn();
    const invalid = vi.fn();
    const change = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueForm,
        {
          layout: "inline",
          class: "extra",
          id: "vform",
          validate: (values) => (values.name ? true : { name: "请填写名称" }),
          onSubmit: submit,
          onInvalid: invalid,
          onChange: change,
        },
        {
          default: () =>
            h(
              VueFormItem,
              { label: "名称", name: "name", required: true },
              {
                default: (itemSlot) =>
                  h("input", {
                    id: itemSlot.id,
                    value: itemSlot.value,
                    required: itemSlot.required,
                    "aria-required": itemSlot["aria-required"],
                    "aria-invalid": itemSlot["aria-invalid"],
                    "aria-describedby": itemSlot["aria-describedby"],
                    onChange: itemSlot.onChange,
                    onBlur: itemSlot.onBlur,
                    "data-testid": "v-name",
                  }),
              }
            ),
        }
      )
    );
    const form = host.querySelector("form");
    expect(form).toHaveClass("wui-form", "wui-form--inline", "extra");
    expect(form).toHaveAttribute("id", "vform");
    expect(form.noValidate).toBe(true);
    const input = host.querySelector('[data-testid="v-name"]');
    expect(host.querySelector(".wui-form__error")).toBeNull();

    await act(async () => {
      fireEvent.submit(form);
      await nextTick();
    });
    expect(submit).not.toHaveBeenCalled();
    expect(invalid).toHaveBeenCalledTimes(1);
    expect(invalid).toHaveBeenCalledWith({ name: "请填写名称" });
    const item = host.querySelector(".wui-form__item");
    expect(item).toHaveClass("wui-form__item--error");
    expect(host.querySelector("label.wui-form__label")).toHaveAttribute("for", input.id);
    expect(input).toHaveAttribute("aria-invalid", "true");
    const alert = host.querySelector(".wui-form__error");
    expect(alert).toHaveAttribute("role", "alert");
    expect(alert.textContent).toBe("请填写名称");
    expect(input.getAttribute("aria-describedby").split(" ")).toContain(alert.id);

    await changeVue(input, { target: { value: "Ada" } });
    expect(change).toHaveBeenCalledWith({ name: "Ada" });
    expect(input.value).toBe("Ada");
    expect(host.querySelector(".wui-form__error")).toBeNull();
    expect(input).not.toHaveAttribute("aria-invalid");

    await act(async () => {
      fireEvent.submit(form);
      await nextTick();
    });
    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit).toHaveBeenCalledWith({ name: "Ada" });
    expect(invalid).toHaveBeenCalledTimes(1);
  });

  it("Vue FormItem exposes scoped slot props and renders own error prop with required marker", async () => {
    expect(typeof FORM_CONTEXT).toBe("symbol");
    let seenSlot = null;
    const { host } = await mountVue(() =>
      h(
        VueFormItem,
        { label: "邮箱", name: "email", required: true, error: "格式错误", class: "extra", "data-testid": "vitem" },
        {
          default: (slotProps) => {
            seenSlot = slotProps;
            return h("input", {
              id: slotProps.id,
              required: slotProps.required,
              "aria-required": slotProps["aria-required"],
              "aria-invalid": slotProps["aria-invalid"],
              "aria-describedby": slotProps["aria-describedby"],
              value: slotProps.value,
              onChange: slotProps.onChange,
              onBlur: slotProps.onBlur,
            });
          },
        }
      )
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-form__item", "wui-form__item--error", "extra");
    expect(root).toHaveAttribute("data-testid", "vitem");
    const input = root.querySelector("input");
    expect(input).toHaveAttribute("id", seenSlot.id);
    expect(input).toHaveAttribute("required");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(seenSlot.error).toBe("格式错误");
    expect(seenSlot.value).toBe("");
    expect(typeof seenSlot.onChange).toBe("function");
    expect(typeof seenSlot.onBlur).toBe("function");
    const label = root.querySelector("label.wui-form__label");
    expect(label).toHaveAttribute("for", input.id);
    expect(label.textContent).toBe("邮箱*");
    expect(label.querySelector(".wui-form__required")).toHaveAttribute("aria-hidden", "true");
    const alert = root.querySelector(".wui-form__error");
    expect(alert).toHaveAttribute("role", "alert");
    expect(alert).toHaveAttribute("id", seenSlot.id + "-error");
    expect(alert.textContent).toBe("格式错误");
    expect(input.getAttribute("aria-describedby").split(" ")).toContain(seenSlot.id + "-error");
  });

  it("Vue Form exposes slot state, emits change and submit without validation, and sets novalidate", async () => {
    const onSubmit = vi.fn();
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueForm,
        { onSubmit, onChange },
        {
          default: (formSlot) => [
            h(
              "span",
              { class: "state" },
              `${formSlot.values.user ?? ""}|${formSlot.touched.user ? "t" : "f"}|${formSlot.submitted ? "s" : "f"}`
            ),
            h(
              VueFormItem,
              { label: "用户", name: "user" },
              {
                default: (itemSlot) =>
                  h("input", {
                    id: itemSlot.id,
                    value: itemSlot.value,
                    onChange: itemSlot.onChange,
                    onBlur: itemSlot.onBlur,
                    "data-testid": "v-user",
                  }),
              }
            ),
          ],
        }
      )
    );
    const form = host.querySelector("form");
    expect(form).toHaveClass("wui-form", "wui-form--vertical");
    expect(form.noValidate).toBe(true);
    expect(host.querySelector(".state").textContent).toBe("|f|f");
    const input = host.querySelector('[data-testid="v-user"]');

    await changeVue(input, { target: { value: "Bob" } });
    expect(onChange).toHaveBeenCalledWith({ user: "Bob" });
    expect(host.querySelector(".state").textContent).toBe("Bob|t|f");
    expect(input.value).toBe("Bob");

    await act(async () => {
      fireEvent.submit(form);
      await nextTick();
    });
    expect(onSubmit).toHaveBeenCalledWith({ user: "Bob" });
    expect(host.querySelector(".state").textContent).toBe("Bob|t|s");
    expect(host.querySelector(".wui-form__error")).toBeNull();
    expect(host.querySelector(".wui-form__item")).not.toHaveClass("wui-form__item--error");
  });
});

describe("Table (React + Vue)", () => {
  it("React Table exports default === named and renders headers, filters, empty state, and rest attrs", () => {
    expect(ReactTableDefault).toBe(ReactTable);
    const { container } = render(
      <ReactTable
        columns={TABLE_COLUMNS}
        data={[]}
        selectable
        emptyText="没有记录"
        className="extra"
        data-testid="table"
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-table", "extra");
    expect(root).toHaveAttribute("data-testid", "table");
    expect(root.querySelector("table.wui-table__table")).not.toBeNull();
    const headers = root.querySelectorAll("th.wui-table__th");
    expect(headers).toHaveLength(3);
    expect(headers[0]).toHaveClass("wui-table__th--checkbox");
    expect(headers[0].querySelector('input[aria-label="全选"]').checked).toBe(false);
    expect(headers[1]).toHaveClass("wui-table__th--sortable");
    expect(headers[1]).toHaveAttribute("aria-sort", "none");
    expect(headers[1].querySelector(".wui-table__sort-btn").textContent).toContain("姓名");
    expect(headers[1].querySelector(".wui-table__sort-icon").textContent).toBe("↕");
    const filterGroup = headers[1].querySelector(".wui-table__filters");
    expect(filterGroup).toHaveAttribute("role", "group");
    expect(filterGroup).toHaveAttribute("aria-label", "姓名 筛选");
    expect(filterGroup.querySelector("button.wui-table__filter-btn")).toHaveAttribute("aria-pressed", "false");
    expect(headers[2]).not.toHaveAttribute("aria-sort");
    expect(headers[2].style.width).toBe("120px");
    const emptyCell = root.querySelector("td.wui-table__td--empty");
    expect(emptyCell).toHaveAttribute("colspan", "3");
    expect(emptyCell.textContent).toBe("没有记录");
    expect(root.querySelector("tr.wui-table__row--empty")).not.toBeNull();
    expect(root.querySelector(".wui-table__pagination")).toBeNull();
  });

  it("React Table sorts rows in both directions and reports onSort payload", () => {
    const onSort = vi.fn();
    const { container } = render(
      <ReactTable columns={TABLE_COLUMNS} data={TABLE_DATA} onSort={onSort} />
    );
    const sortBtn = container.querySelector(".wui-table__sort-btn");
    const header = container.querySelector("th.wui-table__th--sortable");

    fireEvent.click(sortBtn);
    expect(header).toHaveAttribute("aria-sort", "ascending");
    expect(container.querySelector(".wui-table__sort-icon").textContent).toBe("↑");
    expect(tableRowTexts(container).map((row) => row.split("|")[0])).toEqual(["Alice", "Bob", "Cara"]);
    expect(onSort).toHaveBeenLastCalledWith({ key: "name", order: "asc" });

    fireEvent.click(sortBtn);
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(container.querySelector(".wui-table__sort-icon").textContent).toBe("↓");
    expect(tableRowTexts(container).map((row) => row.split("|")[0])).toEqual(["Cara", "Bob", "Alice"]);
    expect(onSort).toHaveBeenLastCalledWith({ key: "name", order: "desc" });

    fireEvent.click(sortBtn);
    expect(header).toHaveAttribute("aria-sort", "ascending");
    expect(onSort).toHaveBeenLastCalledWith({ key: "name", order: "asc" });
    expect(onSort).toHaveBeenCalledTimes(3);
  });

  it("React Table filters via column onFilter, resets page, and paginates with onPageChange", () => {
    const onFilter = vi.fn();
    const onPageChange = vi.fn();
    const { container } = render(
      <ReactTable
        columns={TABLE_COLUMNS}
        data={TABLE_DATA}
        pageSize={2}
        onFilter={onFilter}
        onPageChange={onPageChange}
      />
    );
    expect(tableRowTexts(container)).toEqual(["Alice|30", "Bob|20"]);
    let pageButtons = container.querySelectorAll(".wui-table__page-btn");
    expect(pageButtons).toHaveLength(2);
    expect(pageButtons[0].disabled).toBe(true);
    expect(pageButtons[1].disabled).toBe(false);
    expect(container.querySelector(".wui-table__page-info").textContent.trim()).toBe("1 / 2");

    fireEvent.click(pageButtons[1]);
    expect(onPageChange).toHaveBeenLastCalledWith(2, 2);
    expect(tableRowTexts(container)).toEqual(["Cara|16"]);
    pageButtons = container.querySelectorAll(".wui-table__page-btn");
    expect(pageButtons[0].disabled).toBe(false);
    expect(pageButtons[1].disabled).toBe(true);
    expect(container.querySelector(".wui-table__page-info").textContent.trim()).toBe("2 / 2");

    const adultFilter = Array.from(container.querySelectorAll(".wui-table__filter-btn")).find(
      (btn) => btn.textContent === "成年"
    );
    fireEvent.click(adultFilter);
    expect(onFilter).toHaveBeenLastCalledWith({ key: "age", values: ["adult"] });
    expect(tableRowTexts(container)).toEqual(["Alice|30", "Bob|20"]);
    expect(adultFilter).toHaveClass("wui-table__filter-btn--active");
    expect(adultFilter).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector(".wui-table__pagination")).toBeNull();

    fireEvent.click(adultFilter);
    expect(onFilter).toHaveBeenLastCalledWith({ key: "age", values: [] });
    expect(tableRowTexts(container)).toEqual(["Alice|30", "Bob|20"]);
    expect(container.querySelector(".wui-table__pagination")).not.toBeNull();
    expect(adultFilter).toHaveAttribute("aria-pressed", "false");
  });

  it("React Table selects page rows, tracks indeterminate header, and emits onSelectionChange", () => {
    const onSelectionChange = vi.fn();
    const { container } = render(
      <ReactTable
        columns={TABLE_COLUMNS}
        data={TABLE_DATA}
        selectable
        pageSize={2}
        onSelectionChange={onSelectionChange}
      />
    );
    const headerBox = container.querySelector('input[aria-label="全选"]');
    const rowBoxes = () => Array.from(container.querySelectorAll('input[aria-label^="选择第"]'));
    expect(headerBox.checked).toBe(false);
    expect(headerBox.indeterminate).toBe(false);
    expect(rowBoxes()[0]).toHaveAttribute("aria-label", "选择第 1 行");
    expect(rowBoxes()[1]).toHaveAttribute("aria-label", "选择第 2 行");

    fireEvent.click(rowBoxes()[0]);
    expect(onSelectionChange).toHaveBeenLastCalledWith(
      ["r1"],
      [expect.objectContaining({ key: "r1", name: "Alice" })]
    );
    expect(headerBox.checked).toBe(false);
    expect(headerBox.indeterminate).toBe(true);

    fireEvent.click(headerBox);
    expect(onSelectionChange).toHaveBeenLastCalledWith(
      ["r1", "r2"],
      [expect.objectContaining({ key: "r1" }), expect.objectContaining({ key: "r2" })]
    );
    expect(headerBox.checked).toBe(true);
    expect(headerBox.indeterminate).toBe(false);
    expect(rowBoxes()[0].checked).toBe(true);
    expect(rowBoxes()[1].checked).toBe(true);

    fireEvent.click(container.querySelectorAll(".wui-table__page-btn")[1]);
    expect(tableRowTexts(container)).toEqual(["|Cara|16"]);
    expect(rowBoxes()[0]).toHaveAttribute("aria-label", "选择第 3 行");
    expect(headerBox.checked).toBe(false);
    expect(headerBox.indeterminate).toBe(false);

    fireEvent.click(headerBox);
    expect(onSelectionChange).toHaveBeenLastCalledWith(
      ["r1", "r2", "r3"],
      [
        expect.objectContaining({ key: "r1" }),
        expect.objectContaining({ key: "r2" }),
        expect.objectContaining({ key: "r3" }),
      ]
    );
    expect(headerBox.checked).toBe(true);

    fireEvent.click(headerBox);
    expect(onSelectionChange).toHaveBeenLastCalledWith(
      ["r1", "r2"],
      [expect.objectContaining({ key: "r1" }), expect.objectContaining({ key: "r2" })]
    );
    expect(headerBox.checked).toBe(false);
    expect(onSelectionChange).toHaveBeenCalledTimes(4);
  });

  it("Vue Table sorts, filters, paginates, merges attrs, and emits kebab-case events", async () => {
    const sortCalls = [];
    const filterCalls = [];
    const pageCalls = [];
    const { host } = await mountVue(() =>
      h(VueTable, {
        columns: TABLE_COLUMNS,
        data: TABLE_DATA,
        pageSize: 2,
        className: "extra",
        class: "from-attrs",
        id: "vt",
        "data-testid": "vtable",
        onSort: (payload) => sortCalls.push(payload),
        onFilter: (payload) => filterCalls.push(payload),
        onPageChange: (page, size) => pageCalls.push([page, size]),
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-table", "extra", "from-attrs");
    expect(root).toHaveAttribute("id", "vt");
    expect(root).toHaveAttribute("data-testid", "vtable");
    expect(tableRowTexts(host)).toEqual(["Alice|30", "Bob|20"]);
    expect(host.querySelector(".wui-table__page-info").textContent.trim()).toBe("1 / 2");
    expect(host.querySelector(".wui-table__th--sortable")).toHaveAttribute("aria-sort", "none");

    const sortBtn = host.querySelector(".wui-table__sort-btn");
    await clickVue(sortBtn);
    expect(sortCalls).toEqual([{ key: "name", order: "asc" }]);
    expect(host.querySelector(".wui-table__th--sortable")).toHaveAttribute("aria-sort", "ascending");
    expect(host.querySelector(".wui-table__sort-icon").textContent).toBe("↑");
    await clickVue(sortBtn);
    expect(sortCalls[1]).toEqual({ key: "name", order: "desc" });
    expect(tableRowTexts(host)).toEqual(["Cara|16", "Bob|20"]);
    expect(host.querySelector(".wui-table__sort-icon").textContent).toBe("↓");

    const nextBtn = host.querySelectorAll(".wui-table__page-btn")[1];
    await clickVue(nextBtn);
    expect(pageCalls).toEqual([[2, 2]]);
    expect(host.querySelector(".wui-table__page-info").textContent.trim()).toBe("2 / 2");
    expect(tableRowTexts(host)).toEqual(["Alice|30"]);

    const adultFilter = Array.from(host.querySelectorAll(".wui-table__filter-btn")).find(
      (btn) => btn.textContent.trim() === "成年"
    );
    await clickVue(adultFilter);
    expect(filterCalls).toEqual([{ key: "age", values: ["adult"] }]);
    expect(adultFilter).toHaveAttribute("aria-pressed", "true");
    expect(adultFilter).toHaveClass("wui-table__filter-btn--active");
    expect(host.querySelector(".wui-table__pagination")).toBeNull();
    expect(tableRowTexts(host)).toEqual(["Bob|20", "Alice|30"]);
  });

  it("Vue Table selection updates indeterminate header and resets page/selection on data change", async () => {
    const data = ref(TABLE_DATA);
    const selectionCalls = [];
    const { host } = await mountVue(() =>
      h(VueTable, {
        columns: TABLE_COLUMNS,
        data: data.value,
        selectable: true,
        pageSize: 2,
        onSelectionChange: (keys, rows) => selectionCalls.push([keys, rows]),
      })
    );
    const headerBox = host.querySelector('input[aria-label="全选"]');
    const rowBoxes = () => Array.from(host.querySelectorAll('input[aria-label^="选择第"]'));
    expect(headerBox.checked).toBe(false);
    expect(rowBoxes()).toHaveLength(2);

    await changeVue(rowBoxes()[0]);
    expect(selectionCalls).toHaveLength(1);
    expect(selectionCalls[0][0]).toEqual(["r1"]);
    expect(selectionCalls[0][1].map((row) => row.key)).toEqual(["r1"]);
    expect(rowBoxes()[0].checked).toBe(true);
    expect(headerBox.checked).toBe(false);
    expect(headerBox.indeterminate).toBe(true);

    await changeVue(headerBox);
    expect(selectionCalls).toHaveLength(2);
    expect(selectionCalls[1][0]).toEqual(["r1", "r2"]);
    expect(headerBox.checked).toBe(true);
    expect(headerBox.indeterminate).toBe(false);

    await clickVue(host.querySelectorAll(".wui-table__page-btn")[1]);
    expect(tableRowTexts(host)).toEqual(["|Cara|16"]);
    expect(host.querySelector('input[aria-label="选择第 3 行"]')).not.toBeNull();
    expect(headerBox.checked).toBe(false);
    expect(headerBox.indeterminate).toBe(false);

    await act(async () => {
      data.value = TABLE_DATA.slice(0, 1);
      await nextTick();
    });
    expect(tableRowTexts(host)).toEqual(["|Alice|30"]);
    expect(host.querySelector(".wui-table__pagination")).toBeNull();
    expect(host.querySelector('input[aria-label="选择第 1 行"]').checked).toBe(false);
    expect(host.querySelector('input[aria-label="全选"]').checked).toBe(false);
    expect(selectionCalls).toHaveLength(2);
  });
});

describe("Carousel (React + Vue)", () => {
  it("React Carousel exports default === named and renders region, arrows, indicators, and empty null", () => {
    expect(ReactCarouselDefault).toBe(ReactCarousel);
    const { container } = render(
      <ReactCarousel slides={SLIDES} label="推荐" className="extra" data-testid="carousel" />
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-carousel", "extra");
    expect(root).toHaveAttribute("role", "region");
    expect(root).toHaveAttribute("aria-roledescription", "轮播");
    expect(root).toHaveAttribute("aria-label", "推荐");
    expect(root).toHaveAttribute("tabindex", "0");
    expect(root).toHaveAttribute("data-testid", "carousel");
    const viewport = root.querySelector(".wui-carousel__viewport");
    expect(viewport).toHaveAttribute("aria-live", "off");
    const item = root.querySelector(".wui-carousel__item");
    expect(item).toHaveAttribute("role", "group");
    expect(item).toHaveAttribute("aria-roledescription", "幻灯片");
    expect(item).toHaveAttribute("aria-label", "1 / 3");
    expect(item.textContent).toBe("一");
    expect(root.querySelector(".wui-carousel__arrow--prev")).toHaveAttribute("aria-label", "上一张");
    expect(root.querySelector(".wui-carousel__arrow--next")).toHaveAttribute("aria-label", "下一张");
    const indicators = root.querySelectorAll(".wui-carousel__indicator");
    expect(indicators).toHaveLength(3);
    expect(indicators[0]).toHaveClass("wui-carousel__indicator--active");
    expect(indicators[0]).toHaveAttribute("aria-current", "true");
    expect(indicators[1]).not.toHaveAttribute("aria-current");
    expect(indicators[0]).toHaveAttribute("aria-label", "第 1 张");

    const empty = render(<ReactCarousel slides={[]} />);
    expect(empty.container.firstChild).toBeNull();
  });

  it("React Carousel arrows, indicators, and keyboard respect loop=false boundaries", () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactCarousel slides={SLIDES} loop={false} defaultCurrent={1} onChange={onChange} />
    );
    const root = container.firstElementChild;
    const indicators = () => Array.from(container.querySelectorAll(".wui-carousel__indicator"));
    const prev = container.querySelector(".wui-carousel__arrow--prev");
    const next = container.querySelector(".wui-carousel__arrow--next");
    expect(indicators()[1]).toHaveClass("wui-carousel__indicator--active");
    expect(prev.disabled).toBe(false);
    expect(next.disabled).toBe(false);

    fireEvent.click(next);
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(indicators()[2]).toHaveClass("wui-carousel__indicator--active");
    expect(indicatorActiveAttr(container, 2)).toBe("true");
    expect(next.disabled).toBe(true);
    fireEvent.click(next);
    expect(onChange).toHaveBeenCalledTimes(1);

    fireEvent.click(prev);
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(indicators()[1]).toHaveClass("wui-carousel__indicator--active");

    fireEvent.click(indicators()[2]);
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(indicators()[2]).toHaveClass("wui-carousel__indicator--active");
    expect(next.disabled).toBe(true);

    fireEvent.keyDown(root, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith(0);
    expect(indicators()[0]).toHaveClass("wui-carousel__indicator--active");
    fireEvent.keyDown(root, { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(indicators()[2]).toHaveClass("wui-carousel__indicator--active");
    fireEvent.keyDown(root, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(indicators()[1]).toHaveClass("wui-carousel__indicator--active");
    fireEvent.keyDown(root, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(indicators()[2]).toHaveClass("wui-carousel__indicator--active");
  });

  it("React Carousel autoplay advances while hover pauses and restores", () => {
    vi.useFakeTimers();
    try {
      const onChange = vi.fn();
      const { container } = render(
        <ReactCarousel slides={SLIDES} autoplay interval={1000} onChange={onChange} />
      );
      const root = container.firstElementChild;
      expect(onChange).not.toHaveBeenCalled();
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith(1);
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(onChange).toHaveBeenLastCalledWith(2);
      expect(onChange).toHaveBeenCalledTimes(2);

      fireEvent.mouseEnter(root);
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(onChange).toHaveBeenCalledTimes(2);

      fireEvent.mouseLeave(root);
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(onChange).toHaveBeenCalledTimes(3);
      expect(onChange).toHaveBeenLastCalledWith(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("React Carousel controlled current, clamping, and indicatorPosition/size class fallbacks", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <ReactCarousel
        slides={SLIDES}
        current={1}
        onChange={onChange}
        indicatorPosition="diagonal"
        size="medium"
        className="extra"
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-carousel", "wui-carousel--medium", "extra");
    expect(root).not.toHaveClass("wui-carousel--indicators-diagonal");
    let indicators = Array.from(container.querySelectorAll(".wui-carousel__indicator"));
    expect(indicators[1]).toHaveClass("wui-carousel__indicator--active");
    expect(container.querySelector(".wui-carousel__item")).toHaveAttribute("aria-label", "2 / 3");

    fireEvent.click(container.querySelector(".wui-carousel__arrow--next"));
    expect(onChange).toHaveBeenLastCalledWith(2);
    indicators = Array.from(container.querySelectorAll(".wui-carousel__indicator"));
    expect(indicators[1]).toHaveClass("wui-carousel__indicator--active");
    fireEvent.click(indicators[1]);
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(onChange).toHaveBeenCalledTimes(2);

    rerender(
      <ReactCarousel
        slides={SLIDES}
        current={99}
        indicatorPosition="left"
        size="default"
        onChange={onChange}
      />
    );
    const rerendered = container.firstElementChild;
    expect(rerendered).toHaveClass("wui-carousel", "wui-carousel--indicators-left");
    expect(rerendered).not.toHaveClass("wui-carousel--medium");
    const clamped = container.querySelectorAll(".wui-carousel__indicator");
    expect(clamped[2]).toHaveClass("wui-carousel__indicator--active");
    expect(container.querySelector(".wui-carousel__arrow--next")).not.toBeDisabled();
  });

  it("Vue Carousel renders scoped/default slots, indicators, empty null, and emits change events", async () => {
    const update = vi.fn();
    const change = vi.fn();
    const slides = [{ label: "甲" }, { label: "乙" }, { label: "丙" }];
    const { host } = await mountVue(() =>
      h(
        VueCarousel,
        {
          slides,
          class: "extra",
          "data-testid": "vc",
          "onUpdate:modelValue": update,
          onChange: change,
        },
        {
          default: ({ index, slide }) =>
            h("span", { class: "slide-text" }, `${index}:${slide.label}`),
        }
      )
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-carousel", "extra");
    expect(root).toHaveAttribute("role", "region");
    expect(root).toHaveAttribute("aria-roledescription", "轮播");
    expect(root).toHaveAttribute("aria-label", "轮播");
    expect(root).toHaveAttribute("data-testid", "vc");
    expect(root.querySelector(".wui-carousel__item .slide-text").textContent).toBe("0:甲");
    const indicators = () => Array.from(root.querySelectorAll(".wui-carousel__indicator"));
    expect(indicators()).toHaveLength(3);
    expect(indicators()[0]).toHaveClass("wui-carousel__indicator--active");
    expect(indicators()[0]).toHaveAttribute("aria-current", "true");

    await clickVue(root.querySelector(".wui-carousel__arrow--next"));
    expect(update).toHaveBeenCalledWith(1);
    expect(change).toHaveBeenCalledWith(1);
    expect(indicators()[1]).toHaveClass("wui-carousel__indicator--active");
    expect(indicators()[1]).toHaveAttribute("aria-current", "true");

    const fallback = await mountVue(() =>
      h(VueCarousel, { slides: ["一", "二"], arrows: false, indicators: false })
    );
    expect(fallback.host.querySelector(".wui-carousel__item").textContent).toBe("一");
    expect(fallback.host.querySelector(".wui-carousel__arrow")).toBeNull();
    expect(fallback.host.querySelector(".wui-carousel__indicators")).toBeNull();

    const empty = await mountVue(() => h(VueCarousel, { slides: [] }));
    expect(empty.host.firstElementChild).toBeNull();
  });

  it("Vue Carousel controlled modelValue clamps and keyboard/loop=false boundaries", async () => {
    const update = vi.fn();
    const change = vi.fn();
    const { host } = await mountVue(() =>
      h(VueCarousel, {
        slides: SLIDES,
        modelValue: 2,
        loop: false,
        "onUpdate:modelValue": update,
        onChange: change,
      })
    );
    const root = host.firstElementChild;
    const indicators = () => Array.from(host.querySelectorAll(".wui-carousel__indicator"));
    const prev = host.querySelector(".wui-carousel__arrow--prev");
    const next = host.querySelector(".wui-carousel__arrow--next");
    expect(indicators()[2]).toHaveClass("wui-carousel__indicator--active");
    expect(next.disabled).toBe(true);
    expect(prev.disabled).toBe(false);

    await clickVue(prev);
    expect(update).toHaveBeenLastCalledWith(1);
    expect(change).toHaveBeenLastCalledWith(1);
    expect(indicators()[2]).toHaveClass("wui-carousel__indicator--active");

    await keydownVue(root, { key: "Home" });
    expect(update).toHaveBeenLastCalledWith(0);
    expect(change).toHaveBeenLastCalledWith(0);
    await keydownVue(root, { key: "End" });
    expect(update).toHaveBeenLastCalledWith(2);
    expect(change).toHaveBeenLastCalledWith(2);
    await keydownVue(root, { key: "ArrowLeft" });
    expect(update).toHaveBeenLastCalledWith(1);
    expect(change).toHaveBeenLastCalledWith(1);

    const clamped = await mountVue(() => h(VueCarousel, { slides: SLIDES, modelValue: 99 }));
    const clampedRoot = clamped.host.firstElementChild;
    expect(
      clampedRoot.querySelectorAll(".wui-carousel__indicator")[2]
    ).toHaveClass("wui-carousel__indicator--active");
    expect(clampedRoot.querySelector(".wui-carousel__item")).toHaveAttribute("aria-label", "3 / 3");
  });
});

function indicatorActiveAttr(container, index) {
  const indicator = container.querySelectorAll(".wui-carousel__indicator")[index];
  return indicator ? indicator.getAttribute("aria-current") : null;
}

describe("Collapse (React + Vue)", () => {
  it("React Collapse exports default === named and renders panels with ARIA, classes, and rest attrs", () => {
    expect(ReactCollapseDefault).toBe(ReactCollapse);
    const { container } = render(
      <ReactCollapse
        items={COLLAPSE_ITEMS}
        defaultActiveKey="1"
        bordered
        size="large"
        className="extra"
        data-testid="collapse"
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass(
      "wui-collapse",
      "wui-collapse--bordered",
      "wui-collapse--large",
      "extra"
    );
    expect(root).toHaveAttribute("data-testid", "collapse");
    const items = root.querySelectorAll(".wui-collapse__item");
    expect(items).toHaveLength(3);
    const headers = root.querySelectorAll("button.wui-collapse__header");
    expect(headers[0]).toHaveAttribute("type", "button");
    expect(headers[0]).toHaveAttribute("aria-expanded", "true");
    expect(headers[1]).toHaveAttribute("aria-expanded", "false");
    expect(headers[1]).not.toHaveAttribute("aria-controls");
    expect(headers[2].disabled).toBe(true);
    expect(headers[2]).toHaveAttribute("aria-expanded", "false");
    const content = root.querySelector(".wui-collapse__content");
    expect(content).toHaveAttribute("role", "region");
    expect(content).toHaveAttribute("id", headers[0].getAttribute("aria-controls"));
    expect(content).toHaveAttribute("aria-labelledby", headers[0].id);
    expect(content.querySelector(".wui-collapse__panel").textContent).toBe("内容一");
    expect(root.querySelectorAll(".wui-collapse__content")).toHaveLength(1);
    expect(headers[0].querySelector(".wui-collapse__arrow")).toHaveAttribute("aria-hidden", "true");
  });

  it("React Collapse accordion toggles panels, skips disabled items, and emits onChange keys", () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactCollapse items={COLLAPSE_ITEMS} accordion onChange={onChange} />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-collapse", "wui-collapse--accordion");
    const headers = () => root.querySelectorAll("button.wui-collapse__header");

    fireEvent.click(headers()[0]);
    expect(onChange).toHaveBeenLastCalledWith(["1"]);
    expect(headers()[0]).toHaveAttribute("aria-expanded", "true");
    expect(root.querySelector(".wui-collapse__panel").textContent).toBe("内容一");

    fireEvent.click(headers()[1]);
    expect(onChange).toHaveBeenLastCalledWith(["2"]);
    expect(headers()[0]).toHaveAttribute("aria-expanded", "false");
    expect(headers()[1]).toHaveAttribute("aria-expanded", "true");
    expect(
      Array.from(root.querySelectorAll(".wui-collapse__panel")).some(
        (el) => el.textContent === "内容二"
      )
    ).toBe(true);

    fireEvent.click(headers()[2]);
    expect(onChange).toHaveBeenCalledTimes(2);
    fireEvent.click(headers()[1]);
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(headers()[1]).toHaveAttribute("aria-expanded", "false");
  });

  it("React Collapse controlled activeKey compares string/number keys and does not mutate internally", () => {
    const onChange = vi.fn();
    const numericItems = [
      { key: 1, title: "一", content: "内容甲" },
      { key: 2, title: "二", content: "内容乙" },
    ];
    const { container, rerender } = render(
      <ReactCollapse items={numericItems} activeKey="2" onChange={onChange} />
    );
    const headers = () => container.querySelectorAll("button.wui-collapse__header");
    expect(headers()[0]).toHaveAttribute("aria-expanded", "false");
    expect(headers()[1]).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(headers()[0]);
    expect(onChange).toHaveBeenLastCalledWith(["2", 1]);
    expect(headers()[0]).toHaveAttribute("aria-expanded", "false");
    expect(headers()[1]).toHaveAttribute("aria-expanded", "true");

    rerender(<ReactCollapse items={numericItems} activeKey={[1, 2]} onChange={onChange} />);
    expect(headers()[0]).toHaveAttribute("aria-expanded", "true");
    expect(headers()[1]).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(headers()[0]);
    expect(onChange).toHaveBeenLastCalledWith([2]);
    expect(headers()[0]).toHaveAttribute("aria-expanded", "true");
    expect(headers()[1]).toHaveAttribute("aria-expanded", "true");
  });

  it("Vue Collapse renders scoped title/default slots, toggles with emits, and skips disabled items", async () => {
    const update = vi.fn();
    const change = vi.fn();
    const titleSlot = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueCollapse,
        {
          items: COLLAPSE_ITEMS,
          defaultValue: "1",
          accordion: true,
          bordered: true,
          size: "small",
          className: "extra",
          class: "from-attrs",
          "data-testid": "vc",
          "onUpdate:modelValue": update,
          onChange: change,
        },
        {
          title: ({ item, index }) => {
            titleSlot(item.key, index);
            return h("strong", null, `T:${item.title}`);
          },
          default: ({ item, index }) => h("em", null, `${index}:${item.content}`),
        }
      )
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass(
      "wui-collapse",
      "wui-collapse--accordion",
      "wui-collapse--bordered",
      "wui-collapse--small",
      "extra",
      "from-attrs"
    );
    expect(root).toHaveAttribute("data-testid", "vc");
    const headers = () => root.querySelectorAll("button.wui-collapse__header");
    expect(Array.from(headers()).map((btn) => btn.querySelector(".wui-collapse__label").textContent)).toEqual([
      "T:第一项",
      "T:第二项",
      "T:禁用项",
    ]);
    expect(titleSlot).toHaveBeenCalledWith("1", 0);
    expect(headers()[0]).toHaveAttribute("aria-expanded", "true");
    expect(headers()[1]).toHaveAttribute("aria-expanded", "false");
    expect(headers()[2].disabled).toBe(true);
    const content = root.querySelector(".wui-collapse__content");
    expect(content).toHaveAttribute("role", "region");
    expect(content).toHaveAttribute("id", headers()[0].getAttribute("aria-controls"));
    expect(content).toHaveAttribute("aria-labelledby", headers()[0].id);
    expect(content.textContent).toBe("0:内容一");

    await clickVue(headers()[1]);
    expect(update).toHaveBeenLastCalledWith(["2"]);
    expect(change).toHaveBeenLastCalledWith(["2"]);
    expect(headers()[0]).toHaveAttribute("aria-expanded", "false");
    expect(headers()[1]).toHaveAttribute("aria-expanded", "true");
    const contents = root.querySelectorAll(".wui-collapse__content");
    expect(Array.from(contents).some((el) => el.textContent === "1:内容二")).toBe(true);

    await clickVue(headers()[2]);
    expect(update).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledTimes(1);
  });

  it("Vue Collapse controlled modelValue normalizes keys and emits without mutating prop", async () => {
    const update = vi.fn();
    const change = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueCollapse,
        {
          items: COLLAPSE_ITEMS,
          modelValue: "1",
          "onUpdate:modelValue": update,
          onChange: change,
        },
        { default: ({ item }) => item.content }
      )
    );
    const root = host.firstElementChild;
    const headers = () => root.querySelectorAll("button.wui-collapse__header");
    expect(headers()[0]).toHaveAttribute("aria-expanded", "true");
    expect(headers()[1]).toHaveAttribute("aria-expanded", "false");

    await clickVue(headers()[1]);
    expect(update).toHaveBeenLastCalledWith(["1", "2"]);
    expect(change).toHaveBeenLastCalledWith(["1", "2"]);
    expect(headers()[0]).toHaveAttribute("aria-expanded", "true");
    expect(headers()[1]).toHaveAttribute("aria-expanded", "false");

    await clickVue(headers()[0]);
    expect(update).toHaveBeenLastCalledWith([]);
    expect(change).toHaveBeenLastCalledWith([]);
    expect(headers()[0]).toHaveAttribute("aria-expanded", "true");
  });
});

describe("Drawer (React + Vue)", () => {
  it("React Drawer exports default === named, renders nothing closed, and open renders dialog with slots and style vars", () => {
    expect(ReactDrawerDefault).toBe(ReactDrawer);
    const { container, rerender, unmount } = render(
      <ReactDrawer open={false} title="详情">
        正文
      </ReactDrawer>
    );
    expect(container.firstChild).toBeNull();
    expect(document.body.style.overflow).toBe("");

    rerender(
      <ReactDrawer
        open
        title="详情"
        footer={<button type="button">确定</button>}
        placement="left"
        width={320}
        height="50%"
        size="large"
        className="extra"
        style={{ color: "rgb(1, 2, 3)" }}
        data-testid="drawer"
      >
        <p className="body-text">正文内容</p>
      </ReactDrawer>
    );
    expect(document.body.style.overflow).toBe("hidden");
    const overlay = container.querySelector(".wui-drawer__overlay");
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    const panel = container.querySelector(".wui-drawer");
    expect(panel).toHaveClass("wui-drawer", "wui-drawer--left", "wui-drawer--large", "extra");
    expect(panel).toHaveAttribute("role", "dialog");
    expect(panel).toHaveAttribute("aria-modal", "true");
    expect(panel).toHaveAttribute("data-testid", "drawer");
    expect(panel.tabIndex).toBe(-1);
    expect(panel.style.getPropertyValue("--wui-drawer-width")).toBe("320px");
    expect(panel.style.getPropertyValue("--wui-drawer-height")).toBe("50%");
    expect(panel.style.color).toBe("rgb(1, 2, 3)");
    const titleEl = panel.querySelector(".wui-drawer__title");
    expect(titleEl.textContent).toBe("详情");
    expect(panel.getAttribute("aria-labelledby")).toBe(titleEl.id);
    expect(panel).not.toHaveAttribute("aria-label");
    const closeBtn = panel.querySelector("button.wui-drawer__close");
    expect(closeBtn).toHaveAttribute("aria-label", "关闭");
    expect(closeBtn.textContent).toBe("×");
    expect(panel.querySelector(".wui-drawer__body .body-text").textContent).toBe("正文内容");
    expect(panel.querySelector(".wui-drawer__footer button").textContent).toBe("确定");

    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("React Drawer handles close button, mask click, Escape, and maskClosable/keyboard/closable false", () => {
    const onClose = vi.fn();
    const { container, rerender } = render(
      <ReactDrawer open onClose={onClose} maskClosable={false} keyboard={false} closable={false}>
        正文
      </ReactDrawer>
    );
    const overlay = container.querySelector(".wui-drawer__overlay");
    let panel = container.querySelector(".wui-drawer");
    expect(panel).toHaveAttribute("aria-label", "抽屉");
    expect(panel).not.toHaveAttribute("aria-labelledby");
    expect(container.querySelector(".wui-drawer__close")).toBeNull();
    fireEvent.click(overlay);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();

    rerender(
      <ReactDrawer open onClose={onClose} title="标题">
        正文
      </ReactDrawer>
    );
    panel = container.querySelector(".wui-drawer");
    const titleEl = panel.querySelector(".wui-drawer__title");
    expect(panel).toHaveAttribute("aria-labelledby", titleEl.id);
    expect(container.querySelector(".wui-drawer__close")).not.toBeNull();

    const esc = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    act(() => {
      document.dispatchEvent(esc);
    });
    expect(esc.defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalledTimes(2);
    fireEvent.click(container.querySelector(".wui-drawer__close"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("React Drawer traps focus, restores focus on unmount, and falls back placement to right", () => {
    const opener = document.createElement("button");
    opener.textContent = "打开";
    document.body.append(opener);
    opener.focus();
    try {
      const { container, unmount } = render(
        <ReactDrawer open onClose={() => {}} placement="diagonal" title="焦点">
          <button type="button" className="first">一</button>
          <button type="button" className="second">二</button>
        </ReactDrawer>
      );
      const panel = container.querySelector(".wui-drawer");
      expect(panel).toHaveClass("wui-drawer--right");
      const closeBtn = panel.querySelector(".wui-drawer__close");
      const first = panel.querySelector(".first");
      const second = panel.querySelector(".second");
      expect(document.activeElement).toBe(closeBtn);

      second.focus();
      expect(document.activeElement).toBe(second);
      fireEvent.keyDown(document, { key: "Tab" });
      expect(document.activeElement).toBe(closeBtn);

      closeBtn.focus();
      fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
      expect(document.activeElement).toBe(second);

      first.focus();
      fireEvent.keyDown(document, { key: "Tab" });
      expect(document.activeElement).toBe(first);

      unmount();
      expect(document.activeElement).toBe(opener);
    } finally {
      opener.remove();
    }
  });

  it("Vue Drawer renders open dialog with attrs/style merge, slots, close and overlay emits", async () => {
    const update = vi.fn();
    const close = vi.fn();
    const { host, unmount } = await mountVue(() =>
      h(
        VueDrawer,
        {
          open: true,
          title: "抽屉标题",
          placement: "bottom",
          width: "400px",
          size: "small",
          className: "extra",
          class: "from-attrs",
          "data-testid": "vd",
          style: { outline: "1px solid red" },
          "onUpdate:open": update,
          onClose: close,
        },
        {
          default: () => h("p", { class: "drawer-body" }, "Vue 内容"),
          footer: () => h("button", { type: "button", class: "footer-btn" }, "保存"),
        }
      )
    );
    expect(document.body.style.overflow).toBe("hidden");
    const overlay = host.querySelector(".wui-drawer__overlay");
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    const panel = host.querySelector(".wui-drawer");
    expect(panel).toHaveClass(
      "wui-drawer",
      "wui-drawer--bottom",
      "wui-drawer--small",
      "extra",
      "from-attrs"
    );
    expect(panel).toHaveAttribute("role", "dialog");
    expect(panel).toHaveAttribute("aria-modal", "true");
    expect(panel).toHaveAttribute("data-testid", "vd");
    expect(panel).toHaveAttribute("tabindex", "-1");
    expect(panel.style.getPropertyValue("--wui-drawer-width")).toBe("400px");
    expect(panel.style.outline).toBe("1px solid red");
    const titleEl = panel.querySelector(".wui-drawer__title");
    expect(titleEl.textContent).toBe("抽屉标题");
    expect(panel.getAttribute("aria-labelledby")).toBe(titleEl.id);
    const closeBtn = panel.querySelector("button.wui-drawer__close");
    expect(closeBtn).toHaveAttribute("aria-label", "关闭");
    expect(panel.querySelector(".wui-drawer__body .drawer-body").textContent).toBe("Vue 内容");
    expect(panel.querySelector(".wui-drawer__footer .footer-btn").textContent).toBe("保存");

    await clickVue(closeBtn);
    expect(update).toHaveBeenLastCalledWith(false);
    expect(close).toHaveBeenCalledTimes(1);
    await clickVue(overlay);
    expect(update).toHaveBeenLastCalledWith(false);
    expect(close).toHaveBeenCalledTimes(2);

    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("Vue Drawer respects closed v-if, footer prop, and closable/maskClosable/keyboard false", async () => {
    const closed = await mountVue(() => h(VueDrawer, { open: false, title: "关闭" }));
    expect(closed.host.firstElementChild).toBeNull();
    expect(document.body.style.overflow).toBe("");

    const update1 = vi.fn();
    const close1 = vi.fn();
    const view1 = await mountVue(() =>
      h(VueDrawer, {
        open: true,
        footer: "底部文字",
        closable: false,
        maskClosable: false,
        keyboard: false,
        "onUpdate:open": update1,
        onClose: close1,
      })
    );
    const overlay1 = view1.host.querySelector(".wui-drawer__overlay");
    const panel1 = view1.host.querySelector(".wui-drawer");
    expect(panel1).toHaveAttribute("aria-label", "抽屉");
    expect(panel1).not.toHaveAttribute("aria-labelledby");
    expect(panel1.querySelector(".wui-drawer__title")).toBeNull();
    expect(panel1.querySelector(".wui-drawer__close")).toBeNull();
    expect(panel1.querySelector(".wui-drawer__footer").textContent).toBe("底部文字");
    await clickVue(overlay1);
    const esc1 = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    await act(async () => {
      document.dispatchEvent(esc1);
      await nextTick();
    });
    expect(update1).not.toHaveBeenCalled();
    expect(close1).not.toHaveBeenCalled();
    view1.unmount();
    expect(document.body.style.overflow).toBe("");

    const update2 = vi.fn();
    const close2 = vi.fn();
    const view2 = await mountVue(() =>
      h(VueDrawer, {
        open: true,
        footer: "脚注",
        "onUpdate:open": update2,
        onClose: close2,
      })
    );
    const overlay2 = view2.host.querySelector(".wui-drawer__overlay");
    const panel2 = view2.host.querySelector(".wui-drawer");
    expect(panel2.querySelector(".wui-drawer__footer").textContent).toBe("脚注");
    await clickVue(overlay2);
    expect(update2).toHaveBeenLastCalledWith(false);
    expect(close2).toHaveBeenCalledTimes(1);
    const esc2 = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    await act(async () => {
      document.dispatchEvent(esc2);
      await nextTick();
    });
    expect(esc2.defaultPrevented).toBe(true);
    expect(update2).toHaveBeenCalledTimes(2);
    expect(close2).toHaveBeenCalledTimes(2);
    await clickVue(panel2.querySelector(".wui-drawer__close"));
    expect(update2).toHaveBeenCalledTimes(3);
    expect(close2).toHaveBeenCalledTimes(3);
  });

  it("Vue Drawer focuses first tabbable, traps Tab, restores body scroll, and standalone closed", async () => {
    const { host, unmount } = await mountVue(() =>
      h(
        VueDrawer,
        { open: true, title: "焦点" },
        {
          default: () => [
            h("button", { type: "button", class: "b1" }, "一"),
            h("button", { type: "button", class: "b2" }, "二"),
          ],
        }
      )
    );
    await flush();
    await flush();
    expect(document.body.style.overflow).toBe("hidden");
    const closeBtn = host.querySelector(".wui-drawer__close");
    const b1 = host.querySelector(".b1");
    const b2 = host.querySelector(".b2");
    expect(document.activeElement).toBe(closeBtn);

    b2.focus();
    await act(async () => {
      fireEvent.keyDown(document, { key: "Tab" });
      await nextTick();
    });
    expect(document.activeElement).toBe(closeBtn);

    closeBtn.focus();
    await act(async () => {
      fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
      await nextTick();
    });
    expect(document.activeElement).toBe(b2);

    b1.focus();
    await act(async () => {
      fireEvent.keyDown(document, { key: "Tab" });
      await nextTick();
    });
    expect(document.activeElement).toBe(b1);

    unmount();
    expect(document.body.style.overflow).toBe("");
  });
});

describe("Pagination (React + Vue)", () => {
  it("React Pagination exports default === named and renders pages, ellipsis, size changer, total, and classes", () => {
    expect(ReactPaginationDefault).toBe(ReactPagination);
    const { container } = render(
      <ReactPagination
        total={95}
        defaultPageSize={10}
        defaultCurrent={1}
        size="large"
        centered
        showTotal
        showSizeChanger
        pageSizeOptions={[10, 20, 50]}
        className="extra"
        data-testid="pager"
      />
    );
    const nav = container.firstElementChild;
    expect(nav.tagName).toBe("NAV");
    expect(nav).toHaveClass(
      "wui-pagination",
      "wui-pagination--large",
      "wui-pagination--centered",
      "extra"
    );
    expect(nav).toHaveAttribute("aria-label", "分页");
    expect(nav).toHaveAttribute("data-testid", "pager");
    const listItems = nav.querySelectorAll(".wui-pagination__items > li");
    expect(listItems).toHaveLength(8);
    const pageButtons = Array.from(nav.querySelectorAll("button.wui-pagination__item"));
    expect(pageButtons.map((btn) => btn.textContent)).toEqual(["1", "2", "3", "4", "5", "6", "10"]);
    expect(pageButtons[0]).toHaveClass("wui-pagination__current");
    expect(pageButtons[0]).toHaveAttribute("aria-current", "page");
    expect(pageButtons[0]).toHaveAttribute("aria-label", "第 1 页");
    expect(pageButtons[1]).not.toHaveAttribute("aria-current");
    const ellipsis = nav.querySelector(".wui-pagination__ellipsis");
    expect(ellipsis).toHaveAttribute("aria-hidden", "true");
    expect(ellipsis.textContent).toBe("…");
    const prev = nav.querySelector(".wui-pagination__prev");
    const next = nav.querySelector(".wui-pagination__next");
    expect(prev).toHaveAttribute("aria-label", "上一页");
    expect(prev.disabled).toBe(true);
    expect(next.disabled).toBe(false);
    expect(nav.querySelector(".wui-pagination__total").textContent).toBe("共 95 条");
    const sizeLabel = nav.querySelector(".wui-pagination__size-label");
    expect(sizeLabel).toHaveAttribute("aria-hidden", "true");
    expect(sizeLabel.textContent).toBe("每页");
    const select = nav.querySelector("select.wui-pagination__size-select");
    expect(select).toHaveAttribute("aria-label", "每页条数");
    expect(select.value).toBe("10");
    expect(Array.from(select.options).map((option) => option.textContent)).toEqual([
      "10 条",
      "20 条",
      "50 条",
    ]);
  });

  it("React Pagination paginates, reports onChange(page, pageSize), and clamps controlled current", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <ReactPagination total={25} pageSize={10} current={2} onChange={onChange} />
    );
    const pageButton = (label) => container.querySelector(`button[aria-label="${label}"]`);
    expect(pageButton("第 2 页")).toHaveAttribute("aria-current", "page");

    fireEvent.click(pageButton("第 3 页"));
    expect(onChange).toHaveBeenLastCalledWith(3, 10);
    expect(pageButton("第 2 页")).toHaveAttribute("aria-current", "page");
    expect(pageButton("第 3 页")).not.toHaveAttribute("aria-current");

    fireEvent.click(pageButton("第 2 页"));
    // 点击当前页不重复触发 onChange
    expect(onChange).toHaveBeenLastCalledWith(3, 10);
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.click(container.querySelector(".wui-pagination__next"));
    expect(onChange).toHaveBeenLastCalledWith(3, 10);
    expect(onChange).toHaveBeenCalledTimes(2);
    fireEvent.click(container.querySelector(".wui-pagination__prev"));
    expect(onChange).toHaveBeenLastCalledWith(1, 10);
    expect(onChange).toHaveBeenCalledTimes(3);

    rerender(<ReactPagination total={25} pageSize={10} current={99} onChange={onChange} />);
    expect(pageButton("第 3 页")).toHaveAttribute("aria-current", "page");
    expect(container.querySelector(".wui-pagination__next").disabled).toBe(true);
    expect(container.querySelector(".wui-pagination__prev").disabled).toBe(false);

    const empty = render(<ReactPagination total={0} />);
    expect(empty.container.querySelectorAll(".wui-pagination__item")).toHaveLength(1);
    expect(empty.container.querySelector(".wui-pagination__prev").disabled).toBe(true);
    expect(empty.container.querySelector(".wui-pagination__next").disabled).toBe(true);
  });

  it("React Pagination size change clamps page, emits onChange, and disabled blocks actions", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <ReactPagination
        total={35}
        defaultPageSize={10}
        defaultCurrent={4}
        showSizeChanger
        pageSizeOptions={[10, 20]}
        onChange={onChange}
      />
    );
    const nav = container.firstElementChild;
    expect(nav.querySelector('button[aria-label="第 4 页"]')).toHaveAttribute("aria-current", "page");
    const select = nav.querySelector("select");
    expect(select.value).toBe("10");

    fireEvent.change(select, { target: { value: "20" } });
    expect(onChange).toHaveBeenLastCalledWith(2, 20);
    expect(select.value).toBe("20");
    const pages = Array.from(nav.querySelectorAll("button.wui-pagination__item"));
    expect(pages.map((btn) => btn.textContent)).toEqual(["1", "2"]);
    expect(pages[1]).toHaveAttribute("aria-current", "page");
    expect(nav.querySelector(".wui-pagination__next").disabled).toBe(true);

    rerender(
      <ReactPagination
        total={35}
        defaultPageSize={10}
        defaultCurrent={4}
        showSizeChanger
        pageSizeOptions={[10, 20]}
        onChange={onChange}
        disabled
      />
    );
    expect(nav.querySelector(".wui-pagination__next").disabled).toBe(true);
    expect(nav.querySelector(".wui-pagination__prev").disabled).toBe(true);
    expect(nav.querySelector("select").disabled).toBe(true);
    expect(pages.every((btn) => btn.disabled)).toBe(true);
    fireEvent.click(pages[0]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("Vue Pagination renders pages/select/total, emits update events, and updates uncontrolled state", async () => {
    const update = vi.fn();
    const change = vi.fn();
    const sizeUpdate = vi.fn();
    const { host } = await mountVue(() =>
      h(VuePagination, {
        total: 95,
        defaultPageSize: 10,
        defaultValue: 1,
        showSizeChanger: true,
        showTotal: true,
        pageSizeOptions: [10, 20, 50],
        size: "small",
        centered: true,
        className: "extra",
        class: "from-attrs",
        "data-testid": "vp",
        "onUpdate:modelValue": update,
        onChange: change,
        "onUpdate:pageSize": sizeUpdate,
      })
    );
    const nav = host.firstElementChild;
    expect(nav.tagName).toBe("NAV");
    expect(nav).toHaveClass(
      "wui-pagination",
      "wui-pagination--small",
      "wui-pagination--centered",
      "extra",
      "from-attrs"
    );
    expect(nav).toHaveAttribute("aria-label", "分页");
    expect(nav).toHaveAttribute("data-testid", "vp");
    expect(nav.querySelectorAll(".wui-pagination__items > li")).toHaveLength(8);
    expect(nav.querySelector(".wui-pagination__ellipsis").textContent).toBe("…");
    expect(nav.querySelector(".wui-pagination__total").textContent).toBe("共 95 条");
    expect(nav.querySelector(".wui-pagination__prev").disabled).toBe(true);
    const select = nav.querySelector("select.wui-pagination__size-select");
    expect(select.value).toBe("10");
    expect(Array.from(select.options).map((option) => option.textContent.trim())).toEqual([
      "10 条",
      "20 条",
      "50 条",
    ]);
    const pageButton = (label) => nav.querySelector(`button[aria-label="${label}"]`);
    expect(pageButton("第 1 页")).toHaveAttribute("aria-current", "page");

    await clickVue(nav.querySelector(".wui-pagination__next"));
    expect(update).toHaveBeenLastCalledWith(2);
    expect(change).toHaveBeenLastCalledWith(2, 10);
    expect(pageButton("第 2 页")).toHaveAttribute("aria-current", "page");
    expect(pageButton("第 2 页")).toHaveClass("wui-pagination__current");

    await clickVue(pageButton("第 6 页"));
    expect(update).toHaveBeenLastCalledWith(6);
    expect(change).toHaveBeenLastCalledWith(6, 10);
    expect(pageButton("第 6 页")).toHaveAttribute("aria-current", "page");

    await changeVue(select, { target: { value: "20" } });
    expect(sizeUpdate).toHaveBeenLastCalledWith(20);
    expect(update).toHaveBeenLastCalledWith(5);
    expect(change).toHaveBeenLastCalledWith(5, 20);
    expect(select.value).toBe("20");
    expect(pageButton("第 5 页")).toHaveAttribute("aria-current", "page");
    expect(nav.querySelector(".wui-pagination__ellipsis")).toBeNull();
  });

  it("Vue Pagination controlled modelValue/pageSize clamp and disabled blocks events", async () => {
    const update = vi.fn();
    const change = vi.fn();
    const { host } = await mountVue(() =>
      h(VuePagination, {
        total: 25,
        pageSize: 10,
        defaultPageSize: 50,
        modelValue: 2,
        "onUpdate:modelValue": update,
        onChange: change,
      })
    );
    const nav = host.firstElementChild;
    const pageButton = (label) => nav.querySelector(`button[aria-label="${label}"]`);
    expect(pageButton("第 2 页")).toHaveAttribute("aria-current", "page");
    expect(nav.querySelectorAll("button.wui-pagination__item")).toHaveLength(3);

    await clickVue(pageButton("第 3 页"));
    expect(update).toHaveBeenLastCalledWith(3);
    expect(change).toHaveBeenLastCalledWith(3, 10);
    expect(pageButton("第 2 页")).toHaveAttribute("aria-current", "page");
    await clickVue(pageButton("第 2 页"));
    // 点击当前页不重复触发事件
    expect(update).toHaveBeenLastCalledWith(3);
    expect(change).toHaveBeenLastCalledWith(3, 10);
    expect(update).toHaveBeenCalledTimes(1);

    const clamped = await mountVue(() =>
      h(VuePagination, { total: 25, pageSize: 10, modelValue: 99 })
    );
    const clampedNav = clamped.host.firstElementChild;
    expect(clampedNav.querySelector('button[aria-label="第 3 页"]')).toHaveAttribute("aria-current", "page");
    expect(clampedNav.querySelector(".wui-pagination__next").disabled).toBe(true);
    expect(clampedNav.querySelector(".wui-pagination__prev").disabled).toBe(false);

    const dUpdate = vi.fn();
    const dChange = vi.fn();
    const disabledView = await mountVue(() =>
      h(VuePagination, {
        total: 25,
        disabled: true,
        "onUpdate:modelValue": dUpdate,
        onChange: dChange,
      })
    );
    const dNav = disabledView.host.firstElementChild;
    const dButtons = Array.from(dNav.querySelectorAll("button"));
    expect(dButtons.every((btn) => btn.disabled)).toBe(true);
    await clickVue(dNav.querySelector('button[aria-label="第 1 页"]'));
    expect(dUpdate).not.toHaveBeenCalled();
    expect(dChange).not.toHaveBeenCalled();
  });
});

describe("Breadcrumb (React + Vue)", () => {
  it("React Breadcrumb has no default export and renders link/current items, separators, and rest attrs", () => {
    expect(ReactBreadcrumbModule.default).toBeUndefined();
    expect(typeof ReactBreadcrumb).toBe("function");
    expect(typeof ReactBreadcrumbItem).toBe("function");
    const { container } = render(
      <ReactBreadcrumb separator="→" className="extra" id="bc" data-testid="breadcrumb">
        <ReactBreadcrumbItem href="/home" data-testid="i1">
          首页
        </ReactBreadcrumbItem>
        <ReactBreadcrumbItem separator="" data-testid="i2">
          当前
        </ReactBreadcrumbItem>
      </ReactBreadcrumb>
    );
    const nav = container.firstElementChild;
    expect(nav.tagName).toBe("NAV");
    expect(nav).toHaveClass("wui-breadcrumb", "extra");
    expect(nav).toHaveAttribute("aria-label", "面包屑导航");
    expect(nav).toHaveAttribute("id", "bc");
    expect(nav).toHaveAttribute("data-testid", "breadcrumb");
    const ol = nav.querySelector("ol.wui-breadcrumb__list");
    expect(ol).not.toBeNull();
    const items = ol.querySelectorAll("li.wui-breadcrumb__item");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveAttribute("data-testid", "i1");
    const link = items[0].querySelector("a.wui-breadcrumb__link");
    expect(link).toHaveAttribute("href", "/home");
    expect(link.textContent).toBe("首页");
    const sep = items[0].querySelector(".wui-breadcrumb__separator");
    expect(sep).toHaveAttribute("aria-hidden", "true");
    expect(sep.querySelector(".wui-breadcrumb__separator-text").textContent).toBe("→");
    expect(items[1]).toHaveAttribute("data-testid", "i2");
    expect(items[1].querySelector("a")).toBeNull();
    const current = items[1].querySelector("span.wui-breadcrumb__current");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current.textContent).toBe("当前");
    expect(items[1].querySelector(".wui-breadcrumb__separator")).toBeNull();
  });

  it("React Breadcrumb separator variants map to modifier classes and item separator overrides context", () => {
    const { container, rerender } = render(
      <ReactBreadcrumb separator="arrow" aria-label="位置">
        <ReactBreadcrumbItem>一</ReactBreadcrumbItem>
        <ReactBreadcrumbItem separator="|">二</ReactBreadcrumbItem>
      </ReactBreadcrumb>
    );
    let nav = container.firstElementChild;
    expect(nav).toHaveClass("wui-breadcrumb", "wui-breadcrumb--separator-arrow");
    expect(nav).toHaveAttribute("aria-label", "位置");
    const seps = () => Array.from(container.querySelectorAll(".wui-breadcrumb__separator-text"));
    expect(seps().map((el) => el.textContent)).toEqual([">", "|"]);

    rerender(
      <ReactBreadcrumb separator="slash">
        <ReactBreadcrumbItem>一</ReactBreadcrumbItem>
        <ReactBreadcrumbItem>二</ReactBreadcrumbItem>
      </ReactBreadcrumb>
    );
    nav = container.firstElementChild;
    expect(nav).toHaveClass("wui-breadcrumb--separator-slash");
    expect(nav).toHaveAttribute("aria-label", "面包屑导航");
    expect(seps().map((el) => el.textContent)).toEqual(["/", "/"]);

    rerender(
      <ReactBreadcrumb separator="»">
        <ReactBreadcrumbItem>一</ReactBreadcrumbItem>
      </ReactBreadcrumb>
    );
    nav = container.firstElementChild;
    expect(nav).toHaveClass("wui-breadcrumb");
    expect(nav).not.toHaveClass("wui-breadcrumb--separator-slash");
    expect(seps().map((el) => el.textContent)).toEqual(["»"]);
  });

  it("Vue Breadcrumb provides separator to items, merges attrs, and renders link/current items", async () => {
    const { host } = await mountVue(() =>
      h(
        VueBreadcrumb,
        {
          separator: "arrow",
          className: "extra",
          class: "from-attrs",
          "data-testid": "vbc",
          "aria-label": "位置",
        },
        {
          default: () => [
            h(VueBreadcrumbItem, { href: "/a" }, { default: () => "首页" }),
            h(
              VueBreadcrumbItem,
              { className: "cur", "data-testid": "vitem" },
              { default: () => "当前" }
            ),
          ],
        }
      )
    );
    const nav = host.firstElementChild;
    expect(nav.tagName).toBe("NAV");
    expect(nav).toHaveClass("wui-breadcrumb", "wui-breadcrumb--separator-arrow", "extra", "from-attrs");
    expect(nav).toHaveAttribute("aria-label", "位置");
    expect(nav).toHaveAttribute("data-testid", "vbc");
    const ol = nav.querySelector("ol.wui-breadcrumb__list");
    expect(ol).not.toBeNull();
    const items = ol.querySelectorAll("li.wui-breadcrumb__item");
    expect(items).toHaveLength(2);
    const link = items[0].querySelector("a.wui-breadcrumb__link");
    expect(link).toHaveAttribute("href", "/a");
    expect(link.textContent).toBe("首页");
    expect(items[0].querySelector(".wui-breadcrumb__separator-text").textContent).toBe(">");
    expect(items[1]).toHaveClass("wui-breadcrumb__item", "cur");
    expect(items[1]).toHaveAttribute("data-testid", "vitem");
    expect(items[1].querySelector("a")).toBeNull();
    const current = items[1].querySelector("span.wui-breadcrumb__current");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current.textContent).toBe("当前");
    expect(items[1].querySelector(".wui-breadcrumb__separator-text").textContent).toBe(">");
  });

  it("Vue BreadcrumbItem supports standalone fallback, empty/custom separators, and default root aria", async () => {
    const standalone = await mountVue(() =>
      h(VueBreadcrumbItem, { href: "/x" }, { default: () => "孤" })
    );
    const li = standalone.host.firstElementChild;
    expect(li).toHaveClass("wui-breadcrumb__item");
    expect(li.querySelector("a.wui-breadcrumb__link")).toHaveAttribute("href", "/x");
    expect(li.querySelector(".wui-breadcrumb__separator-text").textContent).toBe("/");

    const emptySep = await mountVue(() =>
      h(VueBreadcrumbItem, { separator: "" }, { default: () => "无分隔" })
    );
    const emptyLi = emptySep.host.firstElementChild;
    expect(emptyLi.querySelector(".wui-breadcrumb__separator")).toBeNull();
    expect(emptyLi.querySelector("span.wui-breadcrumb__current").textContent).toBe("无分隔");

    const customSep = await mountVue(() =>
      h(VueBreadcrumbItem, { separator: "›" }, { default: () => "自定义" })
    );
    expect(customSep.host.querySelector(".wui-breadcrumb__separator-text").textContent).toBe("›");

    const rootDefault = await mountVue(() =>
      h(
        VueBreadcrumb,
        null,
        {
          default: () => h(VueBreadcrumbItem, null, { default: () => "默认" }),
        }
      )
    );
    const nav = rootDefault.host.firstElementChild;
    expect(nav).toHaveClass("wui-breadcrumb");
    expect(nav).not.toHaveClass("wui-breadcrumb--separator-slash");
    expect(nav).toHaveAttribute("aria-label", "面包屑导航");
    expect(nav.querySelector(".wui-breadcrumb__separator-text").textContent).toBe("/");
  });
});

describe("Menu (React + Vue)", () => {
  it("React Menu has no default export and renders menubar/menu roles, items, selected/disabled ARIA, icons, and rest attrs", () => {
    expect(ReactMenuModule.default).toBeUndefined();
    expect(typeof ReactMenu).toBe("function");
    expect(typeof ReactMenuItem).toBe("function");
    expect(typeof ReactMenuSubmenu).toBe("function");
    const { container } = render(
      <ReactMenu mode="horizontal" className="extra" id="menu" data-testid="menu">
        <ReactMenuItem
          icon={<span data-testid="ic">★</span>}
          label="文件"
          selected
          onClick={() => {}}
        />
        <ReactMenuItem label="禁用" disabled />
      </ReactMenu>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("UL");
    expect(root).toHaveClass("wui-menu", "wui-menu--horizontal", "extra");
    expect(root).toHaveAttribute("role", "menubar");
    expect(root).toHaveAttribute("aria-orientation", "horizontal");
    expect(root).toHaveAttribute("id", "menu");
    expect(root).toHaveAttribute("data-testid", "menu");
    const items = root.querySelectorAll('li[role="menuitem"]');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveClass("wui-menu__item", "wui-menu__item--selected");
    expect(items[0]).toHaveAttribute("aria-current", "true");
    expect(items[0].tabIndex).toBe(0);
    expect(items[0].querySelector(".wui-menu__icon [data-testid='ic']").textContent).toBe("★");
    expect(items[0].querySelector(".wui-menu__label").textContent).toBe("文件");
    expect(items[1]).toHaveClass("wui-menu__item", "wui-menu__item--disabled");
    expect(items[1]).toHaveAttribute("aria-disabled", "true");
    expect(items[1]).not.toHaveAttribute("aria-current");
    expect(items[1].tabIndex).toBe(-1);

    const vertical = render(
      <ReactMenu>
        <ReactMenuItem label="垂直" />
      </ReactMenu>
    );
    const vRoot = vertical.container.firstElementChild;
    expect(vRoot).toHaveClass("wui-menu", "wui-menu--vertical");
    expect(vRoot).toHaveAttribute("role", "menu");
    expect(vRoot).toHaveAttribute("aria-orientation", "vertical");
  });

  it("React Menu keyboard roving skips disabled items and Enter/Space invoke onClick", () => {
    const onClickA = vi.fn();
    const onClickB = vi.fn();
    const onClickC = vi.fn();
    const { container } = render(
      <ReactMenu>
        <ReactMenuItem label="A" onClick={onClickA} />
        <ReactMenuItem label="B" disabled onClick={onClickB} />
        <ReactMenuItem label="C" onClick={onClickC} />
      </ReactMenu>
    );
    const items = () => Array.from(container.querySelectorAll('li[role="menuitem"]'));
    expect(items()[0].tabIndex).toBe(0);
    expect(items()[2].tabIndex).toBe(-1);

    fireEvent.keyDown(items()[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(items()[2]);
    expect(items()[2].tabIndex).toBe(0);
    expect(items()[0].tabIndex).toBe(-1);

    fireEvent.keyDown(items()[2], { key: "ArrowUp" });
    expect(document.activeElement).toBe(items()[0]);
    fireEvent.keyDown(items()[0], { key: "End" });
    expect(document.activeElement).toBe(items()[2]);
    fireEvent.keyDown(items()[2], { key: "Home" });
    expect(document.activeElement).toBe(items()[0]);

    const ev = fireEvent.keyDown(items()[0], { key: "Enter" });
    expect(ev).toBe(false);
    expect(onClickA).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(items()[2], { key: " " });
    expect(onClickC).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(items()[1], { key: "Enter" });
    expect(onClickB).not.toHaveBeenCalled();
    expect(onClickA).toHaveBeenCalledTimes(1);
  });

  it("React MenuSubmenu toggles open, keeps child clicks inside list, and focuses child on ArrowRight/Escape", () => {
    const onOpenChange = vi.fn();
    const subClick = vi.fn();
    const { container } = render(
      <ReactMenu>
        <ReactMenuSubmenu label="更多" onOpenChange={onOpenChange}>
          <ReactMenuItem label="子项" onClick={subClick} />
        </ReactMenuSubmenu>
      </ReactMenu>
    );
    const trigger = container.querySelector(".wui-menu__submenu");
    const list = trigger.querySelector("ul.wui-menu__submenu-list");
    const child = list.querySelector('li[role="menuitem"]');
    expect(trigger).toHaveAttribute("role", "menuitem");
    expect(trigger).toHaveAttribute("aria-haspopup", "true");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveClass("wui-menu__submenu--open");
    expect(list).toHaveAttribute("role", "menu");
    expect(child.querySelector(".wui-menu__label").textContent).toBe("子项");

    fireEvent.keyDown(trigger, { key: "ArrowRight" });
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveClass("wui-menu__submenu--open");
    expect(document.activeElement).toBe(child);

    fireEvent.keyDown(child, { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(child);
    expect(subClick).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onOpenChange).toHaveBeenCalledTimes(4);
  });

  it("React MenuSubmenu controlled open reports intent only, renders closed list, and honors disabled", () => {
    const onOpenChange = vi.fn();
    const { container, rerender } = render(
      <ReactMenu>
        <ReactMenuSubmenu label="受控" open={false} onOpenChange={onOpenChange}>
          <ReactMenuItem label="受控子项" />
        </ReactMenuSubmenu>
      </ReactMenu>
    );
    let trigger = container.querySelector(".wui-menu__submenu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveClass("wui-menu__submenu--open");
    expect(container.querySelector('.wui-menu__submenu-list [role="menuitem"]')).not.toBeNull();

    fireEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    rerender(
      <ReactMenu>
        <ReactMenuSubmenu label="受控" open onOpenChange={onOpenChange}>
          <ReactMenuItem label="受控子项" />
        </ReactMenuSubmenu>
      </ReactMenu>
    );
    trigger = container.querySelector(".wui-menu__submenu");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveClass("wui-menu__submenu--open");

    rerender(
      <ReactMenu>
        <ReactMenuSubmenu label="受控" open disabled onOpenChange={onOpenChange}>
          <ReactMenuItem label="受控子项" />
        </ReactMenuSubmenu>
      </ReactMenu>
    );
    trigger = container.querySelector(".wui-menu__submenu");
    expect(trigger).toHaveAttribute("aria-disabled", "true");
    expect(trigger).toHaveClass("wui-menu__submenu--disabled");
    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("Vue Menu exposes createMenuLevel and renders roles, roving tabindex, clicks, and keyboard", async () => {
    expect(typeof createMenuLevel).toBe("function");
    const level = createMenuLevel();
    expect(typeof level.setElement).toBe("function");
    expect(typeof level.applyRoving).toBe("function");
    expect(typeof level.moveFocus).toBe("function");
    expect(typeof level.focusEdge).toBe("function");
    expect(typeof level.closeParent).toBe("function");

    const clickFirst = vi.fn();
    const clickThird = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueMenu,
        {
          mode: "horizontal",
          className: "extra",
          class: "from-attrs",
          id: "vmenu",
        },
        {
          default: () => [
            h(VueMenuItem, {
              label: "文件",
              icon: "★",
              selected: true,
              onClick: clickFirst,
            }),
            h(VueMenuItem, { label: "禁用", disabled: true }),
            h(VueMenuItem, { label: "编辑", onClick: clickThird }),
          ],
        }
      )
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("UL");
    expect(root).toHaveClass("wui-menu", "wui-menu--horizontal", "extra", "from-attrs");
    expect(root).toHaveAttribute("role", "menubar");
    expect(root).toHaveAttribute("aria-orientation", "horizontal");
    expect(root).toHaveAttribute("id", "vmenu");
    const items = () => Array.from(root.querySelectorAll('li[role="menuitem"]'));
    expect(items()).toHaveLength(3);
    expect(items()[0]).toHaveClass("wui-menu__item", "wui-menu__item--selected");
    expect(items()[0]).toHaveAttribute("aria-current", "true");
    expect(items()[0].querySelector(".wui-menu__icon").textContent).toBe("★");
    expect(items()[0].querySelector(".wui-menu__label").textContent).toBe("文件");
    expect(items()[1]).toHaveClass("wui-menu__item", "wui-menu__item--disabled");
    expect(items()[1]).toHaveAttribute("aria-disabled", "true");
    expect(items()[0].getAttribute("tabindex")).toBe("0");
    expect(items()[1].getAttribute("tabindex")).toBe("-1");
    expect(items()[2].getAttribute("tabindex")).toBe("-1");

    await clickVue(items()[0]);
    expect(clickFirst).toHaveBeenCalledTimes(1);
    await clickVue(items()[1]);
    expect(clickFirst).toHaveBeenCalledTimes(1);

    await keydownVue(items()[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(items()[2]);
    expect(items()[2].getAttribute("tabindex")).toBe("0");
    expect(items()[0].getAttribute("tabindex")).toBe("-1");

    await keydownVue(items()[2], { key: "Enter" });
    expect(clickThird).toHaveBeenCalledTimes(1);
    await keydownVue(items()[2], { key: "ArrowUp" });
    expect(document.activeElement).toBe(items()[0]);

    const vertical = await mountVue(() =>
      h(VueMenu, null, { default: () => h(VueMenuItem, { label: "垂直" }) })
    );
    const vRoot = vertical.host.firstElementChild;
    expect(vRoot).toHaveClass("wui-menu", "wui-menu--vertical");
    expect(vRoot).toHaveAttribute("role", "menu");
    expect(vRoot).toHaveAttribute("aria-orientation", "vertical");
  });

  it("Vue MenuItem submenu supports open events, child focus/escape return, clicks, and controlled open", async () => {
    const openCalls = [];
    const changeCalls = [];
    const subClick = vi.fn();
    const parentClick = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueMenu,
        null,
        {
          default: () =>
            h(
              VueMenuItem,
              {
                label: "更多",
                submenu: true,
                "onUpdate:open": (value) => openCalls.push(value),
                onOpenChange: (value) => changeCalls.push(value),
                onClick: parentClick,
              },
              {
                default: () =>
                  h(VueMenuItem, { label: "子项", onClick: subClick }),
              }
            ),
        }
      )
    );
    const trigger = host.querySelector(".wui-menu__submenu");
    const list = trigger.querySelector("ul.wui-menu__submenu-list");
    const child = list.querySelector('li[role="menuitem"]');
    expect(trigger).toHaveAttribute("role", "menuitem");
    expect(trigger).toHaveAttribute("aria-haspopup", "true");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveClass("wui-menu__submenu--open");
    expect(list).toHaveAttribute("role", "menu");
    expect(child.querySelector(".wui-menu__label").textContent).toBe("子项");

    await keydownVue(trigger, { key: "ArrowRight" });
    expect(openCalls).toEqual([true]);
    expect(changeCalls).toEqual([true]);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveClass("wui-menu__submenu--open");
    expect(document.activeElement).toBe(child);

    await keydownVue(child, { key: "Escape" });
    expect(openCalls).toEqual([true, false]);
    expect(changeCalls).toEqual([true, false]);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(trigger);

    await clickVue(child);
    expect(subClick).toHaveBeenCalledTimes(1);
    expect(parentClick).not.toHaveBeenCalled();
    await clickVue(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(parentClick).toHaveBeenCalledTimes(1);
    await clickVue(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(openCalls).toEqual([true, false, true, false]);

    const controlledUpdate = vi.fn();
    const controlled = await mountVue(() =>
      h(
        VueMenu,
        null,
        {
          default: () =>
            h(
              VueMenuItem,
              {
                label: "受控",
                submenu: true,
                open: false,
                "onUpdate:open": controlledUpdate,
              },
              { default: () => h(VueMenuItem, { label: "子" }) }
            ),
        }
      )
    );
    const ctrlTrigger = controlled.host.querySelector(".wui-menu__submenu");
    expect(ctrlTrigger).toHaveAttribute("aria-expanded", "false");
    await clickVue(ctrlTrigger);
    expect(controlledUpdate).toHaveBeenCalledWith(true);
    expect(ctrlTrigger).toHaveAttribute("aria-expanded", "false");
  });
});
