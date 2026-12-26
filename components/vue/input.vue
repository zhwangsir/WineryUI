<template>
  <div
    :class="['wui-input', focused && !disabled ? 'wui-input--focused' : '', disabled ? 'wui-input--disabled' : '', error ? 'wui-input--error' : '']"
  >
    <label v-if="label" class="wui-input__label" :for="inputId">{{ label }}</label>
    <div class="wui-input__field-wrap">
      <span v-if="prefix" class="wui-input__prefix">{{ prefix }}</span>
      <input
        :id="inputId"
        :type="inputType"
        class="wui-input__field"
        :value="currentValue"
        :placeholder="placeholder"
        :disabled="disabled"
        v-bind="$attrs"
        :aria-invalid="error ? true : undefined"
        :aria-errormessage="error ? messageId : undefined"
        :aria-describedby="describedBy"
        @input="onInput"
        @focus="focused = true"
        @blur="handleBlur"
        @keydown="onKeyDown"
      />
      <button
        v-if="type === 'password'"
        type="button"
        class="wui-input__toggle"
        :disabled="disabled"
        :aria-label="showPassword ? '隐藏密码' : '显示密码'"
        :aria-pressed="showPassword"
        @click="showPassword = !showPassword"
      >
        {{ showPassword ? '👁' : '👁‍🗨' }}
      </button>
      <button
        v-if="clearable && currentValue && !disabled"
        type="button"
        class="wui-input__clear"
        aria-label="清除"
        @click="clear"
      >
        ×
      </button>
      <span v-if="suffix" class="wui-input__suffix">{{ suffix }}</span>
    </div>
    <p v-if="error" :id="messageId" class="wui-input__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" :id="messageId" class="wui-input__hint">{{ hint }}</p>
  </div>
</template>

<script setup>
import { computed, ref, useAttrs, useId } from "vue";
import "../css/input.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  type: { type: String, default: "text" },
  label: { type: String, default: "" },
  hint: { type: String, default: "" },
  error: { type: String, default: "" },
  id: { type: String, default: undefined },
  placeholder: { type: String, default: "" },
  prefix: { type: String, default: "" },
  suffix: { type: String, default: "" },
  clearable: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  modelValue: { type: String, default: undefined },
  defaultValue: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue", "change"]);
const attrs = useAttrs();

const generatedId = useId();
const inputId = computed(() => props.id ?? `wui-input-${generatedId}`);
const focused = ref(false);
const showPassword = ref(false);
const innerValue = ref(props.defaultValue);

const controlled = computed(() => props.modelValue !== undefined);
const currentValue = computed(() => (controlled.value ? props.modelValue : innerValue.value));
const inputType = computed(() => (props.type === "password" && showPassword.value ? "text" : props.type));
const messageId = computed(() =>
  props.error ? `${inputId.value}-error` : props.hint ? `${inputId.value}-hint` : undefined
);
const describedBy = computed(() => {
  const external = attrs["aria-describedby"];
  return [external, messageId.value].filter(Boolean).join(" ") || undefined;
});

function onInput(event) {
  if (!controlled.value) innerValue.value = event.target.value;
  emit("update:modelValue", event.target.value);
  emit("change", event);
}

function handleBlur() {
  focused.value = false;
}

function clear() {
  if (props.disabled) return;
  if (!controlled.value) innerValue.value = "";
  emit("update:modelValue", "");
  emit("change", { target: { value: "" } });
}

function onKeyDown(event) {
  if (event.key === "Escape" && props.clearable && currentValue.value && !props.disabled) {
    event.preventDefault();
    clear();
  }
}
</script>
