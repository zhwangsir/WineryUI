import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createApp, h, nextTick, ref } from "vue";

import ReactBadge, { Badge as ReactBadgeNamed } from "../components/react/badge.jsx";
import * as ReactTagModule from "../components/react/tag.jsx";
import * as ReactAvatarModule from "../components/react/avatar.jsx";
import * as ReactCardModule from "../components/react/card.jsx";
import ReactDivider, { Divider as ReactDividerNamed } from "../components/react/divider.jsx";
import ReactIconDefault, { Icon as ReactIcon, ICON_NAMES, ICON_PATHS } from "../components/react/icon.jsx";
import ReactEmpty, { Empty as ReactEmptyNamed } from "../components/react/empty.jsx";

import VueBadge from "../components/vue/badge.vue";
import VueTag from "../components/vue/tag.vue";
import VueAvatar from "../components/vue/avatar.vue";
import VueCard from "../components/vue/card.vue";
import VueDivider from "../components/vue/divider.vue";
import VueIcon from "../components/vue/icon.vue";
import * as VueIconModule from "../components/vue/icon.vue";
import VueEmpty from "../components/vue/empty.vue";

const { Tag: ReactTag } = ReactTagModule;
const { Avatar: ReactAvatar } = ReactAvatarModule;
const { Card: ReactCard, CardMeta: ReactCardMeta } = ReactCardModule;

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

describe("Badge (React + Vue)", () => {
  it("React Badge exports default === named and renders status span without accent", () => {
    expect(ReactBadge).toBe(ReactBadgeNamed);
    const { container } = render(<ReactBadgeNamed>New Issue</ReactBadgeNamed>);
    const root = container.firstElementChild;
    expect(root.tagName).toBe("SPAN");
    expect(root).toHaveClass("wui-badge");
    expect(root).not.toHaveClass("wui-badge--accent");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-live", "polite");
    expect(root.textContent).toBe("New Issue");
  });

  it("React Badge applies accent class and forwards className/id/data-* to root span", () => {
    const { container } = render(
      <ReactBadge accent className="extra" id="badge-1" data-testid="badge">
        Archive
      </ReactBadge>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-badge", "wui-badge--accent", "extra");
    expect(root).toHaveAttribute("id", "badge-1");
    expect(screen.getByTestId("badge")).toBe(root);
  });

  it("Vue Badge renders default slot with status semantics and no motion inline style", async () => {
    const { host } = await mountVue(() =>
      h(VueBadge, null, { default: () => "New" })
    );
    const root = host.firstElementChild;
    expect(root.tagName).toBe("SPAN");
    expect(root).toHaveClass("wui-badge");
    expect(root).not.toHaveClass("wui-badge--accent");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-live", "polite");
    expect(root).not.toHaveAttribute("style");
    expect(root.textContent).toBe("New");
  });

  it("Vue Badge applies accent class and merges fallthrough attrs onto root span", async () => {
    const { host } = await mountVue(() =>
      h(
        VueBadge,
        { accent: true, class: "extra", "data-testid": "vue-badge" },
        { default: () => "Vue 3" }
      )
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-badge", "wui-badge--accent", "extra");
    expect(root).toHaveAttribute("data-testid", "vue-badge");
    expect(root.textContent).toBe("Vue 3");
  });
});

describe("Tag (React + Vue)", () => {
  it("React Tag has no default export and renders default variant/size with rest on root span", () => {
    expect(ReactTagModule.default).toBeUndefined();
    const onRootClick = vi.fn();
    const { container } = render(
      <ReactTag data-testid="tag" id="t1" onClick={onRootClick}>
        设计
      </ReactTag>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("SPAN");
    expect(root).toHaveClass("wui-tag", "wui-tag--default", "wui-tag--medium");
    expect(root).toHaveAttribute("data-testid", "tag");
    expect(root).toHaveAttribute("id", "t1");
    expect(root.textContent).toBe("设计");
    expect(container.querySelector(".wui-tag__close")).toBeNull();
    fireEvent.click(root);
    expect(onRootClick).toHaveBeenCalledTimes(1);
  });

  it("React Tag maps color and size props to modifier classes and appends className", () => {
    const { container } = render(
      <ReactTag color="success" size="small" className="custom-tag">
        已发布
      </ReactTag>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass(
      "wui-tag",
      "wui-tag--success",
      "wui-tag--small",
      "custom-tag"
    );
    expect(root).not.toHaveClass("wui-tag--default", "wui-tag--medium");
  });

  it("React Tag closable button emits React mouse event via onClose without auto-removing", () => {
    const seenCurrentTargets = [];
    const onClose = vi.fn((event) => {
      seenCurrentTargets.push(event.currentTarget);
    });
    render(
      <ReactTag closable color="danger" size="large" onClose={onClose}>
        可关闭
      </ReactTag>
    );
    const btn = screen.getByRole("button", { name: "关闭标签" });
    expect(btn.tagName).toBe("BUTTON");
    expect(btn).toHaveAttribute("type", "button");
    expect(btn).toHaveClass("wui-tag__close");
    expect(btn.textContent).toBe("×");

    fireEvent.click(btn);
    expect(onClose).toHaveBeenCalledTimes(1);
    const event = onClose.mock.calls[0][0];
    expect(seenCurrentTargets[0]).toBe(btn);
    expect(event.currentTarget).toBeNull();
    expect(event.target).toBe(btn);
    expect(typeof event.preventDefault).toBe("function");
    expect(event.nativeEvent).toBeInstanceOf(MouseEvent);
    expect(screen.getByText("可关闭")).toBeInTheDocument();
  });

  it("Vue Tag renders variant/size classes, merges className with $attrs.class, and forwards attrs", async () => {
    const { host } = await mountVue(() =>
      h(
        VueTag,
        {
          color: "warning",
          size: "large",
          className: "from-prop",
          class: "from-attrs",
          "data-testid": "vue-tag",
        },
        { default: () => "警告" }
      )
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass(
      "wui-tag",
      "wui-tag--warning",
      "wui-tag--large",
      "from-prop",
      "from-attrs"
    );
    expect(root).toHaveAttribute("data-testid", "vue-tag");
    expect(host.querySelector(".wui-tag__close")).toBeNull();
  });

  it("Vue Tag closable button emits native MouseEvent via close without auto-removing", async () => {
    const onClose = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueTag,
        { closable: true, onClose },
        { default: () => "Vue 标签" }
      )
    );
    const btn = host.querySelector("button.wui-tag__close");
    expect(btn).not.toBeNull();
    expect(btn).toHaveAttribute("type", "button");
    expect(btn).toHaveAttribute("aria-label", "关闭标签");
    await clickVue(btn);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose.mock.calls[0][0]).toBeInstanceOf(MouseEvent);
    expect(host.textContent).toContain("Vue 标签");
  });

  it("React Tag disabled 禁用关闭按钮且不触发 onClose，并输出 aria-disabled", () => {
    const onClose = vi.fn();
    const { container } = render(
      <ReactTag closable disabled onClose={onClose}>禁用标签</ReactTag>
    );
    const root = container.firstElementChild;
    const btn = screen.getByRole("button", { name: "关闭标签" });
    expect(root).toHaveClass("wui-tag--disabled");
    expect(root).toHaveAttribute("aria-disabled", "true");
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("Vue Tag disabled 禁用关闭按钮且不触发 close，并输出 aria-disabled", async () => {
    const onClose = vi.fn();
    const { host } = await mountVue(() =>
      h(VueTag, { closable: true, disabled: true, onClose }, { default: () => "禁用" })
    );
    const root = host.querySelector(".wui-tag");
    const btn = host.querySelector(".wui-tag__close");
    expect(root).toHaveClass("wui-tag--disabled");
    expect(root).toHaveAttribute("aria-disabled", "true");
    expect(btn).toBeDisabled();
    await clickVue(btn);
    expect(onClose).not.toHaveBeenCalled();
    expect(host.querySelector(".wui-tag")).toBe(root);
  });
});

describe("Avatar (React + Vue)", () => {
  it("React Avatar has no default export and renders children with default medium/circle classes", () => {
    expect(ReactAvatarModule.default).toBeUndefined();
    const { container } = render(
      <ReactAvatar data-testid="avatar">W</ReactAvatar>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("SPAN");
    expect(root).toHaveClass("wui-avatar", "wui-avatar--medium", "wui-avatar--circle");
    expect(root).toHaveAttribute("data-testid", "avatar");
    expect(root.textContent).toBe("W");
    expect(root.querySelector("img")).toBeNull();
  });

  it("React Avatar maps preset size and square shape classes", () => {
    const { container } = render(<ReactAvatar size="large" shape="square">U</ReactAvatar>);
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-avatar--large", "wui-avatar--square");
    expect(root).not.toHaveClass("wui-avatar--medium", "wui-avatar--circle");
    expect(root).not.toHaveAttribute("style");
  });

  it("React Avatar numeric size sets inline dimensions and overrides conflicting style keys", () => {
    const { container } = render(
      <ReactAvatar size={40} style={{ width: 99, height: 99, fontSize: 30, color: "rgb(1, 2, 3)" }}>
        A
      </ReactAvatar>
    );
    const root = container.firstElementChild;
    expect(root).not.toHaveClass("wui-avatar--medium");
    expect(root.style.width).toBe("40px");
    expect(root.style.height).toBe("40px");
    expect(root.style.fontSize).toBe("15px");
    expect(root.style.color).toBe("rgb(1, 2, 3)");
  });

  it("React Avatar renders decorative img when src is set and falls back to children on error, retrying when src changes", () => {
    const { container, rerender } = render(
      <ReactAvatar src="https://example.invalid/a.png" alt="">
        回退文字
      </ReactAvatar>
    );
    const img = container.querySelector("img.wui-avatar__img");
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute("src", "https://example.invalid/a.png");
    expect(img).toHaveAttribute("alt", "");
    expect(container.textContent).not.toContain("回退文字");

    fireEvent.error(img);
    expect(container.querySelector("img.wui-avatar__img")).toBeNull();
    expect(container.textContent).toContain("回退文字");

    rerender(
      <ReactAvatar src="https://example.invalid/b.png" alt="新头像">
        回退文字
      </ReactAvatar>
    );
    const nextImg = container.querySelector("img.wui-avatar__img");
    expect(nextImg).not.toBeNull();
    expect(nextImg).toHaveAttribute("src", "https://example.invalid/b.png");
    expect(nextImg).toHaveAttribute("alt", "新头像");
  });

  it("Vue Avatar 渲染插槽与数值 px 样式，图片加载失败回退插槽并在 src 变化后重试", async () => {
    const slotView = await mountVue(() =>
      h(VueAvatar, { size: 48, shape: "square", class: "va" }, { default: () => "V" })
    );
    const slotRoot = slotView.host.firstElementChild;
    expect(slotRoot).toHaveClass("wui-avatar", "wui-avatar--square", "va");
    expect(slotRoot).not.toHaveClass("wui-avatar--medium");
    expect(slotRoot.style.width).toBe("48px");
    expect(slotRoot.style.height).toBe("48px");
    expect(slotRoot.style.fontSize).toBe("18px");
    expect(slotRoot.textContent).toBe("V");

    const imgView = await mountVue(() =>
      h(
        VueAvatar,
        { src: "https://example.invalid/v.png", "data-testid": "va-img" },
        { default: () => "回退" }
      )
    );
    const img = imgView.host.querySelector("img.wui-avatar__img");
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute("alt", "");
    expect(imgView.host.textContent).not.toContain("回退");
    await act(async () => {
      img.dispatchEvent(new Event("error"));
      await nextTick();
    });
    expect(imgView.host.querySelector("img.wui-avatar__img")).toBeNull();
    expect(imgView.host.textContent).toContain("回退");

    const retrySrc = ref("https://example.invalid/v1.png");
    const retryView = await mountVue(() =>
      h(VueAvatar, { src: retrySrc.value }, { default: () => "重试回退" })
    );
    const retryImg = retryView.host.querySelector("img.wui-avatar__img");
    expect(retryImg).not.toBeNull();
    await act(async () => {
      retryImg.dispatchEvent(new Event("error"));
      await nextTick();
    });
    expect(retryView.host.querySelector("img.wui-avatar__img")).toBeNull();
    expect(retryView.host.textContent).toContain("重试回退");
    retrySrc.value = "https://example.invalid/v2.png";
    await act(async () => {
      await nextTick();
    });
    expect(retryView.host.querySelector("img.wui-avatar__img")).toHaveAttribute(
      "src",
      "https://example.invalid/v2.png"
    );
  });
});

describe("Card (React + Vue)", () => {
  it("React Card has no default export and renders bordered card with body only when no header props", () => {
    expect(ReactCardModule.default).toBeUndefined();
    expect(typeof ReactCardMeta).toBe("function");
    const { container } = render(
      <ReactCard data-testid="card">正文内容</ReactCard>
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-card", "wui-card--bordered");
    expect(root).not.toHaveClass("wui-card--hoverable");
    expect(root).toHaveAttribute("data-testid", "card");
    expect(root.querySelector(".wui-card__header")).toBeNull();
    const body = root.querySelector(".wui-card__body");
    expect(body.textContent).toBe("正文内容");
  });

  it("React Card renders ReactNode title/description header and toggles bordered/hoverable", () => {
    const { container } = render(
      <ReactCard
        title={<span data-testid="card-title">标题</span>}
        description="描述文字"
        bordered={false}
        hoverable
      >
        内容
      </ReactCard>
    );
    const root = container.firstElementChild;
    expect(root).not.toHaveClass("wui-card--bordered");
    expect(root).toHaveClass("wui-card--hoverable");
    expect(root.querySelector(".wui-card__header")).not.toBeNull();
    expect(screen.getByTestId("card-title").parentElement).toHaveClass("wui-card__title");
    expect(root.querySelector(".wui-card__description").textContent).toBe("描述文字");
  });

  it("React CardMeta renders meta block inside Card body when passed as children", () => {
    const { container } = render(
      <ReactCard title="卡片">
        正文
        <ReactCardMeta title="Meta 标题" description="Meta 描述" data-testid="meta">
          附加
        </ReactCardMeta>
      </ReactCard>
    );
    const body = container.querySelector(".wui-card__body");
    const meta = screen.getByTestId("meta");
    expect(meta.parentElement).toBe(body);
    expect(meta).toHaveClass("wui-card__meta");
    expect(meta.querySelector(".wui-card__meta-title").textContent).toBe("Meta 标题");
    expect(meta.querySelector(".wui-card__meta-description").textContent).toBe("Meta 描述");
    expect(meta.textContent).toContain("附加");
  });

  it("Vue Card renders String header props, body slot, and forwards attrs", async () => {
    const { host } = await mountVue(() =>
      h(
        VueCard,
        { title: "标题", description: "描述", hoverable: true, "data-testid": "vc" },
        { default: () => h("p", { class: "body-text" }, "Vue 正文") }
      )
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-card", "wui-card--bordered", "wui-card--hoverable");
    expect(root).toHaveAttribute("data-testid", "vc");
    expect(root.querySelector(".wui-card__title").textContent).toBe("标题");
    expect(root.querySelector(".wui-card__description").textContent).toBe("描述");
    expect(root.querySelector(".wui-card__body .body-text").textContent).toBe("Vue 正文");
  });

  it("React Card meta prop renders sibling .wui-card__meta after body, matching Vue #meta", () => {
    const { container } = render(
      <ReactCard title="卡片" meta={<span data-testid="meta-prop">底部元信息</span>}>
        正文
      </ReactCard>
    );
    const root = container.firstElementChild;
    const children = Array.from(root.children);
    expect(children.map((el) => el.className)).toEqual([
      "wui-card__header",
      "wui-card__body",
      "wui-card__meta",
    ]);
    expect(screen.getByTestId("meta-prop").parentElement).toBe(children[2]);
  });

  it("Vue Card renders #meta slot as direct sibling after .wui-card__body", async () => {
    const { host } = await mountVue(() =>
      h(
        VueCard,
        { title: "卡片" },
        {
          default: () => "正文",
          meta: () => h("span", { "data-testid": "v-meta" }, "底部元信息"),
        }
      )
    );
    const root = host.firstElementChild;
    const children = Array.from(root.children);
    expect(children.map((el) => el.className)).toEqual([
      "wui-card__header",
      "wui-card__body",
      "wui-card__meta",
    ]);
    expect(screen.getByTestId("v-meta").parentElement).toBe(children[2]);
  });
});

describe("Divider (React + Vue)", () => {
  it("React Divider exports default === named and renders spaced hr by default", () => {
    expect(ReactDivider).toBe(ReactDividerNamed);
    const { container } = render(<ReactDivider />);
    const hr = container.firstElementChild;
    expect(hr.tagName).toBe("HR");
    expect(hr).toHaveClass("wui-divider", "wui-divider--spaced");
    expect(hr).not.toHaveAttribute("role");
    expect(screen.getByRole("separator")).toBe(hr);
  });

  it("React Divider spacing=false/none 移除 spaced 类，small/large 输出间距类，rest 透传到 hr", () => {
    const { container, rerender } = render(
      <ReactDivider spacing={false} className="extra" data-testid="div" />
    );
    let hr = container.firstElementChild;
    expect(hr).toHaveClass("wui-divider", "extra");
    expect(hr).not.toHaveClass("wui-divider--spaced");
    expect(hr).toHaveAttribute("data-testid", "div");

    rerender(<ReactDivider spacing="none" />);
    hr = container.firstElementChild;
    expect(hr).not.toHaveClass("wui-divider--spaced");

    rerender(<ReactDivider spacing="small" />);
    hr = container.firstElementChild;
    expect(hr).toHaveClass("wui-divider--spaced", "wui-divider--spaced-small");

    rerender(<ReactDivider spacing="large" />);
    hr = container.firstElementChild;
    expect(hr).toHaveClass("wui-divider--spaced", "wui-divider--spaced-large");
  });

  it("Vue Divider renders spaced hr by default and merges fallthrough attrs", async () => {
    const { host } = await mountVue(() =>
      h(VueDivider, { class: "extra", "data-testid": "vd" })
    );
    const hr = host.firstElementChild;
    expect(hr.tagName).toBe("HR");
    expect(hr).toHaveClass("wui-divider", "wui-divider--spaced", "extra");
    expect(hr).toHaveAttribute("data-testid", "vd");
  });

  it("Vue Divider spacing=false 无 spaced 类；small/large 输出对应间距类", async () => {
    const { host } = await mountVue(() => h(VueDivider, { spacing: false }));
    const hr = host.firstElementChild;
    expect(hr).toHaveClass("wui-divider");
    expect(hr).not.toHaveClass("wui-divider--spaced");

    const small = await mountVue(() => h(VueDivider, { spacing: "small" }));
    expect(small.host.firstElementChild).toHaveClass("wui-divider--spaced", "wui-divider--spaced-small");
    const large = await mountVue(() => h(VueDivider, { spacing: "large" }));
    expect(large.host.firstElementChild).toHaveClass("wui-divider--spaced", "wui-divider--spaced-large");
    const none = await mountVue(() => h(VueDivider, { spacing: "none" }));
    expect(none.host.firstElementChild).not.toHaveClass("wui-divider--spaced");
  });
});

describe("Icon (React + Vue)", () => {
  it("React Icon exports 16 icon paths/names and renders decorative svg by default", () => {
    expect(ReactIconDefault).toBe(ReactIcon);
    expect(ICON_NAMES).toHaveLength(16);
    expect(Object.keys(ICON_PATHS)).toEqual(ICON_NAMES);
    const { container } = render(<ReactIcon name="check" />);
    const svg = container.firstElementChild;
    expect(svg.tagName.toLowerCase()).toBe("svg");
    expect(svg).toHaveClass("wui-icon");
    expect(svg).toHaveAttribute("width", "20");
    expect(svg).toHaveAttribute("height", "20");
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    expect(svg).toHaveAttribute("stroke", "currentColor");
    expect(svg).toHaveAttribute("stroke-width", "1.5");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(svg.querySelector("path")).toHaveAttribute("d", ICON_PATHS.check);
  });

  it("React Icon applies size/strokeWidth and returns null for unknown name", () => {
    const { container, rerender } = render(
      <ReactIcon name="arrow-right" size={32} strokeWidth={2} />
    );
    const svg = container.firstElementChild;
    expect(svg).toHaveAttribute("width", "32");
    expect(svg).toHaveAttribute("height", "32");
    expect(svg).toHaveAttribute("stroke-width", "2");
    expect(svg.querySelector("path")).toHaveAttribute("d", ICON_PATHS["arrow-right"]);

    rerender(<ReactIcon name="not-an-icon" />);
    expect(container.firstElementChild).toBeNull();
    rerender(<ReactIcon />);
    expect(container.firstElementChild).toBeNull();
  });

  it("React Icon rest props come last: can override aria-hidden/className for accessible standalone use", () => {
    const { container } = render(
      <ReactIcon
        name="info"
        aria-hidden={false}
        role="img"
        aria-label="提示信息"
        className="custom-icon"
      />
    );
    const svg = screen.getByRole("img", { name: "提示信息" });
    expect(svg).toHaveAttribute("aria-hidden", "false");
    expect(svg).toHaveClass("custom-icon");
    expect(svg).not.toHaveClass("wui-icon");
    expect(container.querySelector("svg")).toBe(svg);
  });

  it("Vue Icon renders svg with path, supports attrs override, and renders nothing for unknown name", async () => {
    const { host } = await mountVue(() =>
      h(VueIcon, {
        name: "user",
        size: 24,
        strokeWidth: 1,
        "aria-hidden": "false",
        role: "img",
        "aria-label": "用户",
      })
    );
    const svg = host.firstElementChild;
    expect(svg.tagName.toLowerCase()).toBe("svg");
    expect(svg).toHaveClass("wui-icon");
    expect(svg).toHaveAttribute("width", "24");
    expect(svg).toHaveAttribute("stroke-width", "1");
    expect(svg).toHaveAttribute("aria-hidden", "false");
    expect(svg).toHaveAttribute("role", "img");
    expect(svg).toHaveAttribute("aria-label", "用户");

    const emptyView = await mountVue(() => h(VueIcon, { name: "missing" }));
    expect(emptyView.host.querySelector("svg")).toBeNull();
    expect(emptyView.host.textContent).toBe("");
  });

  it("Vue Icon module does not export ICON_PATHS or ICON_NAMES", () => {
    expect(VueIconModule.default).toBeDefined();
    expect(VueIconModule.ICON_PATHS).toBeUndefined();
    expect(VueIconModule.ICON_NAMES).toBeUndefined();
  });

  it("Vue Icon renders the exact same 16 path d values as React ICON_PATHS", async () => {
    for (const name of ICON_NAMES) {
      const { host, unmount } = await mountVue(() => h(VueIcon, { name }));
      expect(host.querySelector("path").getAttribute("d")).toBe(ICON_PATHS[name]);
      unmount();
    }
  });
});

describe("Empty (React + Vue)", () => {
  it("React Empty exports default === named and renders status region with decorative icon and description", () => {
    expect(ReactEmpty).toBe(ReactEmptyNamed);
    const { container } = render(
      <ReactEmpty description="暂无数据" className="extra" data-testid="empty" />
    );
    const root = container.firstElementChild;
    expect(root.tagName).toBe("DIV");
    expect(root).toHaveClass("wui-empty", "extra");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-live", "polite");
    expect(root).toHaveAttribute("data-testid", "empty");
    const icon = root.querySelector(".wui-empty__icon");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(root.querySelector(".wui-empty__desc").textContent).toBe("暂无数据");
    expect(root.querySelector(".wui-empty__action")).toBeNull();
  });

  it("React Empty renders children inside .wui-empty__action", () => {
    const onClick = vi.fn();
    const { container } = render(
      <ReactEmpty description="搜索结果为空">
        <button type="button" onClick={onClick}>新建条目</button>
      </ReactEmpty>
    );
    const action = container.querySelector(".wui-empty__action");
    expect(action).not.toBeNull();
    const btn = screen.getByRole("button", { name: "新建条目" });
    expect(btn.parentElement).toBe(action);
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("Vue Empty renders description, decorative icon, and forwards attrs to root", async () => {
    const { host } = await mountVue(() =>
      h(VueEmpty, {
        description: "暂无数据",
        class: "extra",
        "data-testid": "ve",
      })
    );
    const root = host.firstElementChild;
    expect(root).toHaveClass("wui-empty", "extra");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-live", "polite");
    expect(root).toHaveAttribute("data-testid", "ve");
    expect(root.querySelector(".wui-empty__icon")).toHaveAttribute("aria-hidden", "true");
    expect(root.querySelector(".wui-empty__desc").textContent).toBe("暂无数据");
    expect(root.querySelector(".wui-empty__action")).toBeNull();
  });

  it("Vue Empty wraps default slot inside .wui-empty__action", async () => {
    const onClick = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueEmpty,
        { description: "暂无数据" },
        { default: () => h("button", { type: "button", onClick }, "新建条目") }
      )
    );
    const action = host.querySelector(".wui-empty__action");
    expect(action).not.toBeNull();
    expect(action.querySelector("button").textContent).toBe("新建条目");
    await clickVue(action.querySelector("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
