import { act } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createApp, h, nextTick, ref } from "vue";

import { Conversation } from "../components/react/conversation.jsx";
import { ChatMessage } from "../components/react/chat-message.jsx";
import { Composer } from "../components/react/composer.jsx";
import { StreamingText } from "../components/react/streaming-text.jsx";
import { CodeBlock } from "../components/react/code-block.jsx";
import { MessageActions } from "../components/react/message-actions.jsx";

import VueConversation from "../components/vue/conversation.vue";
import VueChatMessage from "../components/vue/chat-message.vue";
import VueComposer from "../components/vue/composer.vue";
import VueStreamingText from "../components/vue/streaming-text.vue";
import VueCodeBlock from "../components/vue/code-block.vue";
import VueMessageActions from "../components/vue/message-actions.vue";

const vueUnmounts = [];
const flush = async () => {
  await act(async () => {
    await nextTick();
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
    }
  };
}

// jsdom 没有布局引擎：手动给出滚动容器尺寸，才能断言 scrollTop 行为。
function makeScrollable(element, { scrollHeight = 1000, clientHeight = 200, scrollTop = 0 } = {}) {
  Object.defineProperty(element, "scrollHeight", { value: scrollHeight, configurable: true });
  Object.defineProperty(element, "clientHeight", { value: clientHeight, configurable: true });
  Object.defineProperty(element, "scrollTop", { value: scrollTop, writable: true, configurable: true });
  return element;
}

const clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");

afterEach(() => {
  cleanup();
  vueUnmounts.splice(0).reverse().forEach((unmount) => unmount());
  if (clipboardDescriptor) {
    Object.defineProperty(navigator, "clipboard", clipboardDescriptor);
  } else {
    delete navigator.clipboard;
  }
});

describe("Conversation (React + Vue)", () => {
  it("React Conversation follows new messages and scrolls back to the bottom on demand", async () => {
    const { container, rerender } = render(
      <Conversation messages={["first"]}>
        <p>first</p>
      </Conversation>
    );
    const viewport = makeScrollable(container.querySelector(".wui-conversation__viewport"));
    expect(container.querySelector(".wui-conversation__messages").textContent).toBe("first");

    await act(async () => {
      rerender(
        <Conversation messages={["first", "second"]}>
          <p>first</p>
        </Conversation>
      );
    });
    expect(viewport.scrollTop).toBe(1000);

    // 用户手动上滚：停止跟随并出现「回到底部」。
    viewport.scrollTop = 300;
    await act(async () => {
      fireEvent.scroll(viewport);
    });
    const jump = container.querySelector(".wui-conversation__jump");
    expect(jump).not.toBeNull();
    expect(jump.textContent).toBe("回到底部");

    await act(async () => {
      fireEvent.click(jump);
    });
    expect(viewport.scrollTop).toBe(1000);
    expect(container.querySelector(".wui-conversation__jump")).toBeNull();
  });

  it("React Conversation keeps the user scroll position when new messages arrive", async () => {
    const { container, rerender } = render(
      <Conversation messages={["first"]}>
        <p>first</p>
      </Conversation>
    );
    const viewport = makeScrollable(container.querySelector(".wui-conversation__viewport"), { scrollTop: 300 });
    await act(async () => {
      fireEvent.scroll(viewport);
    });
    expect(container.querySelector(".wui-conversation__jump")).not.toBeNull();

    await act(async () => {
      rerender(
        <Conversation messages={["first", "second"]}>
          <p>first</p>
        </Conversation>
      );
    });
    expect(viewport.scrollTop).toBe(300);
  });

  it("React Conversation renders the empty slot and the loading state", () => {
    const { container } = render(<Conversation empty={<span>还没有消息</span>} loading />);
    expect(container.querySelector(".wui-conversation__empty").textContent).toBe("还没有消息");
    expect(container.querySelector(".wui-conversation__loading")).not.toBeNull();
    expect(container.querySelector(".wui-conversation__viewport").getAttribute("role")).toBe("log");
    expect(container.querySelector(".wui-conversation__viewport").getAttribute("aria-busy")).toBe("true");
  });

  it("Vue Conversation follows new messages and exposes the jump-to-bottom button", async () => {
    const messages = ref(["first"]);
    const { host } = await mountVue(() =>
      h(VueConversation, { messages: messages.value }, { default: () => h("p", "hello") })
    );
    const viewport = makeScrollable(host.querySelector(".wui-conversation__viewport"));
    expect(host.querySelector(".wui-conversation__messages").textContent).toBe("hello");

    messages.value = ["first", "second"];
    await flush();
    expect(viewport.scrollTop).toBe(1000);

    viewport.scrollTop = 300;
    viewport.dispatchEvent(new Event("scroll"));
    await flush();
    const jump = host.querySelector(".wui-conversation__jump");
    expect(jump).not.toBeNull();

    jump.click();
    await flush();
    expect(viewport.scrollTop).toBe(1000);
    expect(host.querySelector(".wui-conversation__jump")).toBeNull();
  });

  it("Vue Conversation renders the empty slot and the loading state", async () => {
    const { host } = await mountVue(() =>
      h(VueConversation, { loading: true }, { empty: () => h("span", "还没有消息") })
    );
    expect(host.querySelector(".wui-conversation__empty").textContent).toBe("还没有消息");
    expect(host.querySelector(".wui-conversation__loading")).not.toBeNull();
  });
});

describe("ChatMessage (React + Vue)", () => {
  it("React ChatMessage renders role, name, timestamp, status and actions", () => {
    const { container } = render(
      <ChatMessage
        role="user"
        avatar="王"
        name="小王"
        timestamp="09:30"
        status="error"
        actions={<button type="button">重试</button>}
      >
        你好
      </ChatMessage>
    );
    const root = container.querySelector(".wui-chat-message");
    expect(root.className).toContain("wui-chat-message--user");
    expect(root.className).toContain("wui-chat-message--bubble");
    expect(root.getAttribute("data-role")).toBe("user");
    expect(container.querySelector(".wui-chat-message__avatar").textContent).toBe("王");
    expect(container.querySelector(".wui-chat-message__name").textContent).toBe("小王");
    expect(container.querySelector(".wui-chat-message__timestamp").textContent).toBe("09:30");
    expect(container.querySelector(".wui-chat-message__status").textContent).toBe("发送失败");
    expect(container.querySelector(".wui-chat-message__status--error")).not.toBeNull();
    expect(container.querySelector(".wui-chat-message__content").textContent).toBe("你好");
    expect(container.querySelector(".wui-chat-message__actions button").textContent).toBe("重试");
  });

  it("React ChatMessage supports the plain variant", () => {
    const { container } = render(
      <ChatMessage role="assistant" variant="plain">
        正文
      </ChatMessage>
    );
    const root = container.querySelector(".wui-chat-message");
    expect(root.className).toContain("wui-chat-message--plain");
    expect(root.className).toContain("wui-chat-message--assistant");
  });

  it("Vue ChatMessage renders role, status and the actions slot", async () => {
    const { host } = await mountVue(() =>
      h(
        VueChatMessage,
        { role: "assistant", name: "助手", timestamp: "09:31", status: "sending" },
        { default: () => h("span", "回答"), actions: () => h("button", { type: "button" }, "复制") }
      )
    );
    const root = host.querySelector(".wui-chat-message");
    expect(root.className).toContain("wui-chat-message--assistant");
    expect(root.getAttribute("data-role")).toBe("assistant");
    expect(host.querySelector(".wui-chat-message__name").textContent).toBe("助手");
    expect(host.querySelector(".wui-chat-message__timestamp").textContent).toBe("09:31");
    expect(host.querySelector(".wui-chat-message__status").textContent).toBe("发送中");
    expect(host.querySelector(".wui-chat-message__content").textContent).toBe("回答");
    expect(host.querySelector(".wui-chat-message__actions button").textContent).toBe("复制");
  });
});

describe("Composer (React + Vue)", () => {
  it("React Composer sends on Enter and inserts a newline on Shift+Enter", () => {
    const onSend = vi.fn();
    const onChange = vi.fn();
    const { container } = render(<Composer onSend={onSend} onChange={onChange} />);
    const textarea = container.querySelector("textarea.wui-composer__input");
    expect(textarea.getAttribute("aria-label")).toBe("消息输入框");

    fireEvent.change(textarea, { target: { value: "你好" } });
    expect(onChange).toHaveBeenCalledWith("你好");

    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();

    fireEvent.keyDown(textarea, { key: "Enter" });
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSend.mock.calls[0][0]).toBe("你好");
    expect(textarea.value).toBe("");
  });

  it("React Composer blocks sending while disabled", () => {
    const onSend = vi.fn();
    const { container } = render(<Composer value="你好" disabled onSend={onSend} />);
    const textarea = container.querySelector("textarea");
    expect(textarea.disabled).toBe(true);
    expect(container.querySelector(".wui-composer__send").disabled).toBe(true);
    fireEvent.keyDown(textarea, { key: "Enter" });
    expect(onSend).not.toHaveBeenCalled();
  });

  it("React Composer swaps the send button for a stop button while loading", () => {
    const onStop = vi.fn();
    const { container } = render(<Composer loading onStop={onStop} />);
    expect(container.querySelector(".wui-composer__send")).toBeNull();
    const stop = container.querySelector(".wui-composer__stop");
    expect(stop).not.toBeNull();
    fireEvent.click(stop);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("React Composer renders the attachments and footer slots with maxLength", () => {
    const { container } = render(
      <Composer
        value="文本"
        maxLength={10}
        attachments={<span>附件</span>}
        footer={<span>提示</span>}
      />
    );
    expect(container.querySelector(".wui-composer__attachments").textContent).toBe("附件");
    expect(container.querySelector(".wui-composer__hint").textContent).toBe("提示");
    expect(container.querySelector("textarea").getAttribute("maxlength")).toBe("10");
  });

  it("Vue Composer sends on Enter and keeps the newline on Shift+Enter", async () => {
    const sent = [];
    const { host } = await mountVue(() => h(VueComposer, { onSend: (value) => sent.push(value) }));
    const textarea = host.querySelector("textarea.wui-composer__input");
    textarea.value = "你好";
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    await flush();

    textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", shiftKey: true, bubbles: true }));
    await flush();
    expect(sent).toEqual([]);

    textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await flush();
    expect(sent).toEqual(["你好"]);
    expect(textarea.value).toBe("");
  });

  it("Vue Composer blocks sending while disabled and stops on demand", async () => {
    const sent = [];
    const stops = [];
    const { host } = await mountVue(() =>
      h(VueComposer, { value: "你好", disabled: true, onSend: (value) => sent.push(value) })
    );
    const textarea = host.querySelector("textarea");
    expect(textarea.disabled).toBe(true);
    textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await flush();
    expect(sent).toEqual([]);

    const { host: busyHost } = await mountVue(() =>
      h(VueComposer, { loading: true, onStop: () => stops.push("stop") })
    );
    const stop = busyHost.querySelector(".wui-composer__stop");
    expect(stop).not.toBeNull();
    stop.click();
    await flush();
    expect(stops).toEqual(["stop"]);
  });

  it("Vue Composer reports value changes through change and update:modelValue", async () => {
    const changes = [];
    const updates = [];
    const { host } = await mountVue(() =>
      h(VueComposer, {
        onChange: (value) => changes.push(value),
        "onUpdate:modelValue": (value) => updates.push(value)
      })
    );
    const textarea = host.querySelector("textarea");
    textarea.value = "新内容";
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    await flush();
    expect(changes).toEqual(["新内容"]);
    expect(updates).toEqual(["新内容"]);
  });
});

describe("StreamingText (React + Vue)", () => {
  const markdown = "# 标题\n\n- 甲\n- 乙\n\n**粗体** 与 `code`\n\n```js\nconst a = 1;\n```";

  it("React StreamingText renders the minimal markdown subset", () => {
    const { container } = render(<StreamingText content={markdown} />);
    expect(container.querySelector("h1.wui-streaming-text__heading").textContent).toBe("标题");
    expect(container.querySelectorAll(".wui-streaming-text__list--unordered li")).toHaveLength(2);
    expect(container.querySelector("strong").textContent).toBe("粗体");
    expect(container.querySelector("code.wui-streaming-text__inline-code").textContent).toBe("code");
    expect(container.querySelector(".wui-code-block")).not.toBeNull();
    expect(container.querySelector(".wui-code-block__language").textContent).toBe("js");
    expect(container.querySelector(".wui-code-block__code").textContent).toBe("const a = 1;");
  });

  it("React StreamingText renders links and ordered lists", () => {
    const { container } = render(<StreamingText content={"1. 第一\n2. 第二\n\n[文档](https://example.com)"} />);
    expect(container.querySelectorAll(".wui-streaming-text__list--ordered li")).toHaveLength(2);
    const link = container.querySelector("a.wui-streaming-text__link");
    expect(link.getAttribute("href")).toBe("https://example.com");
    expect(link.textContent).toBe("文档");
  });

  it("React StreamingText shows a cursor while streaming and reports completion once", async () => {
    const onComplete = vi.fn();
    const { container, rerender } = render(
      <StreamingText content="半句" streaming onComplete={onComplete} />
    );
    expect(container.querySelector(".wui-streaming-text__cursor")).not.toBeNull();
    expect(container.querySelector(".wui-streaming-text").getAttribute("aria-live")).toBe("polite");

    await act(async () => {
      rerender(<StreamingText content="完整句子" streaming={false} onComplete={onComplete} />);
    });
    expect(container.querySelector(".wui-streaming-text__cursor")).toBeNull();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith("完整句子");
  });

  it("Vue StreamingText renders the minimal markdown subset", async () => {
    const { host } = await mountVue(() => h(VueStreamingText, { content: markdown }));
    expect(host.querySelector("h1.wui-streaming-text__heading").textContent).toBe("标题");
    expect(host.querySelectorAll(".wui-streaming-text__list--unordered li")).toHaveLength(2);
    expect(host.querySelector("strong").textContent).toBe("粗体");
    expect(host.querySelector("code.wui-streaming-text__inline-code").textContent).toBe("code");
    expect(host.querySelector(".wui-code-block__code").textContent).toBe("const a = 1;");
  });

  it("Vue StreamingText shows a cursor while streaming and emits complete once", async () => {
    const streaming = ref(true);
    const completed = [];
    const { host } = await mountVue(() =>
      h(VueStreamingText, {
        content: "半句",
        streaming: streaming.value,
        onComplete: (value) => completed.push(value)
      })
    );
    expect(host.querySelector(".wui-streaming-text__cursor")).not.toBeNull();

    streaming.value = false;
    await flush();
    expect(host.querySelector(".wui-streaming-text__cursor")).toBeNull();
    expect(completed).toEqual(["半句"]);
  });
});

describe("CodeBlock (React + Vue)", () => {
  it("React CodeBlock copies the code and reports the result", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const onCopy = vi.fn();
    const { container } = render(
      <CodeBlock code={"const a = 1;"} language="js" showLineNumbers onCopy={onCopy} />
    );
    expect(container.querySelector(".wui-code-block__language").textContent).toBe("js");
    expect(container.querySelector(".wui-code-block__gutter").textContent).toContain("1");
    expect(container.querySelector(".wui-code-block__code").textContent).toBe("const a = 1;");

    await act(async () => {
      fireEvent.click(container.querySelector(".wui-code-block__button"));
    });
    expect(writeText).toHaveBeenCalledWith("const a = 1;");
    expect(onCopy).toHaveBeenCalledWith("const a = 1;", true);
    expect(container.querySelector(".wui-code-block__button").textContent).toBe("已复制");
  });

  it("React CodeBlock can hide the copy action and enables the download action", () => {
    const { container } = render(
      <CodeBlock code="x" copyable={false} downloadable filename="demo.txt" />
    );
    expect(container.querySelectorAll(".wui-code-block__button")).toHaveLength(1);
    expect(container.querySelector(".wui-code-block__button").getAttribute("aria-label")).toBe("下载");
  });

  it("Vue CodeBlock copies the code and reports the result", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const copied = [];
    const { host } = await mountVue(() =>
      h(VueCodeBlock, {
        code: "const a = 1;",
        language: "js",
        showLineNumbers: true,
        onCopy: (code, ok) => copied.push([code, ok])
      })
    );
    expect(host.querySelector(".wui-code-block__gutter").textContent).toContain("1");
    host.querySelector(".wui-code-block__button").click();
    await flush();
    expect(writeText).toHaveBeenCalledWith("const a = 1;");
    expect(copied).toEqual([["const a = 1;", true]]);
  });
});

describe("MessageActions (React + Vue)", () => {
  it("React MessageActions renders presets and reports the action name", () => {
    const onAction = vi.fn();
    const { container } = render(
      <MessageActions actions={["copy", "regenerate"]} onAction={onAction} size="sm" />
    );
    const buttons = container.querySelectorAll(".wui-message-actions__item");
    expect(buttons).toHaveLength(2);
    expect(buttons[0].textContent).toBe("复制");
    expect(buttons[1].textContent).toBe("重新生成");
    expect(container.querySelector(".wui-message-actions").className).toContain(
      "wui-message-actions--sm"
    );

    fireEvent.click(buttons[1]);
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction.mock.calls[0][0]).toBe("regenerate");
  });

  it("React MessageActions disables every action when disabled", () => {
    const onAction = vi.fn();
    const { container } = render(<MessageActions actions={["copy"]} disabled onAction={onAction} />);
    const button = container.querySelector(".wui-message-actions__item");
    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(button);
    expect(onAction).not.toHaveBeenCalled();
  });

  it("Vue MessageActions renders presets and emits the action name", async () => {
    const triggered = [];
    const { host } = await mountVue(() =>
      h(VueMessageActions, {
        actions: ["edit", "branch"],
        onAction: (name) => triggered.push(name)
      })
    );
    const buttons = host.querySelectorAll(".wui-message-actions__item");
    expect(buttons).toHaveLength(2);
    expect(buttons[0].textContent).toBe("编辑");
    buttons[1].click();
    await flush();
    expect(triggered).toEqual(["branch"]);
  });
});
