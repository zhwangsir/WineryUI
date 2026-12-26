import { act, useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createApp, h, nextTick, ref } from "vue";

import ReactInput, { Input as ReactInputNamed } from "../components/react/input.jsx";
import ReactTextarea, { Textarea as ReactTextareaNamed } from "../components/react/textarea.jsx";
import ReactCheckbox, { Checkbox as ReactCheckboxNamed } from "../components/react/checkbox.jsx";
import * as ReactRadioModule from "../components/react/radio.jsx";
import ReactSelect, { Select as ReactSelectNamed } from "../components/react/select.jsx";
import * as ReactInputNumberModule from "../components/react/input-number.jsx";

import VueInput from "../components/vue/input.vue";
import VueTextarea from "../components/vue/textarea.vue";
import VueCheckbox from "../components/vue/checkbox.vue";
import VueRadio from "../components/vue/radio.vue";
import VueRadioGroup from "../components/vue/radio-group.vue";
import VueSelect from "../components/vue/select.vue";
import VueInputNumber from "../components/vue/input-number.vue";

const { Radio: ReactRadio, RadioGroup: ReactRadioGroup } = ReactRadioModule;
const { InputNumber: ReactInputNumber } = ReactInputNumberModule;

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
  return { host, unmount };
}

async function dispatchVueInput(input, value) {
  await act(async () => {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await nextTick();
  });
}

async function dispatchVueChange(input, checked) {
  await act(async () => {
    if (typeof checked === "boolean") input.checked = checked;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await nextTick();
  });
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

describe("Input (React + Vue)", () => {
  it("React Input renders label/hint associations and forwards rest props to the native input", () => {
    const { container } = render(
      <ReactInputNamed id="email-1" label="邮箱" hint="用于接收通知" placeholder="name@example.com" data-testid="email" />
    );
    const root = container.firstElementChild;
    const input = screen.getByTestId("email");
    expect(ReactInput).toBe(ReactInputNamed);
    expect(root).toHaveClass("wui-input");
    expect(container.querySelector("label")).toHaveAttribute("for", "email-1");
    expect(input.tagName).toBe("INPUT");
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("placeholder", "name@example.com");
    expect(input).toHaveAttribute("aria-describedby", "email-1-hint");
    expect(root).not.toHaveAttribute("data-testid");
    expect(input).toHaveValue("");
  });

  it("React Input keeps controlled value intact and emits plain-object payload on clear", () => {
    const seen = [];
    const onChange = vi.fn((e) => {
      seen.push(e.target.value);
    });
    render(<ReactInput value="fixed" clearable onChange={onChange} aria-label="受控输入" />);
    const input = screen.getByLabelText("受控输入");

    fireEvent.change(input, { target: { value: "changed" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(seen).toEqual(["changed"]);
    expect(onChange.mock.calls[0][0].target).toBe(input);
    expect(input).toHaveValue("fixed");

    fireEvent.click(screen.getByLabelText("清除"));
    expect(onChange).toHaveBeenCalledTimes(2);
    const clearArg = onChange.mock.calls[1][0];
    expect(clearArg).toEqual({
      target: { value: "" },
      currentTarget: { value: "" },
      type: "change",
    });
    expect(clearArg.nativeEvent).toBeUndefined();
    expect(input).toHaveValue("fixed");
  });

  it("React Input updates uncontrolled value via typing and Escape clear, composes external onKeyDown, and blocks toggle when disabled", () => {
    const onChange = vi.fn();
    const onKeyDown = vi.fn();
    const { unmount } = render(<ReactInput defaultValue="abc" clearable onChange={onChange} onKeyDown={onKeyDown} aria-label="非受控" />);
    const input = screen.getByLabelText("非受控");
    fireEvent.change(input, { target: { value: "abcd" } });
    expect(input).toHaveValue("abcd");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue("");
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ type: "change" }));
    unmount();

    const { container } = render(<ReactInput type="password" defaultValue="secret" disabled clearable />);
    const pwd = container.querySelector("input");
    const toggle = screen.getByLabelText("显示密码");
    expect(pwd).toBeDisabled();
    expect(container.firstElementChild).toHaveClass("wui-input--disabled");
    expect(screen.queryByLabelText("清除")).not.toBeInTheDocument();
    expect(toggle).toBeDisabled();
    fireEvent.click(toggle);
    expect(pwd).toHaveAttribute("type", "password");
  });

  it("Vue Input forwards attrs (including class) to the inner input and associates hint", async () => {
    const { host } = await mountVue(() =>
      h(VueInput, {
        id: "v-email",
        label: "邮箱",
        hint: "提示",
        placeholder: "输入邮箱",
        class: "extra-field",
        "data-testid": "v-input",
      })
    );
    const root = host.querySelector(".wui-input");
    const input = host.querySelector("input");
    expect(root).not.toHaveClass("extra-field");
    expect(input).toHaveClass("wui-input__field", "extra-field");
    expect(input).toHaveAttribute("data-testid", "v-input");
    expect(input).toHaveAttribute("aria-describedby", "v-email-hint");
    expect(host.querySelector("label")).toHaveAttribute("for", "v-email");
  });

  it("Vue Input emits update:modelValue (string) and change (native Event) without mutating controlled modelValue", async () => {
    const updates = [];
    const changes = [];
    const seenOnChange = [];
    const tick = ref(0);
    const { host } = await mountVue(() => {
      tick.value;
      return h(VueInput, {
        "aria-label": "受控",
        "data-tick": tick.value,
        modelValue: "keep",
        clearable: true,
        "onUpdate:modelValue": (v) => {
          updates.push(v);
          tick.value++;
        },
        onChange: (e) => {
          seenOnChange.push(e.target.value);
          changes.push(e);
        },
      });
    });
    const input = host.querySelector("input");
    await dispatchVueInput(input, "new");
    expect(updates).toEqual(["new"]);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toBeInstanceOf(Event);
    expect(seenOnChange).toEqual(["new"]);
    expect(input).toHaveValue("keep");

    await clickVue(host.querySelector(".wui-input__clear"));
    expect(updates).toEqual(["new", ""]);
    expect(changes[1]).toEqual({ target: { value: "" } });
    expect(input).toHaveValue("keep");
  });

  it("Vue Input supports uncontrolled defaultValue and disables input, password toggle and clear button", async () => {
    const changes = [];
    const { host } = await mountVue(() =>
      h(VueInput, {
        type: "password",
        defaultValue: "secret",
        disabled: true,
        clearable: true,
        onChange: (e) => changes.push(e),
      })
    );
    const input = host.querySelector("input");
    const toggle = host.querySelector(".wui-input__toggle");
    expect(host.querySelector(".wui-input")).toHaveClass("wui-input--disabled");
    expect(input).toBeDisabled();
    expect(input).toHaveValue("secret");
    expect(host.querySelector(".wui-input__clear")).toBeNull();
    expect(toggle).toBeDisabled();
    await clickVue(toggle);
    expect(input).toHaveAttribute("type", "password");
    expect(changes).toHaveLength(0);
  });
});

describe("Textarea (React + Vue)", () => {
  it("React Textarea renders rows/required/hint and forwards rest props onto the native textarea", () => {
    const { container } = render(
      <ReactTextareaNamed label="简介" rows={3} hint="最多 200 字" required placeholder="写点什么" data-testid="bio" />
    );
    const textarea = screen.getByTestId("bio");
    expect(ReactTextarea).toBe(ReactTextareaNamed);
    expect(container.firstElementChild).toHaveClass("wui-text-field");
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea).toHaveClass("wui-text-field__input", "wui-text-field__textarea");
    expect(textarea).toHaveAttribute("rows", "3");
    expect(textarea).toHaveAttribute("required", "");
    expect(textarea).toHaveAttribute("aria-required", "true");
    expect(textarea.id).toMatch(/^wui-area-/);
    expect(textarea.id).not.toContain("undefined");
    expect(textarea.getAttribute("aria-describedby")).toBe(textarea.id + "-hint");
    expect(textarea).toHaveValue("");
  });

  it("React Textarea distinguishes controlled value from uncontrolled defaultValue", () => {
    const seen = [];
    const onChange = vi.fn((e) => {
      seen.push(e.target.value);
    });
    const { unmount } = render(<ReactTextarea label="受控" value="锁定" onChange={onChange} />);
    const controlled = screen.getByLabelText("受控");
    fireEvent.change(controlled, { target: { value: "新内容" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(seen).toEqual(["新内容"]);
    expect(controlled).toHaveValue("锁定");
    unmount();

    render(<ReactTextarea label="非受控" defaultValue="初始" />);
    const uncontrolled = screen.getByLabelText("非受控");
    fireEvent.change(uncontrolled, { target: { value: "输入后" } });
    expect(uncontrolled).toHaveValue("输入后");
  });

  it("React Textarea renders error state and forwards disabled onto the textarea", () => {
    const { container } = render(<ReactTextarea label="简介" error="至少 10 个字符" disabled />);
    const textarea = container.querySelector("textarea");
    expect(container.firstElementChild).toHaveClass("wui-text-field--error");
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(textarea).toBeDisabled();
    expect(textarea.getAttribute("aria-describedby")).toBe(textarea.id + "-error");
    const errorNode = container.querySelector(".wui-text-field__error");
    expect(errorNode).toHaveTextContent("至少 10 个字符");
    expect(errorNode).toHaveAttribute("role", "alert");
  });

  it("React Textarea 无 id/label 时用 useId 生成 id，并合并外部 aria-describedby、className 与 onFocus/onBlur", () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    const { container } = render(
      <ReactTextarea
        error="必填"
        aria-describedby="external-desc"
        className="extra-area"
        onFocus={onFocus}
        onBlur={onBlur}
      />
    );
    const textarea = container.querySelector("textarea");
    expect(textarea.id).toMatch(/^wui-area-/);
    expect(textarea.id).not.toContain("undefined");
    expect(textarea).toHaveClass("wui-text-field__input", "wui-text-field__textarea", "extra-area");
    expect(textarea.getAttribute("aria-describedby")).toBe("external-desc " + textarea.id + "-error");
    const errorNode = container.querySelector(".wui-text-field__error");
    expect(errorNode).toHaveAttribute("id", textarea.id + "-error");
    expect(errorNode).toHaveAttribute("role", "alert");

    fireEvent.focus(textarea);
    fireEvent.blur(textarea);
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(onFocus.mock.calls[0][0].target).toBe(textarea);
    expect(onBlur.mock.calls[0][0].target).toBe(textarea);
  });

  it("Vue Textarea 支持 v-model、原生 required 与 useId，并透传 attrs", async () => {
    const updates = [];
    const tick = ref(0);
    const { host } = await mountVue(() => {
      tick.value;
      return h(VueTextarea, {
        label: "简介",
        rows: 3,
        hint: "提示",
        required: true,
        modelValue: "受控值",
        "data-tick": tick.value,
        "onUpdate:modelValue": (v) => {
          updates.push(v);
          tick.value++;
        },
        "data-testid": "v-bio",
      });
    });
    const textarea = host.querySelector("textarea");
    expect(textarea).toHaveClass("wui-text-field__input", "wui-text-field__textarea");
    expect(textarea).toHaveAttribute("rows", "3");
    expect(textarea).toHaveAttribute("required", "");
    expect(textarea).toHaveAttribute("aria-required", "true");
    expect(textarea).toHaveAttribute("data-testid", "v-bio");
    expect(textarea).toHaveValue("受控值");
    expect(textarea.id).toMatch(/^wui-area-/);
    expect(textarea.id).not.toContain("undefined");
    expect(textarea.getAttribute("aria-describedby")).toBe(textarea.id + "-hint");
    await dispatchVueInput(textarea, "新值");
    expect(updates).toEqual(["新值"]);
    // 受控且父级未更新 modelValue 时保持原值
    expect(textarea).toHaveValue("受控值");

    const { host: uncontrolledHost } = await mountVue(() =>
      h(VueTextarea, { label: "自由", defaultValue: "初始" })
    );
    const freeTextarea = uncontrolledHost.querySelector("textarea");
    expect(freeTextarea).toHaveValue("初始");
    await dispatchVueInput(freeTextarea, "输入后");
    expect(freeTextarea).toHaveValue("输入后");
  });

  it("Vue Textarea emits native input events and syncs value when parent updates on input", async () => {
    const seen = [];
    const { host } = await mountVue(() => {
      const Wrapper = {
        setup() {
          const text = ref("初始");
          return () =>
            h(VueTextarea, {
              label: "多行",
              value: text.value,
              onInput: (e) => {
                seen.push(e);
                text.value = e.target.value;
              },
            });
        },
      };
      return h(Wrapper);
    });
    const textarea = host.querySelector("textarea");
    await dispatchVueInput(textarea, "你好");
    expect(seen).toHaveLength(1);
    expect(seen[0]).toBeInstanceOf(Event);
    expect(seen[0].target.value).toBe("你好");
    expect(textarea).toHaveValue("你好");
  });

  it("Vue Textarea renders error association and forwards disabled attr without emitting input when disabled", async () => {
    const onInput = vi.fn();
    const { host } = await mountVue(() =>
      h(VueTextarea, { label: "简介", error: "出错了", disabled: true, onInput })
    );
    const textarea = host.querySelector("textarea");
    expect(host.querySelector(".wui-text-field")).toHaveClass("wui-text-field--error");
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(textarea).toBeDisabled();
    expect(textarea.getAttribute("aria-describedby")).toBe(textarea.id + "-error");
    const errorNode = host.querySelector(".wui-text-field__error");
    expect(errorNode).toHaveTextContent("出错了");
    expect(errorNode).toHaveAttribute("role", "alert");
    expect(onInput).not.toHaveBeenCalled();
  });
});

describe("Checkbox (React + Vue)", () => {
  it("React Checkbox renders native checkbox attributes and default/named exports match", () => {
    const { container } = render(<ReactCheckboxNamed id="cb-1" label="订阅" name="newsletter" required />);
    const input = container.querySelector("input");
    expect(ReactCheckbox).toBe(ReactCheckboxNamed);
    expect(container.firstElementChild).toHaveClass("wui-checkbox");
    expect(input).toHaveAttribute("type", "checkbox");
    expect(input).toHaveAttribute("id", "cb-1");
    expect(input).toHaveAttribute("name", "newsletter");
    expect(input).toBeRequired();
    expect(input).not.toBeChecked();
    expect(container.querySelector(".wui-checkbox__label")).toHaveTextContent("订阅");
  });

  it("React Checkbox respects controlled checked and updates uncontrolled defaultChecked", () => {
    const seen = [];
    const onChange = vi.fn((e) => {
      seen.push(e.target.checked);
    });
    const { container, unmount } = render(<ReactCheckbox checked={false} label="受控" onChange={onChange} />);
    const controlled = container.querySelector("input");
    fireEvent.click(controlled);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(seen).toEqual([true]);
    expect(controlled).not.toBeChecked();
    unmount();

    const { container: uncontrolledHost } = render(<ReactCheckbox defaultChecked={false} label="非受控" />);
    const uncontrolled = uncontrolledHost.querySelector("input");
    fireEvent.click(uncontrolled);
    expect(uncontrolled).toBeChecked();
  });

  it("React Checkbox disables native input and does not fire onChange on native click when disabled", async () => {
    const onChange = vi.fn();
    const { container } = render(<ReactCheckbox disabled label="禁用" onChange={onChange} />);
    const input = container.querySelector("input");
    expect(input).toBeDisabled();
    expect(container.firstElementChild).toHaveClass("wui-checkbox--disabled");
    await act(async () => {
      input.click();
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(input).not.toBeChecked();
  });

  it("React Checkbox composes external onChange with internal state and wires size/indeterminate", async () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <ReactCheckbox defaultChecked={false} size="small" onChange={onChange} label="混合" />
    );
    const input = container.querySelector("input");
    const mark = container.querySelector(".wui-checkbox__check");
    expect(container.firstElementChild).toHaveClass("wui-checkbox--small");
    expect(mark).not.toBeNull();
    fireEvent.click(input);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].target.checked).toBe(true);
    expect(input).toBeChecked();
    await waitFor(() => expect(mark.style.opacity).toBe("1"));

    rerender(<ReactCheckbox indeterminate size="large" label="半选" />);
    const mixed = container.querySelector("input");
    expect(container.firstElementChild).toHaveClass("wui-checkbox--large", "wui-checkbox--indeterminate");
    expect(mixed.indeterminate).toBe(true);
    expect(mixed).toHaveAttribute("aria-checked", "mixed");
    expect(container.querySelector(".wui-checkbox__check path")).toHaveAttribute("d", "M2 5 L8 5");
  });

  it("Vue Checkbox renders native attrs and aria-required on the inner input", async () => {
    const { host } = await mountVue(() =>
      h(VueCheckbox, { id: "v-cb", label: "订阅", name: "newsletter", required: true })
    );
    const input = host.querySelector("input");
    expect(input).toHaveAttribute("type", "checkbox");
    expect(input).toHaveAttribute("id", "v-cb");
    expect(input).toHaveAttribute("name", "newsletter");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).not.toBeChecked();
    expect(host.querySelector(".wui-checkbox__label")).toHaveTextContent("订阅");
  });

  it("Vue Checkbox toggles uncontrolled defaultChecked and reports native change Event", async () => {
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueCheckbox, { defaultChecked: true, label: "非受控", onChange })
    );
    const input = host.querySelector("input");
    expect(input).toBeChecked();
    await clickVue(input);
    expect(input).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBeInstanceOf(Event);
    expect(onChange.mock.calls[0][0].target.checked).toBe(false);
  });

  it("Vue Checkbox keeps controlled checked=false and blocks change when disabled", async () => {
    const onChange = vi.fn();
    const tick = ref(0);
    const { host } = await mountVue(() => {
      tick.value;
      return h(VueCheckbox, {
        checked: false,
        "data-tick": tick.value,
        label: "受控",
        onChange: (e) => {
          onChange(e);
          tick.value++;
        },
      });
    });
    const input = host.querySelector("input");
    await dispatchVueChange(input, true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].target.checked).toBe(true);
    // Vue runtime-core patchProps always re-patches "value", but only patches "checked"
    // when the VNode prop changes. A parent that rejects the change keeps checked=false,
    // so el.checked stays true in the DOM until the bound checked prop actually changes.
    expect(input).toBeChecked();
    expect(input).toHaveAttribute("data-tick", "1");

    const disabledChange = vi.fn();
    const { host: disabledHost } = await mountVue(() =>
      h(VueCheckbox, { disabled: true, label: "禁用", onChange: disabledChange })
    );
    const disabledInput = disabledHost.querySelector("input");
    expect(disabledInput).toBeDisabled();
    await clickVue(disabledInput);
    expect(disabledChange).not.toHaveBeenCalled();
    expect(disabledInput).not.toBeChecked();
  });
});

describe("Radio (React + Vue)", () => {
  it("React Radio / RadioGroup expose named-only exports and distribute name via context", () => {
    expect(ReactRadioModule.default).toBeUndefined();
    const { container } = render(
      <ReactRadioGroup name="tier" vertical data-testid="grp">
        <ReactRadio value="daily" label="每日" />
        <ReactRadio value="weekly" label="每周" />
      </ReactRadioGroup>
    );
    const group = screen.getByTestId("grp");
    const radios = container.querySelectorAll("input[type=radio]");
    expect(group).toHaveClass("wui-radio-group", "wui-radio-group--vertical");
    expect(group).toHaveAttribute("role", "radiogroup");
    expect(radios).toHaveLength(2);
    expect(radios[0]).toHaveAttribute("name", "tier");
    expect(radios[0]).toHaveAttribute("value", "daily");
    expect(radios[1]).toHaveAttribute("name", "tier");
  });

  it("React Radio handles uncontrolled group selection and controlled checked immutability", () => {
    const onChange = vi.fn();
    const { container, unmount } = render(
      <ReactRadioGroup name="plan">
        <ReactRadio value="a" label="A" defaultChecked onChange={onChange} />
        <ReactRadio value="b" label="B" onChange={onChange} />
      </ReactRadioGroup>
    );
    const [a, b] = container.querySelectorAll("input");
    expect(a).toBeChecked();
    fireEvent.click(b);
    expect(b).toBeChecked();
    expect(a).not.toBeChecked();
    expect(onChange.mock.calls.at(-1)[0].target.value).toBe("b");
    unmount();

    const controlledChange = vi.fn();
    const { container: cHost } = render(
      <ReactRadioGroup name="controlled">
        <ReactRadio value="x" label="X" checked={false} onChange={controlledChange} />
        <ReactRadio value="y" label="Y" checked onChange={controlledChange} />
      </ReactRadioGroup>
    );
    const [x, y] = cHost.querySelectorAll("input");
    fireEvent.click(x);
    expect(controlledChange).toHaveBeenCalledTimes(1);
    expect(controlledChange.mock.calls[0][0].target.value).toBe("x");
    expect(x).not.toBeChecked();
    expect(y).toBeChecked();
  });

  it("React RadioGroup 的 disabled 下发到子 Radio，并与子项自身 disabled 合并", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ReactRadioGroup name="d" disabled data-testid="grp">
        <ReactRadio value="x" label="禁用" onChange={onChange} />
        <ReactRadio value="y" label="子项也禁用" disabled onChange={onChange} />
      </ReactRadioGroup>
    );
    const group = screen.getByTestId("grp");
    expect(group).toHaveClass("wui-radio-group--disabled");
    expect(group).toHaveAttribute("aria-disabled", "true");
    const inputs = container.querySelectorAll("input");
    expect(inputs).toHaveLength(2);
    inputs.forEach((input) => expect(input).toBeDisabled());
    expect(container.querySelectorAll(".wui-radio--disabled")).toHaveLength(2);
    await act(async () => {
      inputs[0].click();
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(inputs[0]).not.toBeChecked();
  });

  it("Vue Radio / RadioGroup provide 响应式 name 与 disabled 给子 Radio", async () => {
    const name = ref("v-tier");
    const disabled = ref(false);
    const { host } = await mountVue(() => {
      const Wrapper = {
        setup() {
          return () =>
            h(
              VueRadioGroup,
              { name: name.value, vertical: true, disabled: disabled.value, "data-testid": "v-grp" },
              {
                default: () => [
                  h(VueRadio, { value: "daily", label: "每日" }),
                  h(VueRadio, { value: "weekly", label: "每周" }),
                ],
              }
            );
        },
      };
      return h(Wrapper);
    });
    const group = host.querySelector(".wui-radio-group");
    const radios = host.querySelectorAll("input[type=radio]");
    expect(group).toHaveClass("wui-radio-group--vertical");
    expect(group).toHaveAttribute("role", "radiogroup");
    expect(radios).toHaveLength(2);
    expect(radios[0]).toHaveAttribute("name", "v-tier");
    expect(radios[1]).toHaveAttribute("name", "v-tier");

    name.value = "v-tier-2";
    disabled.value = true;
    await flush();
    expect(radios[0]).toHaveAttribute("name", "v-tier-2");
    expect(radios[1]).toHaveAttribute("name", "v-tier-2");
    expect(group).toHaveClass("wui-radio-group--disabled");
    expect(group).toHaveAttribute("aria-disabled", "true");
    radios.forEach((radio) => expect(radio).toBeDisabled());
    expect(host.querySelectorAll(".wui-radio--disabled")).toHaveLength(2);
  });

  it("Vue Radio updates uncontrolled group selection and emits native change Event", async () => {
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(
        VueRadioGroup,
        { name: "v-plan" },
        {
          default: () => [
            h(VueRadio, { value: "a", label: "A", defaultChecked: true, onChange }),
            h(VueRadio, { value: "b", label: "B", onChange }),
          ],
        }
      )
    );
    const [a, b] = host.querySelectorAll("input");
    expect(a).toBeChecked();
    await clickVue(b);
    expect(b).toBeChecked();
    expect(a).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBeInstanceOf(Event);
    expect(onChange.mock.calls[0][0].target.value).toBe("b");
  });

  it("Vue Radio does not fire change when disabled", async () => {
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h(VueRadio, { name: "vd", value: "x", label: "禁用", disabled: true, onChange })
    );
    const input = host.querySelector("input");
    expect(input).toBeDisabled();
    await clickVue(input);
    expect(onChange).not.toHaveBeenCalled();
    expect(input).not.toBeChecked();
  });
});

describe("Select (React + Vue)", () => {
  const options = [
    { value: "design", label: "设计" },
    { value: "code", label: "工程" },
  ];

  it("React Select renders placeholder by default and exposes matching named/default exports", () => {
    render(<ReactSelectNamed label="栏目" options={options} />);
    const trigger = screen.getByRole("button");
    expect(ReactSelect).toBe(ReactSelectNamed);
    expect(trigger).toHaveClass("wui-select__trigger");
    expect(trigger).toHaveAttribute("aria-haspopup", "listbox");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveTextContent("请选择");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("React Select picks uncontrolled values with raw value payload and keeps controlled value intact", async () => {
    const onChange = vi.fn();
    const { unmount } = render(<ReactSelect options={options} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("option", { name: "工程" }));
    expect(onChange).toHaveBeenCalledWith("code");
    expect(screen.getByRole("button")).toHaveTextContent("工程");
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    unmount();

    const controlledChange = vi.fn();
    render(<ReactSelect value="design" options={options} onChange={controlledChange} />);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Enter" });
    expect(controlledChange).toHaveBeenCalledWith("code");
    expect(screen.getByRole("button")).toHaveTextContent("设计");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  });

  it("React Select respects disabled, option.disabled, and skips disabled options in keyboard navigation", () => {
    const onChange = vi.fn();
    const { container } = render(<ReactSelect disabled options={options} onChange={onChange} />);
    const root = container.firstElementChild;
    const disabledTrigger = screen.getByRole("button");
    expect(root).toHaveClass("wui-select--disabled");
    expect(root).not.toHaveAttribute("disabled");
    expect(disabledTrigger).toBeDisabled();
    fireEvent.click(disabledTrigger);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    cleanup();

    const mixedOptions = [
      { value: "design", label: "设计" },
      { value: "code", label: "工程", disabled: true },
      { value: "ops", label: "运维" },
    ];
    const onMixedChange = vi.fn();
    render(<ReactSelect options={mixedOptions} onChange={onMixedChange} />);
    fireEvent.click(screen.getByRole("button"));
    const disabledOption = screen.getByRole("option", { name: "工程" });
    expect(disabledOption).toHaveAttribute("aria-disabled", "true");
    expect(disabledOption).toHaveClass("wui-select__option--disabled");
    fireEvent.click(disabledOption);
    expect(onMixedChange).not.toHaveBeenCalled();
    const listbox = screen.getByRole("listbox");
    expect(listbox).toHaveFocus();
    fireEvent.keyDown(listbox, { key: "ArrowDown" });
    fireEvent.keyDown(listbox, { key: "Enter" });
    expect(onMixedChange).toHaveBeenCalledWith("ops");
  });

  it("Vue Select renders empty placeholder by default (unlike React's 请选择)", async () => {
    const { host } = await mountVue(() => h(VueSelect, { label: "栏目", options }));
    const trigger = host.querySelector(".wui-select__trigger");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger.querySelector(".wui-select__placeholder")).toHaveTextContent("");
    expect(host.querySelector("[role=listbox]")).toBeNull();
  });

  it("Vue Select emits raw value on change for uncontrolled and keeps controlled value prop unchanged", async () => {
    const changes = [];
    const tick = ref(0);
    const { host } = await mountVue(() => {
      tick.value;
      return h(VueSelect, {
        value: "design",
        options,
        onChange: (v) => {
          changes.push(v);
          tick.value++;
        },
      });
    });
    const trigger = host.querySelector(".wui-select__trigger");
    await clickVue(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const optionEls = host.querySelectorAll("[role=option]");
    await clickVue(optionEls[1]);
    expect(changes).toEqual(["code"]);
    expect(trigger).toHaveTextContent("设计");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(host.querySelector("[role=listbox]")).toBeNull();
  });

  it("Vue Select uses unique ids, respects disabled, and does not steal focus on closed outside clicks", async () => {
    const onChange = vi.fn();
    const { host } = await mountVue(() =>
      h("div", [
        h(VueSelect, { options, disabled: true, onChange }),
        h(VueSelect, { options }),
        h(VueSelect, { options }),
        h("button", { type: "button", class: "outside" }, "外部"),
      ])
    );
    const triggers = host.querySelectorAll(".wui-select__trigger");
    expect(triggers[0]).toBeDisabled();
    expect(host.querySelector(".wui-select")).toHaveClass("wui-select--disabled");
    await clickVue(triggers[0]);
    expect(host.querySelectorAll("[role=listbox]")).toHaveLength(0);
    await clickVue(triggers[1]);
    await clickVue(triggers[2]);
    const menus = host.querySelectorAll("[role=listbox]");
    expect(menus).toHaveLength(2);
    expect(menus[0].id).not.toBe(menus[1].id);
    expect(triggers[1].getAttribute("aria-controls")).toBe(menus[0].id);
    expect(triggers[2].getAttribute("aria-controls")).toBe(menus[1].id);

    const outside = host.querySelector(".outside");
    await act(async () => {
      outside.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
      await nextTick();
    });
    expect(host.querySelectorAll("[role=listbox]")).toHaveLength(0);
    expect([triggers[1], triggers[2]]).toContain(document.activeElement);
    outside.focus();
    await act(async () => {
      outside.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
      await nextTick();
    });
    expect(document.activeElement).toBe(outside);
  });

  it("Vue Select ignores disabled options and skips them with its keyboard", async () => {
    const mixedOptions = [
      { value: "design", label: "设计" },
      { value: "code", label: "工程", disabled: true },
      { value: "ops", label: "运维" },
    ];
    const changes = [];
    const { host } = await mountVue(() => h(VueSelect, { options: mixedOptions, onChange: (v) => changes.push(v) }));
    const trigger = host.querySelector(".wui-select__trigger");
    await clickVue(trigger);
    const optionEls = host.querySelectorAll("[role=option]");
    expect(optionEls[1]).toHaveAttribute("aria-disabled", "true");
    expect(optionEls[1]).toHaveClass("wui-select__option--disabled");
    await clickVue(optionEls[1]);
    expect(changes).toEqual([]);
    const listbox = host.querySelector("[role=listbox]");
    await act(async () => {
      listbox.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
      await nextTick();
    });
    await act(async () => {
      listbox.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      await nextTick();
    });
    expect(changes).toEqual(["ops"]);
  });
});

describe("InputNumber (React + Vue)", () => {
  it("React InputNumber has named-only export and renders spinbutton with ARIA range attributes", () => {
    expect(ReactInputNumberModule.default).toBeUndefined();
    const { container } = render(
      <ReactInputNumber defaultValue={5} min={0} max={10} aria-label="数量" data-testid="num" />
    );
    const input = screen.getByTestId("num");
    expect(container.firstElementChild).toHaveClass("wui-input-number");
    expect(input).toHaveAttribute("role", "spinbutton");
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(input).toHaveAttribute("aria-valuemin", "0");
    expect(input).toHaveAttribute("aria-valuemax", "10");
    expect(input).toHaveAttribute("aria-valuenow", "5");
    expect(input).toHaveValue("5");
  });

  it("React InputNumber steps via buttons/ArrowUp, emits number|null, ignores NaN, and keeps controlled value", () => {
    const onChange = vi.fn();
    const { container, unmount } = render(<ReactInputNumber defaultValue={1} step={2} onChange={onChange} />);
    const input = container.querySelector("input");
    fireEvent.click(screen.getByLabelText("增加"));
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(input).toHaveValue("3");

    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith(5);
    expect(input).toHaveValue("5");

    fireEvent.change(input, { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
    const callsAfterClear = onChange.mock.calls.length;
    fireEvent.change(input, { target: { value: "abc" } });
    expect(onChange).toHaveBeenCalledTimes(callsAfterClear);
    expect(input).toHaveValue("abc");
    unmount();

    const controlledChange = vi.fn();
    const { container: cHost, rerender } = render(<ReactInputNumber value={5} onChange={controlledChange} />);
    fireEvent.click(screen.getByLabelText("增加"));
    expect(controlledChange).toHaveBeenCalledWith(6);
    expect(cHost.querySelector("input")).toHaveValue("5");

    // Controlled typing writes internal text first; if value prop is unchanged, text stays.
    fireEvent.change(cHost.querySelector("input"), { target: { value: "9" } });
    expect(controlledChange).toHaveBeenLastCalledWith(9);
    expect(cHost.querySelector("input")).toHaveValue("9");
    rerender(<ReactInputNumber value={10} onChange={controlledChange} />);
    expect(cHost.querySelector("input")).toHaveValue("10");
  });

  it("React InputNumber disables steppers and keyboard increments when disabled, readOnly or at min/max", () => {
    const onChange = vi.fn();
    const { container, unmount } = render(<ReactInputNumber disabled defaultValue={5} onChange={onChange} />);
    const input = container.querySelector("input");
    expect(container.firstElementChild).toHaveClass("wui-input-number--disabled");
    expect(input).toBeDisabled();
    expect(screen.getByLabelText("减少")).toBeDisabled();
    expect(screen.getByLabelText("增加")).toBeDisabled();
    fireEvent.click(screen.getByLabelText("增加"));
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(onChange).not.toHaveBeenCalled();
    unmount();

    const { container: boundsHost } = render(<ReactInputNumber value={5} min={5} max={5} />);
    expect(screen.getByLabelText("减少")).toBeDisabled();
    expect(screen.getByLabelText("增加")).toBeDisabled();
    expect(boundsHost.querySelector("input")).toHaveValue("5");
  });

  it("Vue InputNumber renders spinbutton with defaultValue and forwards aria attrs to the input", async () => {
    const { host } = await mountVue(() =>
      h(VueInputNumber, { defaultValue: 5, min: 0, max: 10, "aria-label": "数量" })
    );
    const input = host.querySelector("input");
    expect(input).toHaveAttribute("role", "spinbutton");
    expect(input).toHaveAttribute("aria-valuemin", "0");
    expect(input).toHaveAttribute("aria-valuemax", "10");
    expect(input).toHaveAttribute("aria-valuenow", "5");
    expect(input).toHaveAttribute("aria-label", "数量");
    expect(input).toHaveValue("5");
  });

  it("Vue InputNumber separates update:modelValue on input from change on commit, and keeps controlled modelValue", async () => {
    const updates = [];
    const changes = [];
    const tick = ref(0);
    const { host } = await mountVue(() => {
      tick.value;
      return h(VueInputNumber, {
        modelValue: 5,
        "data-tick": tick.value,
        step: 2,
        "onUpdate:modelValue": (v) => {
          updates.push(v);
          tick.value++;
        },
        onChange: (v) => changes.push(v),
      });
    });
    const input = host.querySelector("input");
    await clickVue(host.querySelector(".wui-input-number__btn--increment"));
    expect(updates).toEqual([7]);
    expect(changes).toEqual([7]);
    expect(input).toHaveValue("5");

    // Typing writes the internal text ref immediately; when the parent keeps modelValue=5,
    // the modelValue watcher does not fire, so the input keeps displaying the typed text "9".
    await dispatchVueInput(input, "9");
    expect(updates).toEqual([7, 9]);
    expect(changes).toEqual([7]);
    expect(input).toHaveValue("9");
    await dispatchVueChange(input);
    expect(changes).toEqual([7, 9]);
    expect(input).toHaveValue("9");

    await dispatchVueInput(input, "");
    expect(updates).toEqual([7, 9, null]);
  });

  it("Vue InputNumber does not emit update:modelValue or change when disabled", async () => {
    const updates = vi.fn();
    const changes = vi.fn();
    const { host } = await mountVue(() =>
      h(VueInputNumber, {
        disabled: true,
        defaultValue: 5,
        "onUpdate:modelValue": updates,
        onChange: changes,
      })
    );
    const input = host.querySelector("input");
    expect(host.querySelector(".wui-input-number")).toHaveClass("wui-input-number--disabled");
    expect(input).toBeDisabled();
    await clickVue(host.querySelector(".wui-input-number__btn--increment"));
    await act(async () => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
      await nextTick();
    });
    expect(updates).not.toHaveBeenCalled();
    expect(changes).not.toHaveBeenCalled();
  });
});
