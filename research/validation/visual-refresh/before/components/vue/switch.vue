<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import "../css/switch.css";

defineOptions({ inheritAttrs: false });
const props = defineProps({
  label: String, id: String, required: Boolean, disabled: Boolean,
  // Explicit modelValue takes precedence; checked remains compatible with existing native attrs.
  modelValue: { type: Boolean, default: undefined },
  checked: { type: Boolean, default: undefined },
  defaultChecked: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue", "change"]);
const initialChecked = !!props.defaultChecked;
const inner = ref(initialChecked);
const input = ref(null);
const controlled = computed(() => props.modelValue !== undefined || props.checked !== undefined);
const isOn = computed(() => props.modelValue !== undefined ? props.modelValue : props.checked !== undefined ? props.checked : inner.value);
let disposeReset;
onMounted(() => {
  const element = input.value;
  let active = true;
  const handleReset = (event) => {
    if (element.form !== event.target) return;
    // Honor cancellation by any reset listener and run after the browser's default reset action.
    queueMicrotask(() => {
      if (!active || event.defaultPrevented || input.value !== element || element.form !== event.target) return;
      if (!controlled.value) inner.value = initialChecked;
      element.checked = isOn.value;
    });
  };
  // form="id" and live form-owner changes work without assuming an ancestor form.
  element.ownerDocument.addEventListener("reset", handleReset, true);
  disposeReset = () => {
    active = false;
    element.ownerDocument.removeEventListener("reset", handleReset, true);
  };
});
onBeforeUnmount(() => disposeReset?.());
function handleChange(event) {
  if (props.disabled) { event.target.checked = isOn.value; return; }
  const next = event.target.checked;
  if (!controlled.value) inner.value = next;
  emit("update:modelValue", next);
  // Preserve the existing @change native Event API and the proposed checked state during the callback.
  emit("change", event);
  // The DOM toggles before change. A controlled parent must commit the new value explicitly.
  event.target.checked = isOn.value;
}
</script>

<template>
  <label class="wui-switch" :class="{ 'wui-switch--disabled': disabled }">
    <input
      v-bind="$attrs"
      ref="input"
      type="checkbox"
      role="switch"
      class="wui-switch__input"
      :id="id"
      :checked="isOn"
      :required="required"
      :disabled="disabled"
      :aria-checked="isOn"
      :aria-required="required || undefined"
      :aria-disabled="disabled || undefined"
      @change="handleChange"
    />
    <span class="wui-switch__track" aria-hidden="true">
      <span class="wui-switch__knob"></span>
    </span>
    <span v-if="label" class="wui-switch__label">{{ label }}</span>
  </label>
</template>
