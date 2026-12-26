import { act } from "react";
import { cleanup, render } from "@testing-library/react";
import { createApp, h, nextTick } from "vue";

import ReactRow, { Row as ReactRowNamed } from "../components/react/row.jsx";
import ReactColumn, { Column as ReactColumnNamed } from "../components/react/column.jsx";

import VueRow from "../components/vue/row.vue";
import VueColumn from "../components/vue/column.vue";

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

describe("Row (React + Vue)", () => {
  it("React Row renders the default root class and default variant classes", () => {
    const { container } = render(
      <ReactRowNamed>
        <span>a</span>
        <span>b</span>
      </ReactRowNamed>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-row");
    expect(root).toHaveClass("wui-row--justify-start");
    expect(root).toHaveClass("wui-row--align-stretch");
    expect(root).toHaveClass("wui-row--gap-md");
    expect(root).not.toHaveClass("wui-row--wrap");
  });

  it("React Row renders children directly as flex items without a wrapper", () => {
    const { container } = render(
      <ReactRowNamed>
        <span>a</span>
        <span>b</span>
      </ReactRowNamed>
    );
    const root = container.firstElementChild;
    expect(root.children).toHaveLength(2);
    expect(root.children[0].tagName).toBe("SPAN");
    expect(root.children[0].textContent).toBe("a");
    expect(root.querySelectorAll(".wui-row__item")).toHaveLength(0);
  });

  it("React Row emits a modifier class for each justify value", () => {
    const values = [
      "start",
      "center",
      "end",
      "space-between",
      "space-around",
      "space-evenly",
      "stretch",
    ];
    for (const value of values) {
      const { container, unmount } = render(
        <ReactRowNamed justify={value}>
          <span>a</span>
        </ReactRowNamed>
      );
      expect(container.firstElementChild).toHaveClass(`wui-row--justify-${value}`);
      unmount();
    }
  });

  it("React Row emits a modifier class for each align value", () => {
    const values = ["start", "center", "end", "stretch"];
    for (const value of values) {
      const { container, unmount } = render(
        <ReactRowNamed align={value}>
          <span>a</span>
        </ReactRowNamed>
      );
      expect(container.firstElementChild).toHaveClass(`wui-row--align-${value}`);
      unmount();
    }
  });

  it("React Row emits a gap modifier class and the wrap modifier class", () => {
    const { container } = render(
      <ReactRowNamed gap="lg" wrap>
        <span>a</span>
      </ReactRowNamed>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-row--gap-lg");
    expect(root).toHaveClass("wui-row--wrap");
    expect(root).not.toHaveClass("wui-row--gap-md");
  });

  it("React Row writes a numeric gap into the local CSS variable", () => {
    const { container } = render(
      <ReactRowNamed gap={12}>
        <span>a</span>
      </ReactRowNamed>
    );
    const root = container.firstElementChild;
    expect(root.style.getPropertyValue("--wui-row-gap")).toBe("12px");
    expect(root).not.toHaveClass("wui-row--gap-md");
  });

  it("React Row wraps each child in wui-row__item with flex-grow when weights are given", () => {
    const { container } = render(
      <ReactRowNamed weights={[1, 3]}>
        <span>a</span>
        <span>b</span>
      </ReactRowNamed>
    );
    const root = container.firstElementChild;
    const items = root.querySelectorAll(".wui-row__item");
    expect(items).toHaveLength(2);
    expect(items[0].style.flexGrow).toBe("1");
    expect(items[1].style.flexGrow).toBe("3");
    expect(items[0].tagName).toBe("DIV");
    expect(items[0].textContent).toBe("a");
    expect(items[1].textContent).toBe("b");
    expect(root.children).toHaveLength(2);
  });

  it("React Row appends className and forwards the rest props to the root", () => {
    const { container } = render(
      <ReactRowNamed className="extra" id="row-1" data-testid="row">
        <span>a</span>
      </ReactRowNamed>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-row");
    expect(root).toHaveClass("extra");
    expect(root).toHaveAttribute("id", "row-1");
    expect(root).toHaveAttribute("data-testid", "row");
  });

  it("React Row default export is the same component", () => {
    expect(ReactRow).toBe(ReactRowNamed);
  });

  it("React Row forwards style to the root and keeps the numeric gap variable", () => {
    const { container } = render(
      <ReactRowNamed gap={12} style={{ color: "red" }}>
        <span>a</span>
      </ReactRowNamed>
    );
    const root = container.firstElementChild;
    expect(root.style.color).toBe("red");
    expect(root.style.getPropertyValue("--wui-row-gap")).toBe("12px");
  });

  it("Vue Row renders the default root class and default variant classes", async () => {
    const { host } = await mountVue(() =>
      h(VueRow, null, { default: () => [h("span", "a"), h("span", "b")] })
    );
    const root = host.querySelector(".wui-row");
    expect(root).not.toBeNull();
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-row--justify-start");
    expect(root).toHaveClass("wui-row--align-stretch");
    expect(root).toHaveClass("wui-row--gap-md");
    expect(root).not.toHaveClass("wui-row--wrap");
  });

  it("Vue Row renders children directly as flex items without a wrapper", async () => {
    const { host } = await mountVue(() =>
      h(VueRow, null, { default: () => [h("span", "a"), h("span", "b")] })
    );
    const root = host.querySelector(".wui-row");
    expect(root.children).toHaveLength(2);
    expect(root.children[0].tagName).toBe("SPAN");
    expect(root.querySelectorAll(".wui-row__item")).toHaveLength(0);
  });

  it("Vue Row applies justify, align, gap and wrap modifiers", async () => {
    const { host } = await mountVue(() =>
      h(
        VueRow,
        { justify: "space-between", align: "center", gap: "sm", wrap: true },
        { default: () => [h("span", "a")] }
      )
    );
    const root = host.querySelector(".wui-row");
    expect(root).toHaveClass("wui-row--justify-space-between");
    expect(root).toHaveClass("wui-row--align-center");
    expect(root).toHaveClass("wui-row--gap-sm");
    expect(root).toHaveClass("wui-row--wrap");
  });

  it("Vue Row writes a numeric gap into the local CSS variable", async () => {
    const { host } = await mountVue(() =>
      h(VueRow, { gap: 12 }, { default: () => [h("span", "a")] })
    );
    const root = host.querySelector(".wui-row");
    expect(root.style.getPropertyValue("--wui-row-gap")).toBe("12px");
    expect(root).not.toHaveClass("wui-row--gap-md");
  });

  it("Vue Row wraps each child in wui-row__item with flex-grow when weights are given", async () => {
    const { host } = await mountVue(() =>
      h(VueRow, { weights: [1, 3] }, { default: () => [h("span", "a"), h("span", "b")] })
    );
    const root = host.querySelector(".wui-row");
    const items = root.querySelectorAll(".wui-row__item");
    expect(items).toHaveLength(2);
    expect(items[0].style.flexGrow).toBe("1");
    expect(items[1].style.flexGrow).toBe("3");
    expect(items[0].textContent).toBe("a");
  });

  it("Vue Row forwards attrs to the root element", async () => {
    const { host } = await mountVue(() =>
      h(VueRow, { id: "vue-row" }, { default: () => [h("span", "a")] })
    );
    expect(host.querySelector(".wui-row")).toHaveAttribute("id", "vue-row");
  });

  it("Vue Row merges attrs style with the numeric gap variable", async () => {
    const { host } = await mountVue(() =>
      h(VueRow, { gap: 12, style: { color: "red" } }, { default: () => [h("span", "a")] })
    );
    const root = host.querySelector(".wui-row");
    expect(root.style.color).toBe("red");
    expect(root.style.getPropertyValue("--wui-row-gap")).toBe("12px");
  });
});

describe("Column (React + Vue)", () => {
  it("React Column renders the default root class and default variant classes", () => {
    const { container } = render(
      <ReactColumnNamed>
        <span>a</span>
        <span>b</span>
      </ReactColumnNamed>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-column");
    expect(root).toHaveClass("wui-column--justify-start");
    expect(root).toHaveClass("wui-column--align-stretch");
    expect(root).toHaveClass("wui-column--gap-md");
    expect(root).not.toHaveClass("wui-column--wrap");
  });

  it("React Column renders children directly as flex items without a wrapper", () => {
    const { container } = render(
      <ReactColumnNamed>
        <span>a</span>
        <span>b</span>
      </ReactColumnNamed>
    );
    const root = container.firstElementChild;
    expect(root.children).toHaveLength(2);
    expect(root.children[0].tagName).toBe("SPAN");
    expect(root.querySelectorAll(".wui-column__item")).toHaveLength(0);
  });

  it("React Column emits a modifier class for each justify value", () => {
    const values = [
      "start",
      "center",
      "end",
      "space-between",
      "space-around",
      "space-evenly",
      "stretch",
    ];
    for (const value of values) {
      const { container, unmount } = render(
        <ReactColumnNamed justify={value}>
          <span>a</span>
        </ReactColumnNamed>
      );
      expect(container.firstElementChild).toHaveClass(`wui-column--justify-${value}`);
      unmount();
    }
  });

  it("React Column emits a modifier class for each align value", () => {
    const values = ["start", "center", "end", "stretch"];
    for (const value of values) {
      const { container, unmount } = render(
        <ReactColumnNamed align={value}>
          <span>a</span>
        </ReactColumnNamed>
      );
      expect(container.firstElementChild).toHaveClass(`wui-column--align-${value}`);
      unmount();
    }
  });

  it("React Column emits a gap modifier class and the wrap modifier class", () => {
    const { container } = render(
      <ReactColumnNamed gap="sm" wrap>
        <span>a</span>
      </ReactColumnNamed>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-column--gap-sm");
    expect(root).toHaveClass("wui-column--wrap");
    expect(root).not.toHaveClass("wui-column--gap-md");
  });

  it("React Column writes a numeric gap into the local CSS variable", () => {
    const { container } = render(
      <ReactColumnNamed gap={12}>
        <span>a</span>
      </ReactColumnNamed>
    );
    const root = container.firstElementChild;
    expect(root.style.getPropertyValue("--wui-column-gap")).toBe("12px");
    expect(root).not.toHaveClass("wui-column--gap-md");
  });

  it("React Column wraps each child in wui-column__item with flex-grow when weights are given", () => {
    const { container } = render(
      <ReactColumnNamed weights={[2, 1]}>
        <span>a</span>
        <span>b</span>
      </ReactColumnNamed>
    );
    const root = container.firstElementChild;
    const items = root.querySelectorAll(".wui-column__item");
    expect(items).toHaveLength(2);
    expect(items[0].style.flexGrow).toBe("2");
    expect(items[1].style.flexGrow).toBe("1");
    expect(items[0].textContent).toBe("a");
    expect(root.children).toHaveLength(2);
  });

  it("React Column appends className and forwards the rest props to the root", () => {
    const { container } = render(
      <ReactColumnNamed className="extra" id="column-1">
        <span>a</span>
      </ReactColumnNamed>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-column");
    expect(root).toHaveClass("extra");
    expect(root).toHaveAttribute("id", "column-1");
  });

  it("React Column default export is the same component", () => {
    expect(ReactColumn).toBe(ReactColumnNamed);
  });

  it("Vue Column renders the default root class and default variant classes", async () => {
    const { host } = await mountVue(() =>
      h(VueColumn, null, { default: () => [h("span", "a"), h("span", "b")] })
    );
    const root = host.querySelector(".wui-column");
    expect(root).not.toBeNull();
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-column--justify-start");
    expect(root).toHaveClass("wui-column--align-stretch");
    expect(root).toHaveClass("wui-column--gap-md");
  });

  it("Vue Column renders children directly as flex items without a wrapper", async () => {
    const { host } = await mountVue(() =>
      h(VueColumn, null, { default: () => [h("span", "a"), h("span", "b")] })
    );
    const root = host.querySelector(".wui-column");
    expect(root.children).toHaveLength(2);
    expect(root.children[0].tagName).toBe("SPAN");
    expect(root.querySelectorAll(".wui-column__item")).toHaveLength(0);
  });

  it("Vue Column applies justify, align, gap and wrap modifiers", async () => {
    const { host } = await mountVue(() =>
      h(
        VueColumn,
        { justify: "center", align: "end", gap: "lg", wrap: true },
        { default: () => [h("span", "a")] }
      )
    );
    const root = host.querySelector(".wui-column");
    expect(root).toHaveClass("wui-column--justify-center");
    expect(root).toHaveClass("wui-column--align-end");
    expect(root).toHaveClass("wui-column--gap-lg");
    expect(root).toHaveClass("wui-column--wrap");
  });

  it("Vue Column writes a numeric gap into the local CSS variable", async () => {
    const { host } = await mountVue(() =>
      h(VueColumn, { gap: 12 }, { default: () => [h("span", "a")] })
    );
    const root = host.querySelector(".wui-column");
    expect(root.style.getPropertyValue("--wui-column-gap")).toBe("12px");
  });

  it("Vue Column wraps each child in wui-column__item with flex-grow when weights are given", async () => {
    const { host } = await mountVue(() =>
      h(VueColumn, { weights: [2, 1] }, { default: () => [h("span", "a"), h("span", "b")] })
    );
    const root = host.querySelector(".wui-column");
    const items = root.querySelectorAll(".wui-column__item");
    expect(items).toHaveLength(2);
    expect(items[0].style.flexGrow).toBe("2");
    expect(items[1].style.flexGrow).toBe("1");
    expect(items[0].textContent).toBe("a");
  });
});
