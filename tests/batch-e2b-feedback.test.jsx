import { act, useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createApp, h, nextTick, ref } from "vue";

import ReactSkeleton, { Skeleton as ReactSkeletonNamed } from "../components/react/skeleton.jsx";
import ReactSpin, { Spin as ReactSpinNamed } from "../components/react/spin.jsx";
import ReactProgress, { Progress as ReactProgressNamed } from "../components/react/progress.jsx";
import ReactResult, { Result as ReactResultNamed } from "../components/react/result.jsx";
import ReactMessage, { Message as ReactMessageNamed } from "../components/react/message.jsx";
import ReactToast, { Toast as ReactToastNamed } from "../components/react/toast.jsx";
import * as ReactNotificationModule from "../components/react/notification.jsx";

import VueSkeleton from "../components/vue/skeleton.vue";
import VueSpin from "../components/vue/spin.vue";
import VueProgress from "../components/vue/progress.vue";
import VueResult from "../components/vue/result.vue";
import VueMessage from "../components/vue/message.vue";
import VueToast from "../components/vue/toast.vue";
import VueNotification from "../components/vue/notification.vue";

const { Notification: ReactNotification } = ReactNotificationModule;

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
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Skeleton (React + Vue)", () => {
  it("React Skeleton 双导出一致，默认 text 变体输出 role=status / aria-busy / aria-label", () => {
    expect(ReactSkeleton).toBe(ReactSkeletonNamed);
    const { container } = render(<ReactSkeleton />);
    const root = container.firstElementChild;
    expect(root.tagName).toBe("SPAN");
    expect(root).toHaveClass("wui-skeleton", "wui-skeleton--text");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(root).toHaveAttribute("aria-label", "加载中");
  });

  it("React Skeleton 支持 title/circle 变体与数字（自动补 px）/字符串宽高覆盖", () => {
    const { container, rerender } = render(<ReactSkeleton variant="title" width={120} height="2rem" />);
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-skeleton--title");
    expect(root.style.width).toBe("120px");
    expect(root.style.height).toBe("2rem");

    rerender(<ReactSkeleton variant="circle" width="40%" />);
    expect(container.firstElementChild).toHaveClass("wui-skeleton--circle");
    expect(container.firstElementChild.style.width).toBe("40%");
  });

  it("React Skeleton 透传 className / id / data-* 并合并 width/height 与 style", () => {
    const { container } = render(
      <ReactSkeleton variant="text" width={120} className="extra" id="sk-1" data-testid="sk" style={{ opacity: 0.5 }} />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-skeleton", "wui-skeleton--text", "extra");
    expect(root).toHaveAttribute("id", "sk-1");
    expect(root).toHaveAttribute("data-testid", "sk");
    expect(root.style.width).toBe("120px");
    expect(root.style.opacity).toBe("0.5");
  });

  it("Vue Skeleton 输出相同 ARIA 与变体类；数字 width/height 自动补 px，带单位字符串原样保留", async () => {
    const { host } = await mountVue(() =>
      h(VueSkeleton, { variant: "circle", width: 48, height: "3rem" })
    );
    const root = host.querySelector(".wui-skeleton");
    expect(root).toHaveClass("wui-skeleton--circle");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(root).toHaveAttribute("aria-label", "加载中");
    expect(root.style.width).toBe("48px");
    expect(root.style.height).toBe("3rem");
  });

  it("Vue Skeleton 通过 v-bind=\"$attrs\" 透传 id / class / data-*", async () => {
    const { host } = await mountVue(() =>
      h(VueSkeleton, { id: "vue-sk", class: "extra", "data-testid": "vue-sk" })
    );
    const root = host.querySelector(".wui-skeleton");
    expect(root).toHaveAttribute("id", "vue-sk");
    expect(root).toHaveClass("wui-skeleton", "wui-skeleton--text", "extra");
    expect(root).toHaveAttribute("data-testid", "vue-sk");
  });
});

describe("Spin (React + Vue)", () => {
  it("React Spin 独立模式默认渲染 status，spinning=false 返回 null，尺寸与 tip 改变类名和 aria-label", () => {
    expect(ReactSpin).toBe(ReactSpinNamed);
    const { container, rerender } = render(<ReactSpin />);
    const spin = screen.getByRole("status", { name: "加载中" });
    expect(spin).toHaveClass("wui-spin");
    expect(spin).toHaveAttribute("aria-live", "polite");
    expect(spin.querySelector(".wui-spin__dot")).toHaveAttribute("aria-hidden", "true");

    rerender(<ReactSpin size="large" tip="加载中…" />);
    const large = container.querySelector(".wui-spin");
    expect(large).toHaveClass("wui-spin--large");
    expect(large).not.toHaveAttribute("aria-label");
    expect(large.querySelector(".wui-spin__tip")).toHaveTextContent("加载中…");

    rerender(<ReactSpin spinning={false} />);
    expect(container.firstElementChild).toBeNull();
  });

  it("React Spin 包裹模式渲染 overlay 与容器 aria-busy，并把 rest 透传到 .wui-spin", () => {
    const onClick = vi.fn();
    const { container, rerender } = render(
      <ReactSpin wrapperClassName="wrap-extra" id="spin-1" onClick={onClick}>
        <p>正文内容</p>
      </ReactSpin>
    );
    const wrap = container.firstElementChild;
    expect(wrap).toHaveClass("wui-spin__container", "wrap-extra");
    expect(wrap).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("正文内容")).toBeInTheDocument();
    const spin = wrap.querySelector(".wui-spin__overlay .wui-spin");
    expect(spin).toHaveAttribute("id", "spin-1");
    fireEvent.click(spin);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <ReactSpin spinning={false} wrapperClassName="wrap-extra">
        <p>正文内容</p>
      </ReactSpin>
    );
    expect(wrap).not.toHaveAttribute("aria-busy");
    expect(wrap.querySelector(".wui-spin__overlay")).toBeNull();
    expect(screen.getByText("正文内容")).toBeInTheDocument();
  });

  it("React Spin children 为 0 或空串时仍进入包裹模式", () => {
    const { container, rerender } = render(<ReactSpin>{0}</ReactSpin>);
    const wrap = container.firstElementChild;
    expect(wrap).toHaveClass("wui-spin__container");
    expect(wrap).toHaveTextContent("0");
    expect(wrap.querySelector(".wui-spin__overlay .wui-spin")).not.toBeNull();

    rerender(<ReactSpin>{""}</ReactSpin>);
    expect(container.firstElementChild).toHaveClass("wui-spin__container");
    expect(container.firstElementChild.querySelector(".wui-spin__overlay .wui-spin")).not.toBeNull();
  });

  it("React Spin delay 在假定时器到期后才显示，提前关闭/重新开启会重置计时，卸载清理定时器", () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    const { container, rerender, unmount } = render(<ReactSpin delay={200} />);
    expect(container.firstElementChild).toBeNull();

    act(() => { vi.advanceTimersByTime(199); });
    expect(container.firstElementChild).toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    expect(container.querySelector(".wui-spin")).not.toBeNull();

    rerender(<ReactSpin spinning={false} delay={200} />);
    expect(container.firstElementChild).toBeNull();
    rerender(<ReactSpin spinning delay={200} />);
    expect(container.firstElementChild).toBeNull();
    act(() => { vi.advanceTimersByTime(100); });
    rerender(<ReactSpin spinning={false} delay={200} />);
    act(() => { vi.advanceTimersByTime(500); });
    expect(container.firstElementChild).toBeNull();

    rerender(<ReactSpin spinning delay={200} />);
    unmount();
    expect(clearSpy).toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(500); });
  });

  it("Vue Spin 支持独立/包裹插槽、#tip 插槽与 $attrs 透传", async () => {
    const { host } = await mountVue(() =>
      h(
        VueSpin,
        { size: "small", wrapperClassName: "vue-wrap", id: "vue-spin", "data-x": "1" },
        { default: () => h("span", "被包裹内容") }
      )
    );
    const wrap = host.querySelector(".wui-spin__container");
    expect(wrap).toHaveClass("vue-wrap");
    expect(wrap).toHaveAttribute("aria-busy", "true");
    expect(wrap).toHaveTextContent("被包裹内容");
    const spin = wrap.querySelector(".wui-spin");
    expect(spin).toHaveClass("wui-spin--small");
    expect(spin).toHaveAttribute("id", "vue-spin");
    expect(spin).toHaveAttribute("data-x", "1");

    // #tip 插槽有内容但 tip prop 为空时，aria-label 仍为「加载中」
    const tipSlot = await mountVue(() =>
      h(VueSpin, null, { tip: () => h("em", "插槽提示") })
    );
    const tipSpin = tipSlot.host.querySelector(".wui-spin");
    expect(tipSpin).toHaveAttribute("aria-label", "加载中");
    expect(tipSpin.querySelector(".wui-spin__tip em")).toHaveTextContent("插槽提示");

    const stopped = await mountVue(() => h(VueSpin, { spinning: false }));
    expect(stopped.host.querySelector(".wui-spin")).toBeNull();
  });

  it("Vue Spin delay 在假定时器下延迟显示，spinning 切换重置计时，卸载清理定时器", async () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    const spinning = ref(true);
    const { host, unmount } = await mountVue(() =>
      h(VueSpin, { spinning: spinning.value, delay: 150 })
    );
    expect(host.querySelector(".wui-spin")).toBeNull();

    act(() => { vi.advanceTimersByTime(149); });
    await flush();
    expect(host.querySelector(".wui-spin")).toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    await flush();
    expect(host.querySelector(".wui-spin")).not.toBeNull();

    spinning.value = false;
    await flush();
    expect(host.querySelector(".wui-spin")).toBeNull();
    spinning.value = true;
    await flush();
    expect(host.querySelector(".wui-spin")).toBeNull();

    unmount();
    expect(clearSpy).toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(500); });
  });
});

describe("Progress (React + Vue)", () => {
  it("React Progress 双导出一致，输出 progressbar ARIA，label / showValue 控制 meta 行与四舍五入百分比", () => {
    expect(ReactProgress).toBe(ReactProgressNamed);
    const { container, rerender } = render(<ReactProgress value={1} max={3} />);
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "1");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "3");
    expect(bar).toHaveAttribute("aria-label", "进度");
    expect(container.querySelector(".wui-progress__meta")).toBeNull();

    rerender(<ReactProgress value={1} max={3} aria-label="自定义进度" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-label", "自定义进度");

    rerender(<ReactProgress value={1} max={3} label="上传进度" showValue />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-label", "上传进度");
    expect(container.querySelector(".wui-progress__label")).toHaveTextContent("上传进度");
    expect(container.querySelector(".wui-progress__value")).toHaveTextContent("33%");
  });

  it("React Progress clamps fill and ARIA values and handles zero max safely", () => {
    const { container, rerender } = render(<ReactProgress value={-20} max={100} showValue />);
    expect(container.querySelector(".wui-progress__value")).toHaveTextContent("0%");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");

    rerender(<ReactProgress value={150} max={100} showValue />);
    expect(container.querySelector(".wui-progress__value")).toHaveTextContent("100%");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");

    rerender(<ReactProgress value={0} max={0} showValue />);
    expect(container.querySelector(".wui-progress__value")).toHaveTextContent("0%");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "0");

    rerender(<ReactProgress value={50} />);
    const fill = container.querySelector(".wui-progress__fill");
    expect(fill.style.width).toBe("100%");
    expect(fill.style.transformOrigin).toBe("left");
    expect(fill.style.transition).toBe("none");
  });

  it("React Progress forwards className / id / data-* to its root", () => {
    const { container } = render(
      <ReactProgress value={30} className="extra" id="pg-1" data-testid="pg" />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-progress", "extra");
    expect(root).toHaveAttribute("id", "pg-1");
    expect(root).toHaveAttribute("data-testid", "pg");
    expect(root).toHaveAttribute("role", "progressbar");
  });

  it("Vue Progress 输出 progressbar ARIA 与按 pct 计算的填充宽度，透传 $attrs", async () => {
    const { host } = await mountVue(() =>
      h(VueProgress, { value: 1, max: 3, label: "同步进度", showValue: true, id: "vue-pg", "data-x": "1" })
    );
    const bar = host.querySelector(".wui-progress");
    expect(bar).toHaveAttribute("role", "progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "1");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "3");
    expect(bar).toHaveAttribute("aria-label", "同步进度");
    expect(bar).toHaveAttribute("id", "vue-pg");
    expect(bar).toHaveAttribute("data-x", "1");
    expect(host.querySelector(".wui-progress__value")).toHaveTextContent("33%");
    expect(parseFloat(host.querySelector(".wui-progress__fill").style.width)).toBeCloseTo(100 / 3, 5);
  });

  it("Vue Progress clamps fill and ARIA values and handles zero max safely", async () => {
    const value = ref(150);
    const max = ref(100);
    const { host } = await mountVue(() =>
      h(VueProgress, { value: value.value, max: max.value, showValue: true })
    );
    expect(host.querySelector(".wui-progress__fill").style.width).toBe("100%");
    expect(host.querySelector(".wui-progress")).toHaveAttribute("aria-valuenow", "100");
    expect(host.querySelector(".wui-progress")).toHaveAttribute("aria-label", "进度");

    value.value = -5;
    await flush();
    expect(host.querySelector(".wui-progress__fill").style.width).toBe("0%");
    expect(host.querySelector(".wui-progress")).toHaveAttribute("aria-valuenow", "0");

    value.value = 0;
    max.value = 0;
    await flush();
    expect(host.querySelector(".wui-progress__value")).toHaveTextContent("0%");
    expect(host.querySelector(".wui-progress")).toHaveAttribute("aria-valuenow", "0");
    expect(host.querySelector(".wui-progress")).toHaveAttribute("aria-valuemax", "0");
    expect(host.querySelector(".wui-progress__fill").style.width).toBe("0%");
  });
});

describe("Result (React + Vue)", () => {
  it("React Result 双导出一致，默认 info 状态与 role=status / aria-live=polite", () => {
    expect(ReactResult).toBe(ReactResultNamed);
    const { container } = render(<ReactResult title="已完成" />);
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-result");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-live", "polite");
    const icon = container.querySelector(".wui-result__icon");
    expect(icon).toHaveClass("wui-result__icon--info");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon).toHaveTextContent("ℹ");
    expect(container.querySelector(".wui-result__subtitle")).toBeNull();
    expect(container.querySelector(".wui-result__extra")).toBeNull();
  });

  it("React Result 覆盖 7 种状态字形，未知 status 回退 info 字形，icon 自定义覆盖默认字形", () => {
    const cases = [
      ["success", "✓"],
      ["error", "✗"],
      ["warning", "⚠"],
      ["info", "ℹ"],
      ["404", "404"],
      ["403", "403"],
      ["500", "500"],
    ];
    for (const [status, glyph] of cases) {
      const { container, unmount } = render(<ReactResult status={status} title={status} />);
      const icon = container.querySelector(".wui-result__icon");
      expect(icon).toHaveClass(`wui-result__icon--${status}`);
      expect(icon).toHaveTextContent(glyph);
      unmount();
    }
    const { container } = render(<ReactResult status="custom" icon={<b>★</b>} title="自定义" />);
    expect(container.querySelector(".wui-result__icon")).toHaveClass("wui-result__icon--custom");
    expect(container.querySelector(".wui-result__icon b")).toHaveTextContent("★");
  });

  it("React Result 渲染 ReactNode 标题/副标题/操作区，并透传 className / style / rest", () => {
    const onClick = vi.fn();
    const { container } = render(
      <ReactResult
        status="success"
        title={<span>支付成功</span>}
        subTitle={<em>订单号 123</em>}
        extra={<button type="button">返回首页</button>}
        className="extra-cls"
        style={{ marginTop: "4px" }}
        id="res-1"
        onClick={onClick}
      />
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-result", "extra-cls");
    expect(root).toHaveAttribute("id", "res-1");
    expect(root.style.marginTop).toBe("4px");
    expect(container.querySelector(".wui-result__title span")).toHaveTextContent("支付成功");
    expect(container.querySelector(".wui-result__subtitle em")).toHaveTextContent("订单号 123");
    expect(container.querySelector(".wui-result__extra button")).toHaveTextContent("返回首页");
    fireEvent.click(root);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("Vue Result 支持状态字形、icon prop（VNode）与 #icon 插槽优先", async () => {
    const { host } = await mountVue(() =>
      h(VueResult, { status: "404", title: "页面不存在", id: "vue-res", class: "extra" })
    );
    const root = host.querySelector(".wui-result");
    expect(root).toHaveClass("extra");
    expect(root).toHaveAttribute("id", "vue-res");
    expect(root).toHaveAttribute("role", "status");
    expect(host.querySelector(".wui-result__icon")).toHaveClass("wui-result__icon--404");
    expect(host.querySelector(".wui-result__icon")).toHaveTextContent("404");
    expect(host.querySelector(".wui-result__subtitle")).toBeNull();

    const custom = await mountVue(() =>
      h(
        VueResult,
        { status: "success", icon: h("span", { class: "vnode-icon" }, "OK") },
        { icon: () => h("span", { class: "slot-icon" }, "插槽图标") }
      )
    );
    expect(custom.host.querySelector(".slot-icon")).toHaveTextContent("插槽图标");
    expect(custom.host.querySelector(".vnode-icon")).toBeNull();
  });

  it("Vue Result 的 title / sub-title / extra 插槽优先于同名 prop", async () => {
    const { host } = await mountVue(() =>
      h(
        VueResult,
        { status: "warning", title: "prop标题", subTitle: "prop副标题", extra: "prop操作" },
        {
          title: () => h("strong", "插槽标题"),
          "sub-title": () => h("span", "插槽副标题"),
          extra: () => h("button", { type: "button" }, "重试"),
        }
      )
    );
    expect(host.querySelector(".wui-result__title strong")).toHaveTextContent("插槽标题");
    expect(host.querySelector(".wui-result__subtitle span")).toHaveTextContent("插槽副标题");
    expect(host.querySelector(".wui-result__extra button")).toHaveTextContent("重试");
    expect(host.textContent).not.toContain("prop标题");
  });
});

describe("Message (React + Vue)", () => {
  it("React Message 双导出一致，渲染 role=status，type 拼接修饰类并透传 className/id/data-*", () => {
    expect(ReactMessage).toBe(ReactMessageNamed);
    const { container, rerender } = render(
      <ReactMessage autoClose={0} id="msg-1" className="extra" data-testid="msg">已保存</ReactMessage>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-message", "extra");
    expect(root).not.toHaveClass("wui-message--success");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-live", "polite");
    expect(root).toHaveAttribute("id", "msg-1");
    expect(root).toHaveAttribute("data-testid", "msg");

    rerender(<ReactMessage type="error" autoClose={0}>失败</ReactMessage>);
    expect(container.firstElementChild).toHaveClass("wui-message--error");
    rerender(<ReactMessage type="danger" autoClose={0}>失败</ReactMessage>);
    expect(container.firstElementChild).toHaveClass("wui-message--danger");
  });

  it("React Message 默认 3000ms 后调用 onDone 一次，但不会自行从 DOM 移除", () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    const { container } = render(<ReactMessage onDone={onDone}>已发布</ReactMessage>);
    act(() => { vi.advanceTimersByTime(2999); });
    expect(onDone).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".wui-message")).not.toBeNull();
  });

  it("React Message autoClose=0 常显；autoClose 变化重置计时；onDone 变化不重置计时且调用最新回调；卸载清理", () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    const firstDone = vi.fn();
    const secondDone = vi.fn();
    const { rerender, unmount } = render(<ReactMessage autoClose={0} onDone={firstDone}>常显</ReactMessage>);
    act(() => { vi.advanceTimersByTime(10000); });
    expect(firstDone).not.toHaveBeenCalled();

    rerender(<ReactMessage autoClose={500} onDone={firstDone}>计时</ReactMessage>);
    act(() => { vi.advanceTimersByTime(200); });
    rerender(<ReactMessage autoClose={500} onDone={secondDone}>计时</ReactMessage>);
    act(() => { vi.advanceTimersByTime(300); });
    // 依赖数组仅 [autoClose]，计时不因回调引用变化重置，但通过 ref 调用最新 onDone
    expect(firstDone).not.toHaveBeenCalled();
    expect(secondDone).toHaveBeenCalledTimes(1);

    rerender(<ReactMessage autoClose={800} onDone={secondDone}>重新计时</ReactMessage>);
    unmount();
    expect(clearSpy).toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(2000); });
    expect(secondDone).toHaveBeenCalledTimes(1);
  });

  it("Vue Message 渲染 role=status、type 修饰类、默认插槽，并透传 $attrs", async () => {
    const { host } = await mountVue(() =>
      h(VueMessage, { type: "warning", autoClose: 0, id: "vue-msg", "data-x": "1" }, { default: () => "磁盘不足" })
    );
    const root = host.querySelector(".wui-message");
    expect(root).toHaveClass("wui-message--warning");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-live", "polite");
    expect(root).toHaveAttribute("id", "vue-msg");
    expect(root).toHaveAttribute("data-x", "1");
    expect(root).toHaveTextContent("磁盘不足");
  });

  it("Vue Message 到期 emit done 且不自行卸载；autoClose=0 不触发；autoClose 变化重新计时；卸载清理", async () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    const onDone = vi.fn();
    const autoClose = ref(0);
    const { host, unmount } = await mountVue(() =>
      h(VueMessage, { autoClose: autoClose.value, onDone }, { default: () => "提示" })
    );
    act(() => { vi.advanceTimersByTime(5000); });
    expect(onDone).not.toHaveBeenCalled();

    autoClose.value = 400;
    await flush();
    act(() => { vi.advanceTimersByTime(200); });
    autoClose.value = 600;
    await flush();
    act(() => { vi.advanceTimersByTime(300); });
    expect(onDone).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(300); });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(host.querySelector(".wui-message")).not.toBeNull();

    autoClose.value = 500;
    await flush();
    unmount();
    expect(clearSpy).toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

describe("Toast (React + Vue)", () => {
  it("React Toast 双导出一致，默认 top-center + role=status，error 类型切换为 role=alert / assertive", () => {
    expect(ReactToast).toBe(ReactToastNamed);
    const { container, rerender } = render(<ReactToast>已保存</ReactToast>);
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-toast", "wui-toast--top-center");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-live", "polite");

    rerender(<ReactToast type="error">保存失败</ReactToast>);
    expect(root).toHaveClass("wui-toast--error");
    expect(root).toHaveAttribute("role", "alert");
    expect(root).toHaveAttribute("aria-live", "assertive");

    rerender(<ReactToast type="success">成功</ReactToast>);
    expect(root).toHaveClass("wui-toast--success");
    expect(root).toHaveAttribute("role", "status");
  });

  it("React Toast 支持 6 种位置、small/large 尺寸，并透传 className / style / rest", () => {
    const positions = ["top-center", "top-right", "top-left", "bottom-center", "bottom-right", "bottom-left"];
    for (const position of positions) {
      const { container, unmount } = render(<ReactToast position={position} size="small" className="extra" id={`t-${position}`}>x</ReactToast>);
      const root = container.firstElementChild;
      expect(root).toHaveClass(`wui-toast--${position}`, "wui-toast--small", "extra");
      expect(root).toHaveAttribute("id", `t-${position}`);
      unmount();
    }
    const { container } = render(<ReactToast size="large" style={{ zIndex: 5 }}>大</ReactToast>);
    expect(container.firstElementChild).toHaveClass("wui-toast--large");
    expect(container.firstElementChild.style.zIndex).toBe("5");
  });

  it("React Toast 到期回调 onClose 但不自行卸载；onClose 引用变化不重置计时，duration 变化才重置", () => {
    vi.useFakeTimers();
    const firstClose = vi.fn();
    const secondClose = vi.fn();
    const duration = 300;
    const { container, rerender } = render(<ReactToast duration={duration} onClose={firstClose}>提示</ReactToast>);
    act(() => { vi.advanceTimersByTime(100); });
    rerender(<ReactToast duration={duration} onClose={secondClose}>提示</ReactToast>);
    act(() => { vi.advanceTimersByTime(200); });
    expect(firstClose).not.toHaveBeenCalled();
    expect(secondClose).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".wui-toast")).not.toBeNull();

    rerender(<ReactToast duration={500} onClose={secondClose}>提示</ReactToast>);
    act(() => { vi.advanceTimersByTime(499); });
    expect(secondClose).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(1); });
    expect(secondClose).toHaveBeenCalledTimes(2);
  });

  it("React Toast duration=0 常显不回调，卸载时清理未到期定时器", () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    const onClose = vi.fn();
    const { rerender, unmount } = render(<ReactToast duration={0} onClose={onClose}>常显</ReactToast>);
    act(() => { vi.advanceTimersByTime(10000); });
    expect(onClose).not.toHaveBeenCalled();

    rerender(<ReactToast duration={1000} onClose={onClose}>计时</ReactToast>);
    unmount();
    expect(clearSpy).toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(2000); });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("Vue Toast 输出位置/尺寸/语义类与 error 的 alert 角色，透传 $attrs，并在 duration 到期时 emit close（不自行卸载）", async () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const duration = ref(250);
    const { host } = await mountVue(() =>
      h(
        VueToast,
        { type: "error", position: "bottom-right", size: "large", duration: duration.value, onClose, id: "vue-toast" },
        { default: () => "删除失败" }
      )
    );
    const root = host.querySelector(".wui-toast");
    expect(root).toHaveClass("wui-toast--error", "wui-toast--bottom-right", "wui-toast--large");
    expect(root).toHaveAttribute("role", "alert");
    expect(root).toHaveAttribute("aria-live", "assertive");
    expect(root).toHaveAttribute("id", "vue-toast");

    act(() => { vi.advanceTimersByTime(100); });
    duration.value = 400;
    await flush();
    act(() => { vi.advanceTimersByTime(250); });
    expect(onClose).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(150); });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(host.querySelector(".wui-toast")).not.toBeNull();

    duration.value = 0;
    await flush();
    act(() => { vi.advanceTimersByTime(5000); });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("Notification (React + Vue)", () => {
  it("React Notification 仅命名导出（无 default），info 输出 status，error/danger 输出 alert，渲染标题/描述/children 与关闭按钮", () => {
    expect(ReactNotificationModule.default).toBeUndefined();
    expect(typeof ReactNotification).toBe("function");
    const { container, rerender } = render(
      <ReactNotification title="构建完成" description="耗时 12s" className="extra" id="ntf-1">
        <a href="#log">查看日志</a>
      </ReactNotification>
    );
    const root = container.firstElementChild;
    expect(root).toHaveClass("wui-notification", "wui-notification--info", "extra");
    expect(root).toHaveAttribute("id", "ntf-1");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-live", "polite");
    expect(container.querySelector(".wui-notification__title")).toHaveTextContent("构建完成");
    expect(container.querySelector(".wui-notification__description")).toHaveTextContent("耗时 12s");
    expect(screen.getByRole("link", { name: "查看日志" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "关闭" })).toHaveClass("wui-notification__close");

    rerender(<ReactNotification key="err" type="error" title="失败" />);
    expect(container.firstElementChild).toHaveAttribute("role", "alert");
    expect(container.firstElementChild).toHaveAttribute("aria-live", "assertive");
    rerender(<ReactNotification key="danger" type="danger" title="危险" />);
    expect(container.firstElementChild).toHaveClass("wui-notification--danger");
    expect(container.firstElementChild).toHaveAttribute("role", "alert");
  });

  it("React Notification 手动关闭后立即隐藏且 onClose 只触发一次，后续计时到期不重复回调", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { container } = render(<ReactNotification title="提示" duration={1000} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "关闭" }));
    expect(container.firstElementChild).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("React Notification 默认 4500ms 自动关闭并回调一次；duration=0 常显；duration 变化重置计时；卸载清理", () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    const onAuto = vi.fn();
    const { container, rerender } = render(<ReactNotification title="自动" onClose={onAuto} />);
    act(() => { vi.advanceTimersByTime(4499); });
    expect(onAuto).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(onAuto).toHaveBeenCalledTimes(1);
    expect(container.firstElementChild).toBeNull();

    const onZero = vi.fn();
    rerender(<ReactNotification key="zero" title="常显" duration={0} onClose={onZero} />);
    act(() => { vi.advanceTimersByTime(10000); });
    expect(onZero).not.toHaveBeenCalled();
    expect(container.firstElementChild).not.toBeNull();

    rerender(<ReactNotification key="zero" title="常显" duration={600} onClose={onZero} />);
    act(() => { vi.advanceTimersByTime(300); });
    rerender(<ReactNotification key="zero" title="常显" duration={900} onClose={onZero} />);
    act(() => { vi.advanceTimersByTime(300); });
    expect(onZero).not.toHaveBeenCalled();
    rerender(<ReactNotification key="zero" title="常显" duration={900} onClose={onZero} />);
    const clearCallsBefore = clearSpy.mock.calls.length;
    rerender(<ReactNotification key="zero" title="常显" duration={1000} onClose={onZero} />);
    expect(clearSpy.mock.calls.length).toBeGreaterThan(clearCallsBefore);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(onZero).toHaveBeenCalledTimes(1);
  });

  it("Vue Notification 渲染类型类、标题/描述/插槽、关闭按钮与 $attrs（info 为 status，error/danger 为 alert）", async () => {
    const { host } = await mountVue(() =>
      h(
        VueNotification,
        { type: "success", title: "已同步", description: "全部完成", duration: 0, className: "extra", id: "vue-ntf" },
        { default: () => h("span", { class: "ntf-slot" }, "附加内容") }
      )
    );
    const root = host.querySelector(".wui-notification");
    expect(root).toHaveClass("wui-notification--success", "extra");
    expect(root).toHaveAttribute("role", "status");
    expect(root).toHaveAttribute("aria-live", "polite");
    expect(root).toHaveAttribute("id", "vue-ntf");
    expect(host.querySelector(".wui-notification__title")).toHaveTextContent("已同步");
    expect(host.querySelector(".wui-notification__description")).toHaveTextContent("全部完成");
    expect(host.querySelector(".ntf-slot")).toHaveTextContent("附加内容");
    expect(host.querySelector(".wui-notification__close")).toHaveAttribute("aria-label", "关闭");

    const danger = await mountVue(() =>
      h(VueNotification, { type: "danger", title: "危险", duration: 0 })
    );
    const dangerRoot = danger.host.querySelector(".wui-notification");
    expect(dangerRoot).toHaveClass("wui-notification--danger");
    expect(dangerRoot).toHaveAttribute("role", "alert");
    expect(dangerRoot).toHaveAttribute("aria-live", "assertive");
  });

  it("Vue Notification 手动关闭与自动关闭均只 emit close 一次；duration 变化重新计时；卸载清理定时器", async () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    const onClose = vi.fn();
    const duration = ref(500);
    const { host } = await mountVue(() =>
      h(VueNotification, { title: "提示", duration: duration.value, onClose })
    );
    act(() => { vi.advanceTimersByTime(200); });
    duration.value = 800;
    await flush();
    act(() => { vi.advanceTimersByTime(300); });
    expect(onClose).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(500); });
    await flush();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(host.querySelector(".wui-notification")).toBeNull();

    const manualClose = vi.fn();
    const manual = await mountVue(() =>
      h(VueNotification, { title: "手动", duration: 1000, onClose: manualClose })
    );
    manual.host.querySelector(".wui-notification__close").click();
    await flush();
    expect(manual.host.querySelector(".wui-notification")).toBeNull();
    expect(manualClose).toHaveBeenCalledTimes(1);

    const pendingClose = vi.fn();
    const pending = await mountVue(() =>
      h(VueNotification, { title: "卸载清理", duration: 1000, onClose: pendingClose })
    );
    pending.unmount();
    expect(clearSpy).toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(5000); });
    expect(manualClose).toHaveBeenCalledTimes(1);
    expect(pendingClose).not.toHaveBeenCalled();
  });
});
