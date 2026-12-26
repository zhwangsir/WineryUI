import { act, createElement } from "react";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { createApp, h, nextTick } from "vue";

import ReactThinkingBlock from "../components/react/thinking-block.jsx";
import ReactToolCallCard from "../components/react/tool-call-card.jsx";
import ReactCitationList from "../components/react/citation-list.jsx";
import ReactModelSelector from "../components/react/model-selector.jsx";
import ReactAgentTimeline from "../components/react/agent-timeline.jsx";
import ReactApprovalCard from "../components/react/approval-card.jsx";

import VueThinkingBlock from "../components/vue/thinking-block.vue";
import VueToolCallCard from "../components/vue/tool-call-card.vue";
import VueCitationList from "../components/vue/citation-list.vue";
import VueModelSelector from "../components/vue/model-selector.vue";
import VueAgentTimeline from "../components/vue/agent-timeline.vue";
import VueApprovalCard from "../components/vue/approval-card.vue";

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

describe("ThinkingBlock (React + Vue)", () => {
  it("React ThinkingBlock starts collapsed and expands on toggle", async () => {
    const onExpandedChange = vi.fn();
    const { container } = render(
      <ReactThinkingBlock content="先确认环境" onExpandedChange={onExpandedChange} />
    );
    const toggle = container.querySelector(".wui-thinking-block__toggle");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    const content = container.querySelector(".wui-thinking-block__content");
    expect(content).toHaveTextContent("先确认环境");
    expect(content).not.toBeVisible();

    await act(async () => {
      toggle.click();
    });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(content).toBeVisible();
    expect(container.querySelector(".wui-thinking-block")).toHaveClass("wui-thinking-block--expanded");
    expect(onExpandedChange).toHaveBeenCalledTimes(1);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
  });

  it("React ThinkingBlock stays controlled by the expanded prop", async () => {
    const onExpandedChange = vi.fn();
    const { container } = render(
      <ReactThinkingBlock content="受控内容" expanded={false} onExpandedChange={onExpandedChange} />
    );
    const toggle = container.querySelector(".wui-thinking-block__toggle");
    await act(async () => {
      toggle.click();
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(container.querySelector(".wui-thinking-block__content")).not.toBeVisible();
    expect(onExpandedChange).toHaveBeenCalledWith(true);
  });

  it("React ThinkingBlock renders the duration and title", () => {
    const { container } = render(<ReactThinkingBlock title="推理" duration={1500} content="x" />);
    expect(container.querySelector(".wui-thinking-block__label")).toHaveTextContent("推理");
    expect(container.querySelector(".wui-thinking-block__duration")).toHaveTextContent("1.5s");
  });

  it("Vue ThinkingBlock expands from defaultExpanded and emits expanded-change", async () => {
    const expandedChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueThinkingBlock, { content: "先确认环境", defaultExpanded: true, onExpandedChange: expandedChange })
    );
    const toggle = host.querySelector(".wui-thinking-block__toggle");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(host.querySelector(".wui-thinking-block__content").hidden).toBe(false);

    await act(async () => {
      toggle.click();
    });
    await flush();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(expandedChange).toHaveBeenCalledTimes(1);
    expect(expandedChange).toHaveBeenCalledWith(false);
  });

  it("Vue ThinkingBlock stays controlled by the expanded prop", async () => {
    const expandedChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueThinkingBlock, { content: "受控内容", expanded: false, onExpandedChange: expandedChange })
    );
    const toggle = host.querySelector(".wui-thinking-block__toggle");
    await act(async () => {
      toggle.click();
    });
    await flush();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(expandedChange).toHaveBeenCalledWith(true);
  });
});

describe("ToolCallCard (React + Vue)", () => {
  const args = { path: "/tmp/report.md", limit: 5 };

  it("React ToolCallCard shows the tool name and status and toggles the body", async () => {
    const onToggle = vi.fn();
    const { container } = render(
      <ReactToolCallCard name="read_file" args={args} status="success" result={{ ok: true }} onToggle={onToggle} />
    );
    expect(container.querySelector(".wui-tool-call-card__name")).toHaveTextContent("read_file");
    expect(container.querySelector(".wui-tool-call-card__status")).toHaveTextContent("成功");
    expect(container.querySelector(".wui-tool-call-card")).toHaveClass("wui-tool-call-card--success");

    const toggle = container.querySelector(".wui-tool-call-card__toggle");
    const body = container.querySelector(".wui-tool-call-card__body");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(body).not.toBeVisible();

    await act(async () => {
      toggle.click();
    });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(body).toBeVisible();
    expect(body.textContent).toContain('"limit": 5');
    expect(body.textContent).toContain('"ok": true');
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it("React ToolCallCard escapes JSON payloads instead of injecting HTML", async () => {
    const { container } = render(
      <ReactToolCallCard name="run" args={{ note: "<script>alert(1)</script>" }} defaultExpanded />
    );
    const code = container.querySelector(".wui-tool-call-card__code");
    expect(code.textContent).toContain("<script>alert(1)</script>");
    expect(container.querySelector("script")).toBeNull();
  });

  it("React ToolCallCard renders the error state", () => {
    const { container } = render(
      <ReactToolCallCard name="fetch" status="error" error="网络不可用" defaultExpanded />
    );
    expect(container.querySelector(".wui-tool-call-card")).toHaveClass("wui-tool-call-card--error");
    expect(container.querySelector(".wui-tool-call-card__error")).toHaveTextContent("网络不可用");
  });

  it("Vue ToolCallCard emits toggle and renders the JSON body", async () => {
    const toggle = vi.fn();
    const { host } = await mountVue(() =>
      h(VueToolCallCard, { name: "read_file", args, status: "running", onToggle: toggle })
    );
    expect(host.querySelector(".wui-tool-call-card__status").textContent).toContain("执行中");
    const button = host.querySelector(".wui-tool-call-card__toggle");
    expect(button.getAttribute("aria-expanded")).toBe("false");

    await act(async () => {
      button.click();
    });
    await flush();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(toggle).toHaveBeenCalledWith(true);
    expect(host.querySelector(".wui-tool-call-card__code").textContent).toContain('"limit": 5');
  });

  it("Vue ToolCallCard escapes JSON payloads instead of injecting HTML", async () => {
    const { host } = await mountVue(() =>
      h(VueToolCallCard, { name: "run", args: { note: "<script>alert(1)</script>" }, defaultExpanded: true })
    );
    expect(host.querySelector(".wui-tool-call-card__code").textContent).toContain(
      "<script>alert(1)</script>"
    );
    expect(host.querySelector("script")).toBeNull();
  });
});

describe("CitationList (React + Vue)", () => {
  const citations = [
    { index: 1, title: "设计令牌说明", url: "https://example.com/tokens", snippet: "令牌是唯一来源", source: "文档" },
    { index: 2, title: "组件契约", url: "https://example.com/contract", snippet: "契约需逐字段核对", source: "仓库" },
    { index: 3, title: "测试策略", url: "https://example.com/tests", snippet: "断言真实行为", source: "仓库" },
    { index: 4, title: "发布流程", url: "https://example.com/release", snippet: "先跑单文件测试", source: "文档" },
  ];

  it("React CitationList limits the visible rows and expands on demand", async () => {
    const { container } = render(<ReactCitationList citations={citations} maxVisible={2} />);
    expect(container.querySelectorAll(".wui-citation-list__item")).toHaveLength(2);
    const more = container.querySelector(".wui-citation-list__more");
    expect(more).toHaveTextContent("显示全部 4 条来源");
    await act(async () => {
      more.click();
    });
    expect(container.querySelectorAll(".wui-citation-list__item")).toHaveLength(4);
    expect(container.querySelector(".wui-citation-list__more")).toBeNull();
  });

  it("React CitationList reports the selected citation and marks the active one", async () => {
    const onSelect = vi.fn();
    const { container } = render(
      <ReactCitationList citations={citations} activeIndex={1} onSelect={onSelect} maxVisible={4} />
    );
    const items = container.querySelectorAll(".wui-citation-list__item");
    expect(items[1]).toHaveClass("wui-citation-list__item--active");
    expect(items[1].querySelector(".wui-citation-list__button")).toHaveAttribute("aria-current", "true");

    await act(async () => {
      items[2].querySelector(".wui-citation-list__button").click();
    });
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0]).toBe(citations[2]);
    expect(onSelect.mock.calls[0][1]).toBe(2);
  });

  it("React CitationList highlights the matched text without raw HTML", () => {
    const { container } = render(
      <ReactCitationList citations={citations} highlightText="契约" maxVisible={4} />
    );
    const marks = container.querySelectorAll("mark.wui-citation-list__highlight");
    expect(marks.length).toBe(2);
    expect(marks[0]).toHaveTextContent("契约");
    const snippets = container.querySelectorAll(".wui-citation-list__snippet");
    expect(snippets[1].textContent).toContain("契约需逐字段核对");
  });

  it("React CitationList renders an empty state", () => {
    const { container } = render(<ReactCitationList citations={[]} />);
    expect(container.querySelector(".wui-citation-list__empty")).toHaveTextContent("暂无引用来源");
  });

  it("Vue CitationList emits select and marks the active row", async () => {
    const select = vi.fn();
    const { host } = await mountVue(() =>
      h(VueCitationList, { citations, activeIndex: 0, maxVisible: 4, onSelect: select })
    );
    const items = host.querySelectorAll(".wui-citation-list__item");
    expect(items[0]).toHaveClass("wui-citation-list__item--active");

    await act(async () => {
      items[1].querySelector(".wui-citation-list__button").click();
    });
    expect(select).toHaveBeenCalledTimes(1);
    expect(select.mock.calls[0][0]).toBe(citations[1]);
    expect(select.mock.calls[0][1]).toBe(1);
  });

  it("Vue CitationList expands the truncated list", async () => {
    const { host } = await mountVue(() => h(VueCitationList, { citations, maxVisible: 1 }));
    expect(host.querySelectorAll(".wui-citation-list__item")).toHaveLength(1);
    await act(async () => {
      host.querySelector(".wui-citation-list__more").click();
    });
    await flush();
    expect(host.querySelectorAll(".wui-citation-list__item")).toHaveLength(4);
  });
});

describe("ModelSelector (React + Vue)", () => {
  const models = [
    { id: "fast", name: "快速模型", description: "低延迟" },
    { id: "smart", name: "深度模型", description: "更准但更慢" },
    { id: "local", name: "本地模型", description: "离线运行", disabled: true },
  ];

  it("React ModelSelector opens the listbox and selects with the keyboard", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactModelSelector models={models} onChange={onChange} />);
    const trigger = container.querySelector(".wui-model-selector__trigger");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(container.querySelector(".wui-model-selector__placeholder")).toHaveTextContent("选择模型");

    await act(async () => {
      trigger.click();
    });
    const listbox = container.querySelector('[role="listbox"]');
    expect(listbox).not.toBeNull();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(listbox.querySelectorAll('[role="option"]')).toHaveLength(3);
    expect(listbox.getAttribute("aria-activedescendant")).toMatch(/-option-0$/);

    await act(async () => {
      fireEvent.keyDown(listbox, { key: "ArrowDown" });
    });
    expect(listbox.getAttribute("aria-activedescendant")).toMatch(/-option-1$/);

    await act(async () => {
      fireEvent.keyDown(listbox, { key: "Enter" });
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBe(models[1]);
    expect(onChange.mock.calls[0][1]).toBe(1);
    expect(container.querySelector(".wui-model-selector__value")).toHaveTextContent("深度模型");
    expect(container.querySelector('[role="listbox"]')).toBeNull();
  });

  it("React ModelSelector closes on Escape and on an outside click", async () => {
    const { container } = render(<ReactModelSelector models={models} />);
    const trigger = container.querySelector(".wui-model-selector__trigger");

    await act(async () => {
      trigger.click();
    });
    expect(container.querySelector('[role="listbox"]')).not.toBeNull();
    await act(async () => {
      fireEvent.keyDown(container.querySelector(".wui-model-selector"), { key: "Escape" });
    });
    expect(container.querySelector('[role="listbox"]')).toBeNull();

    await act(async () => {
      trigger.click();
    });
    expect(container.querySelector('[role="listbox"]')).not.toBeNull();
    await act(async () => {
      fireEvent.mouseDown(document.body);
    });
    expect(container.querySelector('[role="listbox"]')).toBeNull();
  });

  it("React ModelSelector skips disabled models and honours the disabled prop", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactModelSelector models={models} onChange={onChange} />);
    const trigger = container.querySelector(".wui-model-selector__trigger");
    await act(async () => {
      trigger.click();
    });
    const listbox = container.querySelector('[role="listbox"]');
    const options = listbox.querySelectorAll('[role="option"]');
    expect(options[2]).toHaveAttribute("aria-disabled", "true");

    await act(async () => {
      fireEvent.keyDown(listbox, { key: "ArrowDown" });
    });
    expect(listbox.getAttribute("aria-activedescendant")).toMatch(/-option-1$/);

    // 第二次下移会跳过被禁用的第三项并回绕，禁用项永远不会被激活。
    await act(async () => {
      fireEvent.keyDown(listbox, { key: "ArrowDown" });
    });
    expect(listbox.getAttribute("aria-activedescendant")).toMatch(/-option-0$/);

    await act(async () => {
      fireEvent.keyDown(listbox, { key: "Enter" });
    });
    expect(onChange.mock.calls[0][0].id).toBe("fast");

    // 直接点击禁用项不会触发选择。
    await act(async () => {
      trigger.click();
    });
    const reopened = container.querySelector('[role="listbox"]');
    await act(async () => {
      reopened.querySelectorAll('[role="option"]')[2].click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);

    const disabled = render(<ReactModelSelector models={models} disabled />).container;
    expect(disabled.querySelector(".wui-model-selector__trigger")).toBeDisabled();
  });

  it("React ModelSelector stays controlled by the value prop", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactModelSelector models={models} value="fast" onChange={onChange} />
    );
    expect(container.querySelector(".wui-model-selector__value")).toHaveTextContent("快速模型");

    const trigger = container.querySelector(".wui-model-selector__trigger");
    await act(async () => {
      trigger.click();
    });
    const listbox = container.querySelector('[role="listbox"]');
    await act(async () => {
      fireEvent.keyDown(listbox, { key: "ArrowDown" });
    });
    await act(async () => {
      fireEvent.keyDown(listbox, { key: "Enter" });
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].id).toBe("smart");
    // 受控：value 未变，触发按钮仍显示原值。
    expect(container.querySelector(".wui-model-selector__value")).toHaveTextContent("快速模型");
  });

  it("React ModelSelector filters with the search input", async () => {
    const { container } = render(<ReactModelSelector models={models} searchable />);
    const trigger = container.querySelector(".wui-model-selector__trigger");
    await act(async () => {
      trigger.click();
    });
    const search = container.querySelector(".wui-model-selector__search");
    expect(search).not.toBeNull();
    await act(async () => {
      fireEvent.change(search, { target: { value: "离线" } });
    });
    const options = container.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(1);
    expect(options[0].textContent).toContain("本地模型");
  });

  it("Vue ModelSelector emits change with the picked model", async () => {
    const change = vi.fn();
    const update = vi.fn();
    const { host } = await mountVue(() =>
      h(VueModelSelector, { models, onChange: change, "onUpdate:modelValue": update })
    );
    const trigger = host.querySelector(".wui-model-selector__trigger");
    await act(async () => {
      trigger.click();
    });
    await flush();
    expect(host.querySelector('[role="listbox"]')).not.toBeNull();

    const listbox = host.querySelector('[role="listbox"]');
    await act(async () => {
      fireEvent.keyDown(listbox, { key: "ArrowDown" });
    });
    await act(async () => {
      fireEvent.keyDown(listbox, { key: "Enter" });
    });
    await flush();
    expect(change).toHaveBeenCalledTimes(1);
    expect(change.mock.calls[0][0].id).toBe("smart");
    expect(change.mock.calls[0][1]).toBe(1);
    expect(update).toHaveBeenCalledWith("smart");
    expect(host.querySelector(".wui-model-selector__value").textContent).toContain("深度模型");
  });

  it("Vue ModelSelector stays controlled by the modelValue prop", async () => {
    const change = vi.fn();
    const { host } = await mountVue(() =>
      h(VueModelSelector, { models, modelValue: "fast", onChange: change })
    );
    expect(host.querySelector(".wui-model-selector__value").textContent).toContain("快速模型");

    const trigger = host.querySelector(".wui-model-selector__trigger");
    await act(async () => {
      trigger.click();
    });
    await flush();
    const listbox = host.querySelector('[role="listbox"]');
    await act(async () => {
      fireEvent.keyDown(listbox, { key: "ArrowDown" });
    });
    await act(async () => {
      fireEvent.keyDown(listbox, { key: "Enter" });
    });
    await flush();
    expect(change).toHaveBeenCalledTimes(1);
    expect(change.mock.calls[0][0].id).toBe("smart");
    // 受控：modelValue 未变，触发按钮仍显示原值。
    expect(host.querySelector(".wui-model-selector__value").textContent).toContain("快速模型");
  });

  it("Vue ModelSelector closes on an outside click", async () => {
    const { host } = await mountVue(() => h(VueModelSelector, { models }));
    const trigger = host.querySelector(".wui-model-selector__trigger");
    await act(async () => {
      trigger.click();
    });
    await flush();
    expect(host.querySelector('[role="listbox"]')).not.toBeNull();
    await act(async () => {
      fireEvent.mouseDown(document.body);
    });
    await flush();
    expect(host.querySelector('[role="listbox"]')).toBeNull();
  });
});

describe("AgentTimeline (React + Vue)", () => {
  const steps = [
    { id: "plan", title: "制定计划", status: "done", duration: 420 },
    { id: "search", title: "检索资料", status: "running" },
    { id: "write", title: "写报告", status: "pending", detail: "尚未开始" },
  ];

  it("React AgentTimeline renders every step with its status", () => {
    const { container } = render(<ReactAgentTimeline steps={steps} activeId="search" />);
    const items = container.querySelectorAll(".wui-agent-timeline__step");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveClass("wui-agent-timeline__step--done");
    expect(items[1]).toHaveClass("wui-agent-timeline__step--running");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0].querySelector(".wui-agent-timeline__duration")).toHaveTextContent("420ms");
    expect(items[2].querySelector(".wui-agent-timeline__detail")).toHaveTextContent("尚未开始");
  });

  it("React AgentTimeline reports the clicked step", async () => {
    const onStepClick = vi.fn();
    const { container } = render(<ReactAgentTimeline steps={steps} onStepClick={onStepClick} />);
    await act(async () => {
      container.querySelectorAll(".wui-agent-timeline__title")[1].click();
    });
    expect(onStepClick).toHaveBeenCalledTimes(1);
    expect(onStepClick.mock.calls[0][0]).toBe(steps[1]);
    expect(onStepClick.mock.calls[0][1]).toBe(1);
  });

  it("React AgentTimeline collapses details when collapsible", async () => {
    const { container } = render(<ReactAgentTimeline steps={steps} collapsible />);
    const detail = container.querySelector(".wui-agent-timeline__detail");
    expect(detail).not.toBeVisible();
    const toggle = container.querySelector(".wui-agent-timeline__toggle");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await act(async () => {
      toggle.click();
    });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(container.querySelector(".wui-agent-timeline__detail")).toBeVisible();
  });

  it("Vue AgentTimeline emits step-click and toggles details", async () => {
    const stepClick = vi.fn();
    const { host } = await mountVue(() =>
      h(VueAgentTimeline, { steps, collapsible: true, activeId: "plan", onStepClick: stepClick })
    );
    const items = host.querySelectorAll(".wui-agent-timeline__step");
    expect(items[0]).toHaveAttribute("aria-current", "step");
    expect(host.querySelector(".wui-agent-timeline__detail").hidden).toBe(true);

    await act(async () => {
      host.querySelectorAll(".wui-agent-timeline__title")[1].click();
    });
    expect(stepClick).toHaveBeenCalledTimes(1);
    expect(stepClick.mock.calls[0][0].id).toBe("search");
    expect(stepClick.mock.calls[0][1]).toBe(1);

    await act(async () => {
      host.querySelector(".wui-agent-timeline__toggle").click();
    });
    await flush();
    expect(host.querySelector(".wui-agent-timeline__detail").hidden).toBe(false);
  });
});

describe("ApprovalCard (React + Vue)", () => {
  it("React ApprovalCard requires a reason before rejecting", async () => {
    const onReject = vi.fn();
    const onReasonChange = vi.fn();
    const { container } = render(
      <ReactApprovalCard
        title="接管终端"
        description="需要执行远程命令"
        requireReason
        onReject={onReject}
        onReasonChange={onReasonChange}
      />
    );
    const reject = within(container).getByRole("button", { name: "拒绝" });
    const approve = within(container).getByRole("button", { name: "批准" });
    expect(reject).toBeDisabled();
    expect(approve).toBeEnabled();
    expect(container.querySelector(".wui-approval-card__hint")).toBeTruthy();

    const textarea = container.querySelector(".wui-approval-card__textarea");
    await act(async () => {
      fireEvent.change(textarea, { target: { value: "风险过高" } });
    });
    expect(onReasonChange).toHaveBeenCalledWith("风险过高");
    expect(reject).toBeEnabled();

    await act(async () => {
      reject.click();
    });
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(onReject).toHaveBeenCalledWith("风险过高");
  });

  it("React ApprovalCard approves with the note and blocks every action when disabled", async () => {
    const onApprove = vi.fn();
    const { container } = render(<ReactApprovalCard onApprove={onApprove} />);
    const textarea = container.querySelector(".wui-approval-card__textarea");
    await act(async () => {
      fireEvent.change(textarea, { target: { value: "已复核" } });
    });
    await act(async () => {
      within(container).getByRole("button", { name: "批准" }).click();
    });
    expect(onApprove).toHaveBeenCalledWith("已复核");

    const disabled = render(<ReactApprovalCard disabled onApprove={onApprove} />).container;
    expect(disabled.querySelector(".wui-approval-card__textarea")).toBeDisabled();
    expect(within(disabled).getByRole("button", { name: "批准" })).toBeDisabled();
    expect(within(disabled).getByRole("button", { name: "拒绝" })).toBeDisabled();
  });

  it("React ApprovalCard shows the terminal state", () => {
    const { container } = render(<ReactApprovalCard status="approved" title="已完成" />);
    expect(container.querySelector(".wui-approval-card")).toHaveClass("wui-approval-card--approved");
    expect(container.querySelector(".wui-approval-card__status")).toHaveTextContent("已批准");
    expect(container.querySelector(".wui-approval-card__actions")).toBeNull();
  });

  it("Vue ApprovalCard blocks rejecting until a reason is provided", async () => {
    const reject = vi.fn();
    const approve = vi.fn();
    const { host } = await mountVue(() =>
      h(VueApprovalCard, { requireReason: true, onReject: reject, onApprove: approve })
    );
    const rejectButton = host.querySelector(".wui-approval-card__button--reject");
    expect(rejectButton.disabled).toBe(true);

    const textarea = host.querySelector(".wui-approval-card__textarea");
    await act(async () => {
      fireEvent.input(textarea, { target: { value: "权限不足" } });
    });
    await flush();
    expect(rejectButton.disabled).toBe(false);

    await act(async () => {
      rejectButton.click();
    });
    expect(reject).toHaveBeenCalledWith("权限不足");

    await act(async () => {
      host.querySelector(".wui-approval-card__button--approve").click();
    });
    expect(approve).toHaveBeenCalledWith("权限不足");
  });

  it("Vue ApprovalCard shows the terminal state", async () => {
    const { host } = await mountVue(() => h(VueApprovalCard, { status: "rejected" }));
    expect(host.querySelector(".wui-approval-card")).toHaveClass("wui-approval-card--rejected");
    expect(host.querySelector(".wui-approval-card__status").textContent).toContain("已拒绝");
    expect(host.querySelector(".wui-approval-card__actions")).toBeNull();
  });
});
