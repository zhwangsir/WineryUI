<template>
  <form
    :class="['wui-form', 'wui-form--' + layout]"
    novalidate
    @submit.prevent="handleSubmit"
    v-bind="$attrs"
  >
    <slot
      :values="values"
      :errors="errors"
      :touched="touched"
      :submitted="submitted"
      :handle-change="handleChange"
      :handle-blur="handleBlur"
    />
    <div class="wui-form__actions">
      <button type="submit" class="wui-form__submit">提交</button>
    </div>
  </form>
</template>

<script>
// Module scope: context key and the FormItem companion of this module.
import { cloneVNode, defineComponent, h, inject, useId } from "vue";

export const FORM_CONTEXT = Symbol("wui-form");

function mergeDescribedBy(...values) {
  const ids = [];
  for (const value of values) {
    if (!value) continue;
    for (const id of String(value).split(/\s+/)) {
      if (id && !ids.includes(id)) ids.push(id);
    }
  }
  return ids.join(" ") || undefined;
}

/**
 * WineryUI · FormItem — 与 React FormItem 对齐：label / name / required / error，
 * 控件通过作用域插槽接收 value、事件回调与 aria 关联。
 */
export const FormItem = defineComponent({
  name: "WuiFormItem",
  props: {
    label: { type: String, default: "" },
    name: { type: String, default: "" },
    required: { type: Boolean, default: false },
    error: { type: String, default: undefined },
  },
  setup(props, { slots }) {
    const form = inject(FORM_CONTEXT, null);
    const itemId = useId();
    const controlId = `wui-form-item-${itemId}`;
    const errorId = `${controlId}-error`;

    return () => {
      const fieldValue = form?.values?.[props.name] ?? "";
      const fieldError = form?.errors?.[props.name] ?? props.error ?? null;
      const showError = !!fieldError && (props.error !== undefined || !!form?.submitted || !!form?.touched?.[props.name]);
      const describedBy = showError ? errorId : undefined;
      const slotProps = {
        value: fieldValue,
        error: showError ? fieldError : null,
        id: controlId,
        required: props.required,
        "aria-invalid": showError || undefined,
        "aria-describedby": describedBy,
        onChange: (event) => form?.handleChange(props.name, event?.target?.value ?? event),
        onBlur: () => form?.handleBlur(props.name),
      };
      // Slot content receives the same control attributes the React FormItem injects.
      const content = slots.default
        ? slots.default(slotProps).map((vnode) =>
            vnode && typeof vnode === "object" && vnode.type
              ? cloneVNode(vnode, {
                  id: vnode.props?.id ?? controlId,
                  required: vnode.props?.required ?? (props.required || undefined),
                  "aria-required": vnode.props?.["aria-required"] ?? (props.required || undefined),
                  "aria-invalid": showError || vnode.props?.["aria-invalid"],
                  "aria-describedby": mergeDescribedBy(vnode.props?.["aria-describedby"], describedBy),
                })
              : vnode
          )
        : null;
      return h("div", { class: ["wui-form__item", showError ? "wui-form__item--error" : ""] }, [
        props.label
          ? h("label", { class: "wui-form__label", for: controlId }, [
              props.label,
              props.required ? h("span", { class: "wui-form__required", "aria-hidden": "true" }, "*") : null,
            ])
          : null,
        h("div", { class: "wui-form__control" }, content),
        showError ? h("span", { class: "wui-form__error", id: errorId, role: "alert" }, fieldError) : null,
      ]);
    };
  },
});
</script>

<script setup>
import { provide, reactive, ref } from "vue";
import "../css/form.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  layout: { type: String, default: "vertical" },
  // Mirrors React onValidate: true/truthy passes, false fails, { field: message } reports per-field errors.
  validate: { type: Function, default: null },
});

const emit = defineEmits(["submit", "change", "invalid"]);

const values = reactive({});
const errors = reactive({});
const touched = reactive({});
const submitted = ref(false);

function runValidation(currentValues) {
  if (!props.validate) return { valid: true, errors: {} };
  const result = props.validate({ ...currentValues });
  if (result && typeof result === "object") return { valid: false, errors: result };
  if (result) return { valid: true, errors: {} };
  return { valid: false, errors: {} };
}

function applyValidation(currentValues) {
  const outcome = runValidation(currentValues);
  for (const key of Object.keys(errors)) delete errors[key];
  Object.assign(errors, outcome.errors);
  return outcome;
}

function handleChange(name, value) {
  values[name] = value;
  touched[name] = true;
  emit("change", { ...values });
  if (submitted.value) applyValidation(values);
}

function handleBlur(name) {
  touched[name] = true;
  if (submitted.value) applyValidation(values);
}

function handleSubmit() {
  const outcome = applyValidation(values);
  submitted.value = true;
  if (outcome.valid) {
    emit("submit", { ...values });
  } else {
    emit("invalid", { ...errors });
  }
}

provide(FORM_CONTEXT, {
  values,
  errors,
  touched,
  submitted,
  handleChange,
  handleBlur,
});
</script>
