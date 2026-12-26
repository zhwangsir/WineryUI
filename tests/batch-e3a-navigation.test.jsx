import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createApp, h, nextTick } from "vue";

import ReactTextLink, { TextLink as ReactTextLinkNamed } from "../components/react/link.jsx";
import ReactSectionLabel, { SectionLabel as ReactSectionLabelNamed } from "../components/react/section-label.jsx";
import ReactHairlineCard, { HairlineCard as ReactHairlineCardNamed } from "../components/react/hairline-card.jsx";
import ReactPullQuote, { PullQuote as ReactPullQuoteNamed } from "../components/react/pull-quote.jsx";
import ReactDescriptions, {
  Descriptions as ReactDescriptionsNamed,
  DescriptionsItem as ReactDescriptionsItem,
} from "../components/react/descriptions.jsx";
import ReactImage, { Image as ReactImageNamed } from "../components/react/image.jsx";
import ReactList, { List as ReactListNamed, ListItem as ReactListItem } from "../components/react/list.jsx";
import ReactLayout, {
  Layout as ReactLayoutNamed,
  LayoutHeader,
  LayoutFooter,
  LayoutContent,
  LayoutSider,
} from "../components/react/layout.jsx";

import VueTextLink from "../components/vue/link.vue";
import VueSectionLabel from "../components/vue/section-label.vue";
import VueHairlineCard from "../components/vue/hairline-card.vue";
import VuePullQuote from "../components/vue/pull-quote.vue";
import VueDescriptions from "../components/vue/descriptions.vue";
import VueDescriptionsItem from "../components/vue/descriptions-item.vue";
import VueImage from "../components/vue/image.vue";
import VueList from "../components/vue/list.vue";
import VueListItem from "../components/vue/list-item.vue";
import VueLayout from "../components/vue/layout.vue";
import VueLayoutHeader from "../components/vue/layout-header.vue";
import VueLayoutFooter from "../components/vue/layout-footer.vue";
import VueLayoutContent from "../components/vue/layout-content.vue";
import VueLayoutSider from "../components/vue/layout-sider.vue";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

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

async function dispatchVue(el, event) {
  await act(async () => {
    el.dispatchEvent(event);
    await nextTick();
  });
}

function stubMatchMedia(matchesFor) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query) => ({
      matches: Boolean(matchesFor(query)),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  );
}

beforeEach(() => {
  stubMatchMedia(() => false);
});

afterEach(() => {
  cleanup();
  vueUnmounts.splice(0).reverse().forEach((unmount) => unmount());
  vi.unstubAllGlobals();
});

describe("TextLink (React + Vue)", () => {
  it("React TextLink exports default === named, forwards attrs, and accent toggles class", () => {
    expect(ReactTextLink).toBe(ReactTextLinkNamed);
    const onClick = vi.fn();
    const { container } = render(
      <ReactTextLink
        href="/docs"
        aria-label="文档入口"
        className="custom-link"
        data-testid="lnk"
        onClick={(event) => {
          event.preventDefault();
          onClick(event);
        }}
      >
        Docs
      </ReactTextLink>
    );
    const link = container.firstElementChild;
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).toHaveAttribute("aria-label", "文档入口");
    expect(link).toHaveAttribute("data-testid", "lnk");
    // ...rest spread 在 className 之后，传入 className 会整体覆盖基础类
    expect(link.className).toBe("custom-link");
    expect(link).not.toHaveClass("wui-link");
    expect(link.textContent).toBe("Docs");
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);

    const { container: accentContainer } = render(
      <ReactTextLink accent>Accent</ReactTextLink>
    );
    const accentLink = accentContainer.firstElementChild;
    expect(accentLink).toHaveClass("wui-link", "wui-link--accent");
    expect(accentLink).not.toHaveAttribute("aria-label");
  });

  it("Vue TextLink renders slot with ariaLabel, accent class, and merged attrs", async () => {
    const onClick = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueTextLink,
        {
          href: "/vue-docs",
          accent: true,
          ariaLabel: "Vue 文档",
          class: "extra-link",
          "data-testid": "vlnk",
          onClick: (event) => {
            event.preventDefault();
            onClick(event);
          },
        },
        { default: () => "Docs" }
      )
    );
    const link = host.firstElementChild;
    expect(link.tagName).toBe("A");
    expect(link).toHaveClass("wui-link", "wui-link--accent", "extra-link");
    expect(link).toHaveAttribute("href", "/vue-docs");
    expect(link).toHaveAttribute("aria-label", "Vue 文档");
    expect(link).toHaveAttribute("data-testid", "vlnk");
    expect(link.textContent).toBe("Docs");
    await clickVue(link);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0]).toBeInstanceOf(MouseEvent);

    const plainView = await mountVue(() =>
      h(VueTextLink, null, { default: () => "Plain" })
    );
    const plainLink = plainView.host.firstElementChild;
    expect(plainLink).toHaveClass("wui-link");
    expect(plainLink).not.toHaveClass("wui-link--accent");
    expect(plainLink).not.toHaveAttribute("aria-label");
  });
});

describe("SectionLabel (React + Vue)", () => {
  it("React SectionLabel drops undeclared props and renders only base span", () => {
    expect(ReactSectionLabel).toBe(ReactSectionLabelNamed);
    const { container } = render(
      <ReactSectionLabel className="custom" data-testid="sl">
        Section
      </ReactSectionLabel>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("SPAN");
    expect(root.className).toBe("wui-section-label");
    expect(root).not.toHaveAttribute("data-testid");
    expect(root.textContent).toBe("Section");
  });

  it("Vue SectionLabel renders slot and merges fallthrough attrs onto span", async () => {
    const { host } = await mountVue(() =>
      h(
        VueSectionLabel,
        { class: "extra", style: { color: "rgb(1, 2, 3)" }, "data-testid": "vsl" },
        { default: () => "章节" }
      )
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("SPAN");
    expect(root).toHaveClass("wui-section-label", "extra");
    expect(root.style.color).toBe("rgb(1, 2, 3)");
    expect(root).toHaveAttribute("data-testid", "vsl");
    expect(root.textContent).toBe("章节");
  });
});

describe("HairlineCard (React + Vue)", () => {
  it("React HairlineCard renders media/title/meta and non-declared className overrides base class", () => {
    expect(ReactHairlineCard).toBe(ReactHairlineCardNamed);
    const { container } = render(
      <ReactHairlineCard
        image="/cover.jpg"
        imageAlt="封面"
        title="标题"
        meta="2026-12-21"
        className="custom-card"
        data-testid="hc"
      >
        正文
      </ReactHairlineCard>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("ARTICLE");
    expect(root.className).toBe("custom-card");
    expect(root).not.toHaveClass("wui-hairline-card");
    expect(root).toHaveAttribute("data-testid", "hc");
    const media = root.querySelector(".wui-hairline-card__media");
    expect(media).not.toBeNull();
    const img = media.querySelector("img");
    expect(img).toHaveAttribute("src", "/cover.jpg");
    expect(img).toHaveAttribute("alt", "封面");
    expect(img).toHaveAttribute("loading", "lazy");
    expect(root.querySelector("h3.wui-hairline-card__title").textContent).toBe("标题");
    expect(root.querySelector(".wui-hairline-card__meta").textContent).toBe("2026-12-21");
    expect(root.textContent).toContain("正文");
  });

  it("React HairlineCard omits optional sections and defaults imageAlt to empty string", () => {
    const { container } = render(<ReactHairlineCard>仅正文</ReactHairlineCard>);
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-hairline-card");
    expect(root.querySelector(".wui-hairline-card__media")).toBeNull();
    expect(root.querySelector("h3")).toBeNull();
    expect(root.querySelector(".wui-hairline-card__meta")).toBeNull();
    expect(root.textContent).toBe("仅正文");

    const { container: imageOnly } = render(
      <ReactHairlineCard image="/only.jpg" />
    );
    const img = imageOnly.querySelector("img");
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute("alt", "");
  });

  it("Vue HairlineCard renders article structure with slot, attrs merge, and no motion style", async () => {
    const { host } = await mountVue(() =>
      h(
        VueHairlineCard,
        { image: "/v.jpg", title: "V 标题", meta: "META", class: "vc", "data-testid": "vhc" },
        { default: () => "Vue 正文" }
      )
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("ARTICLE");
    expect(root).toHaveClass("wui-hairline-card", "vc");
    expect(root).toHaveAttribute("data-testid", "vhc");
    expect(root).not.toHaveAttribute("style");
    const img = root.querySelector(".wui-hairline-card__media img");
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute("src", "/v.jpg");
    expect(img).toHaveAttribute("alt", "");
    expect(img).toHaveAttribute("loading", "lazy");
    expect(root.querySelector("h3.wui-hairline-card__title").textContent).toBe("V 标题");
    expect(root.querySelector(".wui-hairline-card__meta").textContent).toBe("META");
    expect(root.textContent).toContain("Vue 正文");

    const minimal = await mountVue(() =>
      h(VueHairlineCard, null, { default: () => "仅正文" })
    );
    const minimalRoot = minimal.host.firstElementChild;
    expect(minimalRoot).toHaveClass("wui-hairline-card");
    expect(minimalRoot.querySelector(".wui-hairline-card__media")).toBeNull();
    expect(minimalRoot.querySelector("h3")).toBeNull();
    expect(minimalRoot.querySelector(".wui-hairline-card__meta")).toBeNull();
    expect(minimalRoot.textContent).toBe("仅正文");
  });
});

describe("PullQuote (React + Vue)", () => {
  it("React PullQuote renders mark, body and cite footer while ignoring extra props", () => {
    expect(ReactPullQuote).toBe(ReactPullQuoteNamed);
    const { container } = render(
      <ReactPullQuote cite="作者" className="ignored" data-testid="pq">
        引用正文
      </ReactPullQuote>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("BLOCKQUOTE");
    expect(root.className).toBe("wui-pull-quote");
    expect(root).not.toHaveAttribute("data-testid");
    const mark = root.querySelector(".wui-pull-quote__mark");
    expect(mark).toHaveAttribute("aria-hidden", "true");
    expect(mark.textContent).toBe("\u201C");
    expect(root.querySelector("p.wui-pull-quote__body").textContent).toBe("引用正文");
    expect(root.querySelector("footer.wui-pull-quote__cite").textContent).toBe("— 作者");

    const { container: noCite } = render(<ReactPullQuote>无出处</ReactPullQuote>);
    expect(noCite.querySelector(".wui-pull-quote__cite")).toBeNull();
  });

  it("Vue PullQuote renders slot, optional cite, and merged attrs", async () => {
    const { host } = await mountVue(() =>
      h(
        VuePullQuote,
        { cite: "来源", class: "pq-extra", "data-testid": "vpq" },
        { default: () => "Vue 引文" }
      )
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("BLOCKQUOTE");
    expect(root).toHaveClass("wui-pull-quote", "pq-extra");
    expect(root).toHaveAttribute("data-testid", "vpq");
    const mark = root.querySelector(".wui-pull-quote__mark");
    expect(mark).toHaveAttribute("aria-hidden", "true");
    expect(mark.textContent).toBe("\u201C");
    expect(root.querySelector("p.wui-pull-quote__body").textContent).toBe("Vue 引文");
    expect(root.querySelector("footer.wui-pull-quote__cite").textContent).toBe("— 来源");

    const noCite = await mountVue(() =>
      h(VuePullQuote, null, { default: () => "无出处" })
    );
    expect(noCite.host.querySelector(".wui-pull-quote__cite")).toBeNull();
  });
});

describe("Descriptions (React + Vue)", () => {
  it("React Descriptions exports item, renders items in horizontal table with header and row packing", () => {
    expect(ReactDescriptions).toBe(ReactDescriptionsNamed);
    expect(ReactDescriptions.Item).toBe(ReactDescriptionsItem);
    const items = [
      { label: "名称", children: "Winery" },
      { label: "状态", children: <span data-testid="st">在线</span>, span: 2 },
      { label: "版本", children: "1.0" },
    ];
    const { container } = render(
      <ReactDescriptions
        title="详情"
        extra="操作"
        items={items}
        className="extra-desc"
        data-testid="desc"
      />
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-descriptions", "extra-desc");
    expect(root).not.toHaveClass("wui-descriptions--default");
    expect(root).toHaveAttribute("data-testid", "desc");
    expect(root.querySelector(".wui-descriptions__title").textContent).toBe("详情");
    expect(root.querySelector(".wui-descriptions__extra").textContent).toBe("操作");
    const rows = root.querySelectorAll("tbody tr");
    expect(rows).toHaveLength(2);
    expect(rows[0].querySelectorAll("th[scope='row']")).toHaveLength(2);
    expect(rows[0].querySelectorAll("td")).toHaveLength(2);
    expect(rows[0].querySelector("th").textContent).toBe("名称");
    expect(rows[0].querySelector("td").textContent).toBe("Winery");
    expect(screen.getByTestId("st").textContent).toBe("在线");
    expect(rows[1].querySelector("th").textContent).toBe("版本");
    expect(rows[1].querySelector("td").textContent).toBe("1.0");

    const { container: noHeader } = render(<ReactDescriptions items={[{ label: "A", children: "1" }]} />);
    expect(noHeader.querySelector(".wui-descriptions__header")).toBeNull();
  });

  it("React Descriptions applies bordered/vertical/size classes and caps spans with responsive columns", () => {
    stubMatchMedia((query) => query === "(min-width: 768px)");
    const items = [
      { label: "A", children: "1", span: 5 },
      { label: "B", children: "2" },
      { label: "C", children: "3" },
    ];
    const { container } = render(
      <ReactDescriptions
        layout="vertical"
        bordered
        size="small"
        column={{ xs: 1, md: 2 }}
        items={items}
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass(
      "wui-descriptions",
      "wui-descriptions--bordered",
      "wui-descriptions--vertical",
      "wui-descriptions--small"
    );
    const rows = root.querySelectorAll("tbody tr");
    // 响应式列数在 md 命中为 2：span5 封顶为 2 独占首行，B/C 合为第二行
    expect(rows).toHaveLength(2);
    const firstCell = rows[0].querySelector("td.wui-descriptions__cell");
    expect(firstCell).toHaveAttribute("colspan", "2");
    expect(firstCell.querySelector(".wui-descriptions__label").textContent).toBe("A");
    expect(firstCell.querySelector(".wui-descriptions__content").textContent).toBe("1");
    expect(rows[0].querySelectorAll("td")).toHaveLength(1);
    expect(rows[1].querySelectorAll("td.wui-descriptions__cell")).toHaveLength(2);
  });

  it("React Descriptions children mode packs DescriptionsItem rows and applies className", () => {
    const { container } = render(
      <ReactDescriptions column={2}>
        <ReactDescriptionsItem label="A" className="lbl-a" data-testid="drop-a">
          1
        </ReactDescriptionsItem>
        <ReactDescriptionsItem label="B">2</ReactDescriptionsItem>
        <ReactDescriptionsItem label="C" span={2} className="lbl-c">
          3
        </ReactDescriptionsItem>
      </ReactDescriptions>
    );
    const rows = container.querySelectorAll("tbody tr");
    expect(rows).toHaveLength(2);
    const firstTh = rows[0].querySelector("th");
    expect(firstTh).toHaveClass("wui-descriptions__label", "lbl-a");
    expect(firstTh).toHaveAttribute("scope", "row");
    expect(firstTh).not.toHaveAttribute("data-testid");
    expect(rows[0].querySelectorAll("td")).toHaveLength(2);
    expect(rows[1].querySelector("th")).toHaveClass("lbl-c");
    expect(rows[1].querySelector("td").textContent).toBe("3");

    const { container: vertical } = render(
      <ReactDescriptions column={2} layout="vertical">
        <ReactDescriptionsItem label="V" span={5} className="cell-v">
          内容
        </ReactDescriptionsItem>
      </ReactDescriptions>
    );
    const cell = vertical.querySelector("td.wui-descriptions__cell");
    expect(cell).toHaveClass("cell-v");
    expect(cell).toHaveAttribute("colspan", "2");
    expect(cell.querySelector(".wui-descriptions__label").textContent).toBe("V");
    expect(cell.querySelector(".wui-descriptions__content").textContent).toBe("内容");
  });

  it("Vue Descriptions renders items, VNode label/content, header extra slot, and empty extra block", async () => {
    const items = [
      { label: "名称", children: "Winery" },
      { label: h("strong", null, "状态"), children: h("span", { "data-testid": "vst" }, "在线"), span: 2 },
    ];
    const { host } = await mountVue(() =>
      h(VueDescriptions, {
        title: "详情",
        items,
        className: "extra-desc",
        "data-testid": "vdesc",
      })
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-descriptions", "extra-desc");
    expect(root).toHaveAttribute("data-testid", "vdesc");
    expect(root.querySelector(".wui-descriptions__title").textContent).toBe("详情");
    // Vue 在 header 渲染时总是输出 .wui-descriptions__extra 容器（即使没有 extra）
    const extraDiv = root.querySelector(".wui-descriptions__extra");
    expect(extraDiv).not.toBeNull();
    expect(extraDiv.textContent).toBe("");
    const rows = root.querySelectorAll("tbody tr");
    expect(rows).toHaveLength(1);
    expect(rows[0].querySelectorAll("th[scope='row']")).toHaveLength(2);
    expect(rows[0].querySelector("th").textContent).toBe("名称");
    expect(rows[0].querySelector("strong").textContent).toBe("状态");
    expect(root.querySelector("[data-testid='vst']").textContent).toBe("在线");

    const withExtra = await mountVue(() =>
      h(
        VueDescriptions,
        { title: "详情", items: [{ label: "A", children: "1" }] },
        { extra: () => h("span", { class: "extra-slot" }, "复制") }
      )
    );
    expect(withExtra.host.querySelector(".wui-descriptions__extra .extra-slot").textContent).toBe("复制");
  });

  it("Vue Descriptions applies vertical/bordered/size classes and caps colSpan with responsive column", async () => {
    stubMatchMedia((query) => query === "(min-width: 768px)");
    const items = [
      { label: "A", children: "1", span: 5 },
      { label: "B", children: "2" },
      { label: "C", children: "3" },
    ];
    const { host } = await mountVue(() =>
      h(VueDescriptions, {
        layout: "vertical",
        bordered: true,
        size: "small",
        column: { xs: 1, md: 2 },
        items,
        className: "custom-desc",
        "data-testid": "vdesc2",
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass(
      "wui-descriptions",
      "wui-descriptions--bordered",
      "wui-descriptions--vertical",
      "wui-descriptions--small",
      "custom-desc"
    );
    expect(root).toHaveAttribute("data-testid", "vdesc2");
    const rows = root.querySelectorAll("tbody tr");
    expect(rows).toHaveLength(2);
    const cell = rows[0].querySelector("td.wui-descriptions__cell");
    expect(cell).toHaveAttribute("colspan", "2");
    expect(cell.querySelector(".wui-descriptions__label").textContent).toBe("A");
    expect(cell.querySelector(".wui-descriptions__content").textContent).toBe("1");
    expect(rows[1].querySelectorAll("td.wui-descriptions__cell")).toHaveLength(2);
  });

  it("Vue Descriptions children mode renders DescriptionsItem with injected layout and attrs on th or td", async () => {
    const { host } = await mountVue(() =>
      h(
        VueDescriptions,
        { column: 2 },
        {
          default: () => [
            h(
              VueDescriptionsItem,
              { label: "A", "data-testid": "vitem-a" },
              { default: () => "1" }
            ),
            h(VueDescriptionsItem, { label: "B" }, { default: () => "2" }),
            h(VueDescriptionsItem, { label: "C", span: 2 }, { default: () => "3" }),
          ],
        }
      )
    );
    const rows = host.querySelectorAll("tbody tr");
    expect(rows).toHaveLength(2);
    const firstTh = rows[0].querySelector("th");
    expect(firstTh).toHaveAttribute("scope", "row");
    expect(firstTh).toHaveClass("wui-descriptions__label");
    expect(firstTh).toHaveAttribute("data-testid", "vitem-a");
    expect(rows[0].querySelectorAll("td")).toHaveLength(2);
    expect(rows[1].querySelector("td").textContent).toBe("3");

    const verticalView = await mountVue(() =>
      h(
        VueDescriptions,
        { column: 2, layout: "vertical" },
        {
          default: () => [
            h(
              VueDescriptionsItem,
              { label: "V", span: 5, "data-testid": "vitem-v" },
              { default: () => "内容" }
            ),
          ],
        }
      )
    );
    const cell = verticalView.host.querySelector("td.wui-descriptions__cell");
    expect(cell).toHaveAttribute("colspan", "2");
    expect(cell).toHaveAttribute("data-testid", "vitem-v");
    expect(cell.querySelector(".wui-descriptions__label").textContent).toBe("V");
    expect(cell.querySelector(".wui-descriptions__content").textContent).toBe("内容");

    const standalone = await mountVue(() =>
      h(
        VueDescriptionsItem,
        { label: "独立", "data-testid": "vitem-solo" },
        { default: () => "独立内容" }
      )
    );
    // 无 provide 时 inject 默认 vertical=false、cols=3，渲染 th + td
    expect(standalone.host.querySelector("th.wui-descriptions__label").textContent).toBe("独立");
    expect(standalone.host.querySelector("th.wui-descriptions__label")).toHaveAttribute("data-testid", "vitem-solo");
    expect(standalone.host.querySelector("td.wui-descriptions__content").textContent).toBe("独立内容");
  });
});

describe("Image (React + Vue)", () => {
  it("React Image starts in loading placeholder, promotes to previewable button after load, and forwards rest to img", () => {
    expect(ReactImage).toBe(ReactImageNamed);
    const onLoad = vi.fn();
    const { container } = render(
      <ReactImage src="/a.png" alt="示例" onLoad={onLoad} data-testid="img" />
    );
    const root = container.querySelector(".wui-image");
    expect(root).not.toBeNull();
    const img = root.querySelector("img.wui-image__img");
    expect(img).toHaveAttribute("src", "/a.png");
    expect(img).toHaveAttribute("alt", "示例");
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("data-testid", "img");
    expect(img.style.objectFit).toBe("fill");
    expect(img.getAttribute("role")).toBeNull();
    expect(img).not.toHaveAttribute("tabindex");
    expect(root.querySelector(".wui-image__placeholder")).not.toBeNull();

    fireEvent.load(img);
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(root.querySelector(".wui-image__placeholder")).toBeNull();
    expect(img).toHaveClass("wui-image__img--previewable");
    expect(img).toHaveAttribute("role", "button");
    expect(img).toHaveAttribute("tabindex", "0");
    expect(img).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("React Image falls back to fallback src then shows error placeholder with custom or default text", () => {
    const onError = vi.fn();
    const { container } = render(
      <ReactImage
        src="/broken.png"
        fallback="/fallback.png"
        placeholder={<span data-testid="ph">加载中</span>}
        onError={onError}
      />
    );
    const root = container.querySelector(".wui-image");
    const img = root.querySelector("img.wui-image__img");
    expect(root.querySelector(".wui-image__placeholder").textContent).toBe("加载中");

    fireEvent.error(img);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(img).toHaveAttribute("src", "/fallback.png");
    expect(root.querySelector(".wui-image__placeholder")).not.toHaveClass(
      "wui-image__placeholder--error"
    );

    fireEvent.error(img);
    expect(onError).toHaveBeenCalledTimes(2);
    const errorPlaceholder = root.querySelector(".wui-image__placeholder--error");
    expect(errorPlaceholder).not.toBeNull();
    expect(errorPlaceholder.textContent).toBe("加载中");

    const { container: noFallback } = render(<ReactImage src="/bad.png" />);
    const badImg = noFallback.querySelector("img.wui-image__img");
    fireEvent.error(badImg);
    const defaultError = noFallback.querySelector(".wui-image__placeholder--error");
    expect(defaultError).not.toBeNull();
    expect(defaultError.textContent).toBe("加载失败");
  });

  it("React Image opens dialog preview, handles zoom/rotate/reset, stops content click, and restores focus on Escape/overlay", () => {
    const onClick = vi.fn();
    const { container } = render(
      <ReactImage src="/p.png" alt="预览图" onClick={onClick} />
    );
    const img = container.querySelector("img.wui-image__img");
    fireEvent.load(img);
    img.focus();
    fireEvent.click(img);
    expect(onClick).toHaveBeenCalledTimes(1);

    const dialog = screen.getByRole("dialog", { name: "图片预览" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "关闭" }));
    const content = dialog.querySelector(".wui-image__preview-content");
    expect(content.style.transform).toBe("scale(1) rotate(0deg)");

    fireEvent.click(screen.getByRole("button", { name: "放大" }));
    expect(content.style.transform).toBe("scale(1.2) rotate(0deg)");
    fireEvent.click(screen.getByRole("button", { name: "旋转" }));
    expect(content.style.transform).toBe("scale(1.2) rotate(90deg)");
    fireEvent.click(screen.getByRole("button", { name: "缩小" }));
    expect(content.style.transform).toBe("scale(1) rotate(90deg)");
    fireEvent.click(screen.getByRole("button", { name: "重置" }));
    expect(content.style.transform).toBe("scale(1) rotate(0deg)");

    fireEvent.click(content);
    expect(screen.getByRole("dialog", { name: "图片预览" })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(img);

    fireEvent.click(img);
    const dialog2 = screen.getByRole("dialog", { name: "图片预览" });
    fireEvent.click(dialog2);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("React Image supports keyboard Enter/Space preview and drops user onKeyDown; preview=false disables role and dialog", () => {
    const onKeyDown = vi.fn();
    const { container } = render(
      <ReactImage src="/off.png" alt="关闭预览" preview={false} onKeyDown={onKeyDown} />
    );
    const offImg = container.querySelector("img.wui-image__img");
    fireEvent.load(offImg);
    expect(offImg.getAttribute("role")).toBeNull();
    fireEvent.keyDown(offImg, { key: "Enter" });
    expect(onKeyDown).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();

    const { container: onContainer } = render(
      <ReactImage src="/on.png" alt="键盘预览" />
    );
    const img = onContainer.querySelector("img.wui-image__img");
    fireEvent.load(img);
    fireEvent.keyDown(img, { key: "Enter" });
    expect(screen.getByRole("dialog", { name: "图片预览" })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.keyDown(img, { key: " " });
    expect(screen.getByRole("dialog", { name: "图片预览" })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("React Image resets status to loading when src changes", () => {
    const { container, rerender } = render(
      <ReactImage src="/one.png" alt="换源" fallback="/f.png" />
    );
    const img = container.querySelector("img.wui-image__img");
    fireEvent.load(img);
    expect(img).toHaveAttribute("role", "button");
    expect(container.querySelector(".wui-image__placeholder")).toBeNull();

    rerender(<ReactImage src="/two.png" alt="换源" />);
    const nextImg = container.querySelector("img.wui-image__img");
    expect(nextImg).toHaveAttribute("src", "/two.png");
    expect(nextImg.getAttribute("role")).toBeNull();
    expect(container.querySelector(".wui-image__placeholder")).not.toBeNull();
  });

  it("Vue Image renders loading placeholder, numeric px styles, attrs on img, and className on wrapper", async () => {
    const { host } = await mountVue(() =>
      h(VueImage, {
        src: "/v.png",
        alt: "V 图",
        width: 120,
        height: 80,
        fit: "cover",
        className: "box",
        class: "img-extra",
        "data-testid": "vimg",
        style: { opacity: 0.5 },
        placeholder: "载入中",
      })
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-image", "box");
    expect(root).not.toHaveAttribute("data-testid");
    expect(root).not.toHaveAttribute("style");
    const img = root.querySelector("img.wui-image__img");
    expect(img).toHaveAttribute("src", "/v.png");
    expect(img).toHaveAttribute("alt", "V 图");
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("data-testid", "vimg");
    expect(img).toHaveClass("wui-image__img", "img-extra");
    expect(img.style.width).toBe("120px");
    expect(img.style.height).toBe("80px");
    expect(img.style.objectFit).toBe("cover");
    expect(img.style.opacity).toBe("0.5");
    expect(root.querySelector(".wui-image__placeholder").textContent).toBe("载入中");
    expect(img.getAttribute("role")).toBeNull();

    const slotView = await mountVue(() =>
      h(
        VueImage,
        { src: "/slot.png", placeholder: "回退" },
        { placeholder: () => h("span", { class: "slot-ph" }, "插槽占位") }
      )
    );
    expect(slotView.host.querySelector(".wui-image__placeholder .slot-ph").textContent).toBe("插槽占位");
  });

  it("Vue Image emits load/click, opens previewable dialog, zooms/rotates/resets, closes on Escape/overlay and restores focus", async () => {
    const onLoad = vi.fn();
    const onClick = vi.fn();
    const { host } = await mountVue(() =>
      h(VueImage, { src: "/v2.png", alt: "预览", onLoad, onClick })
    );
    const root = host.firstElementChild;
    const img = root.querySelector("img.wui-image__img");
    await dispatchVue(img, new Event("load"));
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(onLoad.mock.calls[0][0]).toBeInstanceOf(Event);
    expect(img).toHaveClass("wui-image__img--previewable");
    expect(img).toHaveAttribute("role", "button");
    expect(img).toHaveAttribute("tabindex", "0");
    expect(img).toHaveAttribute("aria-haspopup", "dialog");

    img.focus();
    await clickVue(img);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0]).toBeInstanceOf(MouseEvent);
    let dialog = host.querySelector(".wui-image__preview");
    expect(dialog).not.toBeNull();
    expect(dialog).toHaveAttribute("role", "dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("aria-label", "图片预览");
    expect(document.activeElement).toBe(host.querySelector('button[aria-label="关闭"]'));
    const content = dialog.querySelector(".wui-image__preview-content");
    expect(content.style.transform).toBe("scale(1) rotate(0deg)");

    await clickVue(host.querySelector('button[aria-label="放大"]'));
    expect(content.style.transform).toBe("scale(1.2) rotate(0deg)");
    await clickVue(host.querySelector('button[aria-label="旋转"]'));
    expect(content.style.transform).toBe("scale(1.2) rotate(90deg)");
    await clickVue(host.querySelector('button[aria-label="重置"]'));
    expect(content.style.transform).toBe("scale(1) rotate(0deg)");

    await clickVue(content);
    expect(host.querySelector(".wui-image__preview")).not.toBeNull();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      await nextTick();
    });
    expect(host.querySelector(".wui-image__preview")).toBeNull();
    expect(document.activeElement).toBe(img);

    await dispatchVue(img, new KeyboardEvent("keydown", { key: "Enter" }));
    dialog = host.querySelector(".wui-image__preview");
    expect(dialog).not.toBeNull();
    await clickVue(dialog);
    expect(host.querySelector(".wui-image__preview")).toBeNull();
  });

  it("Vue Image swaps to fallback then shows error slot or default text on second error", async () => {
    const onError = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueImage,
        { src: "/bad.png", fallback: "/fb.png", placeholder: "占位", onError },
        { error: () => h("span", { class: "slot-err" }, "自定义失败") }
      )
    );
    const root = host.firstElementChild;
    const img = root.querySelector("img.wui-image__img");
    await dispatchVue(img, new Event("error"));
    expect(onError).toHaveBeenCalledTimes(1);
    expect(img).toHaveAttribute("src", "/fb.png");
    expect(root.querySelector(".wui-image__placeholder")).not.toHaveClass(
      "wui-image__placeholder--error"
    );
    await dispatchVue(img, new Event("error"));
    expect(onError).toHaveBeenCalledTimes(2);
    const errorPlaceholder = root.querySelector(".wui-image__placeholder--error");
    expect(errorPlaceholder).not.toBeNull();
    expect(errorPlaceholder.querySelector(".slot-err").textContent).toBe("自定义失败");

    const noSlot = await mountVue(() =>
      h(VueImage, { src: "/bad2.png", onError })
    );
    const badImg = noSlot.host.querySelector("img.wui-image__img");
    await dispatchVue(badImg, new Event("error"));
    const defaultError = noSlot.host.querySelector(".wui-image__placeholder--error");
    expect(defaultError).not.toBeNull();
    expect(defaultError.textContent).toBe("加载失败");
  });
});

describe("List (React + Vue)", () => {
  it("React List exports ListItem/Meta, renders header/footer/empty defaults and split class", () => {
    expect(ReactList).toBe(ReactListNamed);
    expect(ReactList.Item).toBe(ReactListItem);
    expect(typeof ReactListItem.Meta).toBe("function");
    const { container } = render(
      <ReactList
        header={<span data-testid="lh">头部</span>}
        footer="底部"
        className="my-list"
        data-testid="list"
      />
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-list", "wui-list--split", "my-list");
    expect(root).not.toHaveClass("wui-list--bordered");
    expect(root).toHaveAttribute("data-testid", "list");
    expect(root.querySelector(".wui-list__header").textContent).toBe("头部");
    expect(root.querySelector(".wui-list__footer").textContent).toBe("底部");
    const empty = root.querySelector(".wui-list__empty");
    expect(empty).toHaveAttribute("role", "status");
    expect(empty.textContent).toBe("暂无数据");

    const { container: customEmpty } = render(
      <ReactList empty={<span data-testid="ce">空态</span>} />
    );
    expect(screen.getByTestId("ce").textContent).toBe("空态");
    expect(customEmpty.querySelector(".wui-list__header")).toBeNull();
    expect(customEmpty.querySelector(".wui-list__footer")).toBeNull();
  });

  it("React List renders dataSource with renderItem, default-renders primitives, and loading skeletons take precedence", () => {
    const renderItem = vi.fn((item, index) => (
      <li className="custom-row">{index + ":" + item.name}</li>
    ));
    const dataSource = [
      { id: "a", name: "A" },
      { id: "b", name: "B" },
    ];
    const { container, rerender } = render(
      <ReactList dataSource={dataSource} renderItem={renderItem} rowKey="id" />
    );
    const ul = container.querySelector("ul.wui-list__items");
    expect(ul).not.toBeNull();
    const rows = ul.querySelectorAll("li.custom-row");
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toBe("0:A");
    expect(rows[1].textContent).toBe("1:B");
    expect(renderItem).toHaveBeenCalledTimes(2);
    expect(renderItem.mock.calls[0][0]).toEqual({ id: "a", name: "A" });
    expect(renderItem.mock.calls[0][1]).toBe(0);

    rerender(<ReactList dataSource={["甲", 2]} />);
    const defaultUl = container.querySelector("ul.wui-list__items");
    // 字符串/数字项渲染为文本节点，不是 Element 子节点
    expect(defaultUl.childNodes).toHaveLength(2);
    expect(defaultUl.textContent).toBe("甲2");

    rerender(<ReactList dataSource={[{ id: "onlyObj" }]} />);
    const objectUl = container.querySelector("ul.wui-list__items");
    expect(objectUl).not.toBeNull();
    expect(objectUl.children).toHaveLength(0);
    expect(container.querySelector(".wui-list__empty")).toBeNull();

    rerender(
      <ReactList
        dataSource={dataSource}
        renderItem={renderItem}
        loading
        header="H"
      />
    );
    const loading = container.querySelector(".wui-list__loading");
    expect(loading).toHaveAttribute("role", "status");
    expect(loading).toHaveAttribute("aria-live", "polite");
    expect(loading.querySelectorAll(".wui-list__skeleton")).toHaveLength(3);
    expect(container.querySelector("ul.wui-list__items")).toBeNull();
    expect(container.querySelector(".wui-list__empty")).toBeNull();
  });

  it("React List applies bordered/size/vertical/grid classes, children mode, grid styles, and rest attrs", () => {
    const { container } = render(
      <ReactList
        bordered
        size="small"
        itemLayout="vertical"
        grid={{ column: 2, gutter: 12 }}
        className="grid-list"
        id="list-root"
      >
        <ReactList.Item>一</ReactList.Item>
        <ReactList.Item
          extra={<span data-testid="extra">E</span>}
          meta={{ avatar: <span data-testid="av">A</span>, title: "标题", description: "描述" }}
          actions={["编辑", "删除"]}
        >
          二
        </ReactList.Item>
      </ReactList>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass(
      "wui-list",
      "wui-list--bordered",
      "wui-list--split",
      "wui-list--small",
      "wui-list--grid",
      "wui-list--vertical",
      "grid-list"
    );
    expect(root).toHaveAttribute("id", "list-root");
    const ul = root.querySelector("ul.wui-list__items");
    expect(ul.style.gridTemplateColumns).toBe("repeat(2, minmax(0, 1fr))");
    expect(ul.style.gap).toBe("12px");
    const items = ul.querySelectorAll("li.wui-list__item");
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toBe("一");
    const second = items[1];
    expect(second.querySelector(".wui-list__item-meta")).not.toBeNull();
    expect(second.querySelector("[data-testid='av']").textContent).toBe("A");
    expect(second.querySelector(".wui-list__item-meta-title").textContent).toBe("标题");
    expect(second.querySelector(".wui-list__item-meta-description").textContent).toBe("描述");
    expect(second.querySelector(".wui-list__item-content").textContent).toBe("二");
    expect(second.querySelector("[data-testid='extra']").textContent).toBe("E");
    const actionItems = second.querySelectorAll(".wui-list__item-action li");
    expect(actionItems).toHaveLength(2);
    expect(actionItems[0].textContent).toBe("编辑");

    const { container: defaultGrid } = render(
      <ReactList grid={{}}>
        <li>g</li>
      </ReactList>
    );
    const gridUl = defaultGrid.querySelector("ul.wui-list__items");
    expect(gridUl.style.gridTemplateColumns).toBe("repeat(3, minmax(0, 1fr))");
    expect(gridUl.style.gap).toBe("16px");
  });

  it("React ListItem renders meta object/element, extra, actions, and forwards rest/className to li", () => {
    const { container } = render(
      <ReactListItem
        className="item-x"
        data-testid="li-item"
        actions={["操作"]}
      >
        正文
      </ReactListItem>
    );
    const li = container.firstElementChild;
    expect(li.tagName).toBe("LI");
    expect(li).toHaveClass("wui-list__item", "item-x");
    expect(li).toHaveAttribute("data-testid", "li-item");
    expect(li.querySelector(".wui-list__item-meta")).toBeNull();
    expect(li.querySelector(".wui-list__item-content").textContent).toBe("正文");
    expect(li.querySelector(".wui-list__item-extra")).toBeNull();
    expect(li.querySelector(".wui-list__item-action-item").textContent).toBe("操作");

    const { container: metaEl } = render(
      <ReactListItem
        meta={<ReactListItem.Meta avatar="AV" title="T" description="D" />}
      >
        带 Meta 元素
      </ReactListItem>
    );
    const metaLi = metaEl.firstElementChild;
    expect(metaLi.querySelectorAll(".wui-list__item-meta")).toHaveLength(1);
    expect(metaLi.querySelector(".wui-list__item-meta-avatar").textContent).toBe("AV");
    expect(metaLi.querySelector(".wui-list__item-meta-title").textContent).toBe("T");
    expect(metaLi.querySelector(".wui-list__item-meta-description").textContent).toBe("D");
  });

  it("Vue List renders header/footer/empty slots or props with merged attrs", async () => {
    const { host } = await mountVue(() =>
      h(
        VueList,
        {
          header: "头部",
          empty: "空",
          className: "vl",
          class: "extra",
          "data-testid": "vlist",
        },
        { footer: () => h("span", { class: "hf" }, "底部") }
      )
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-list", "wui-list--split", "vl", "extra");
    expect(root).toHaveAttribute("data-testid", "vlist");
    expect(root.querySelector(".wui-list__header").textContent).toBe("头部");
    expect(root.querySelector(".wui-list__footer .hf").textContent).toBe("底部");
    const empty = root.querySelector(".wui-list__empty");
    expect(empty).toHaveAttribute("role", "status");
    expect(empty.textContent).toBe("空");

    const slotView = await mountVue(() =>
      h(
        VueList,
        { header: "prop-head", footer: "prop-foot" },
        {
          header: () => h("span", { class: "slot-head" }, "插槽头"),
          footer: () => h("span", { class: "slot-foot" }, "插槽脚"),
          empty: () => "自定义空态",
        }
      )
    );
    expect(slotView.host.querySelector(".wui-list__header .slot-head").textContent).toBe("插槽头");
    expect(slotView.host.querySelector(".wui-list__footer .slot-foot").textContent).toBe("插槽脚");
    expect(slotView.host.querySelector(".wui-list__empty").textContent).toBe("自定义空态");
    expect(slotView.host.textContent).not.toContain("prop-head");
  });

  it("Vue List renders item slot from dataSource, falls back to default slot, and loading takes precedence with grid style", async () => {
    const { host } = await mountVue(() =>
      h(
        VueList,
        { dataSource: ["A", "B"], grid: { column: 2, gutter: 8 } },
        {
          item: ({ item, index }) => h("li", { class: "row-item" }, index + ":" + item),
        }
      )
    );
    const root = host.firstElementChild;
    const ul = root.querySelector("ul.wui-list__items");
    expect(ul).not.toBeNull();
    expect(ul.style.gridTemplateColumns).toBe("repeat(2, minmax(0, 1fr))");
    expect(ul.style.gap).toBe("8px");
    const rows = ul.querySelectorAll("li.row-item");
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toBe("0:A");
    expect(rows[1].textContent).toBe("1:B");

    const fallbackView = await mountVue(() =>
      h(
        VueList,
        { dataSource: [] },
        { default: () => h("li", { class: "manual" }, "手工") }
      )
    );
    expect(fallbackView.host.querySelector("ul.wui-list__items li.manual").textContent).toBe("手工");

    const loadingView = await mountVue(() =>
      h(
        VueList,
        { dataSource: ["A"], loading: true },
        {
          item: () => h("li", { class: "row-item" }, "A"),
          default: () => h("li", { class: "manual" }, "手工"),
        }
      )
    );
    const loading = loadingView.host.querySelector(".wui-list__loading");
    expect(loading).toHaveAttribute("role", "status");
    expect(loading).toHaveAttribute("aria-live", "polite");
    expect(loading.querySelectorAll(".wui-list__skeleton")).toHaveLength(3);
    expect(loadingView.host.querySelector("ul.wui-list__items")).toBeNull();
    expect(loadingView.host.querySelector(".wui-list__empty")).toBeNull();
  });

  it("Vue ListItem renders meta/extra/actions props plus named slots and forwards attrs", async () => {
    const { host } = await mountVue(() =>
      h(
        VueListItem,
        {
          meta: { avatar: "AV", title: "T", description: "D" },
          extra: "额外",
          actions: ["编辑", "删除"],
          className: "li-x",
          class: "li-attr",
          "data-testid": "vli",
        },
        { default: () => "正文" }
      )
    );
    const li = host.firstElementChild;
    expect(li.tagName).toBe("LI");
    expect(li).toHaveClass("wui-list__item", "li-x", "li-attr");
    expect(li).toHaveAttribute("data-testid", "vli");
    const meta = li.querySelector(".wui-list__item-meta");
    expect(meta).not.toBeNull();
    expect(meta.querySelector(".wui-list__item-meta-avatar").textContent).toBe("AV");
    expect(meta.querySelector(".wui-list__item-meta-title").textContent).toBe("T");
    expect(meta.querySelector(".wui-list__item-meta-description").textContent).toBe("D");
    expect(li.querySelector(".wui-list__item-content").textContent).toBe("正文");
    expect(li.querySelector(".wui-list__item-extra").textContent).toBe("额外");
    const actionItems = li.querySelectorAll(".wui-list__item-action > li");
    expect(actionItems).toHaveLength(2);
    expect(actionItems[0].textContent).toBe("编辑");

    const slotView = await mountVue(() =>
      h(
        VueListItem,
        { actions: ["a", "b"] },
        {
          meta: () => h("span", { class: "m" }, "META"),
          extra: () => h("span", { class: "e" }, "EXTRA"),
          actions: (slotProps) =>
            h("span", { class: "act" }, slotProps.actions.join("|")),
          default: () => "BODY",
        }
      )
    );
    const slotLi = slotView.host.firstElementChild;
    expect(slotLi.querySelector(".wui-list__item-meta .m").textContent).toBe("META");
    expect(slotLi.querySelector(".wui-list__item-extra .e").textContent).toBe("EXTRA");
    expect(slotLi.querySelector(".wui-list__item-action .act").textContent).toBe("a|b");
    expect(slotLi.querySelector(".wui-list__item-content").textContent).toBe("BODY");
  });
});

describe("Layout (React + Vue)", () => {
  it("React Layout exports statics, renders semantic elements, and Sider width/collapsed/style", () => {
    expect(ReactLayout).toBe(ReactLayoutNamed);
    expect(ReactLayout.Header).toBe(LayoutHeader);
    expect(ReactLayout.Footer).toBe(LayoutFooter);
    expect(ReactLayout.Content).toBe(LayoutContent);
    expect(ReactLayout.Sider).toBe(LayoutSider);
    expect(LayoutSider.displayName).toBe("LayoutSider");
    const { container } = render(
      <ReactLayout data-testid="layout" className="my-layout" style={{ minHeight: 300 }}>
        <LayoutHeader className="h" data-testid="header">H</LayoutHeader>
        <LayoutContent>
          <LayoutSider width={240} collapsedWidth={60}>S</LayoutSider>
        </LayoutContent>
        <LayoutFooter>F</LayoutFooter>
      </ReactLayout>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("SECTION");
    expect(root).toHaveClass("wui-layout", "my-layout");
    expect(root).not.toHaveClass("wui-layout--has-sider");
    expect(root).toHaveAttribute("data-testid", "layout");
    expect(root.style.minHeight).toBe("300px");
    const header = root.querySelector("header.wui-layout__header");
    expect(header).toHaveClass("h");
    expect(header).toHaveAttribute("data-testid", "header");
    expect(header.textContent).toBe("H");
    const main = root.querySelector("main.wui-layout__content");
    expect(main).not.toBeNull();
    const aside = main.querySelector("aside.wui-layout__sider");
    expect(aside).not.toBeNull();
    expect(aside.textContent).toBe("S");
    expect(aside.style.width).toBe("240px");
    expect(root.querySelector("footer.wui-layout__footer").textContent).toBe("F");

    const { container: collapsed } = render(
      <LayoutSider collapsed collapsedWidth={64} style={{ width: "50%", height: "100%" }}>
        C
      </LayoutSider>
    );
    const collapsedAside = collapsed.firstElementChild;
    // style 在宽度之后展开，显式 style.width 会覆盖 collapsedWidth
    expect(collapsedAside.style.width).toBe("50%");
    expect(collapsedAside.style.height).toBe("100%");

    const { container: defaultSider } = render(<LayoutSider>D</LayoutSider>);
    expect(defaultSider.firstElementChild.style.width).toBe("200px");
  });

  it("React Layout detects direct LayoutSider children for has-sider and ignores wrapped or fragment children", () => {
    const direct = render(
      <ReactLayout>
        <LayoutSider>S</LayoutSider>
        <LayoutContent>C</LayoutContent>
      </ReactLayout>
    );
    expect(direct.container.firstElementChild).toHaveClass("wui-layout", "wui-layout--has-sider");

    const wrapped = render(
      <ReactLayout>
        <div>
          <LayoutSider />
        </div>
      </ReactLayout>
    );
    expect(wrapped.container.firstElementChild).not.toHaveClass("wui-layout--has-sider");

    const fragment = render(
      <ReactLayout>
        <>
          <LayoutSider />
        </>
      </ReactLayout>
    );
    expect(fragment.container.firstElementChild).not.toHaveClass("wui-layout--has-sider");
  });

  it("Vue Layout renders semantic subcomponents with attrs/style and detects direct LayoutSider slot child", async () => {
    const { host } = await mountVue(() =>
      h(
        VueLayout,
        {
          className: "page",
          class: "from-attr",
          style: { minHeight: "100px" },
          "data-testid": "vl",
        },
        {
          default: () => [
            h(
              VueLayoutHeader,
              { className: "hcls", style: { height: "48px" }, "data-testid": "vh" },
              { default: () => "H" }
            ),
            h(
              VueLayoutContent,
              { class: "cc" },
              { default: () => [h("span", null, "C"), h(VueLayoutSider, null, { default: () => "S" })] }
            ),
            h(VueLayoutFooter, null, { default: () => "F" }),
          ],
        }
      )
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("SECTION");
    expect(root).toHaveClass("wui-layout", "page", "from-attr");
    expect(root).toHaveAttribute("data-testid", "vl");
    expect(root.style.minHeight).toBe("100px");
    // Content 内部的 Sider 不是直接插槽子节点，不触发 has-sider
    expect(root).not.toHaveClass("wui-layout--has-sider");
    const header = root.querySelector("header.wui-layout__header");
    expect(header).toHaveClass("hcls");
    expect(header).toHaveAttribute("data-testid", "vh");
    expect(header.style.height).toBe("48px");
    expect(header.textContent).toBe("H");
    expect(root.querySelector("main.wui-layout__content")).toHaveClass("cc");
    expect(root.querySelector("aside.wui-layout__sider").textContent).toBe("S");
    expect(root.querySelector("footer.wui-layout__footer").textContent).toBe("F");

    const siderView = await mountVue(() =>
      h(
        VueLayout,
        null,
        {
          default: () => [
            h(VueLayoutSider, null, { default: () => "S" }),
            h(VueLayoutContent, null, { default: () => "C" }),
          ],
        }
      )
    );
    expect(siderView.host.firstElementChild).toHaveClass("wui-layout", "wui-layout--has-sider");
  });

  it("Vue Layout does not mark has-sider for wrapped or non-sider slot children", async () => {
    const wrapped = await mountVue(() =>
      h(
        VueLayout,
        null,
        {
          default: () => h("div", { class: "wrap" }, h(VueLayoutSider, null, { default: () => "S" })),
        }
      )
    );
    expect(wrapped.host.firstElementChild).not.toHaveClass("wui-layout--has-sider");

    const contentOnly = await mountVue(() =>
      h(
        VueLayout,
        null,
        {
          default: () => h(VueLayoutContent, null, { default: () => h(VueLayoutSider) }),
        }
      )
    );
    expect(contentOnly.host.firstElementChild).not.toHaveClass("wui-layout--has-sider");
  });

  it("Vue LayoutSider renders aside with default/custom/collapsed widths in px and style override", async () => {
    const { host, unmount } = await mountVue(() =>
      h(
        VueLayoutSider,
        { className: "side", class: "extra", "data-testid": "vs" },
        { default: () => "S" }
      )
    );
    const aside = host.firstElementChild;
    expect(aside.tagName).toBe("ASIDE");
    expect(aside).toHaveClass("wui-layout__sider", "side", "extra");
    expect(aside).toHaveAttribute("data-testid", "vs");
    expect(aside.style.width).toBe("200px");
    expect(aside.textContent).toBe("S");
    unmount();

    const collapsed = await mountVue(() =>
      h(VueLayoutSider, { collapsed: true }, { default: () => "C" })
    );
    expect(collapsed.host.firstElementChild.style.width).toBe("80px");
    collapsed.unmount();

    const custom = await mountVue(() =>
      h(VueLayoutSider, { width: 180 }, { default: () => "W" })
    );
    expect(custom.host.firstElementChild.style.width).toBe("180px");
    custom.unmount();

    const styled = await mountVue(() =>
      h(
        VueLayoutSider,
        { collapsed: true, collapsedWidth: 64, style: { width: "30%", height: "100%" } },
        { default: () => "X" }
      )
    );
    expect(styled.host.firstElementChild.style.width).toBe("30%");
    expect(styled.host.firstElementChild.style.height).toBe("100%");
  });
});
