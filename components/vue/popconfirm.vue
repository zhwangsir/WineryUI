<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import "../css/popconfirm.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  title: { type: String, default: "" },
  description: { type: String, default: "" },
  okText: { type: String, default: "确定" },
  cancelText: { type: String, default: "取消" },
  placement: { type: String, default: "top" },
  disabled: { type: Boolean, default: false },
  className: { type: String, default: "" },
});

const emit = defineEmits(["confirm", "cancel"]);

const PLACEMENT_CLASS = {
  top: "wui-popconfirm--top",
  bottom: "wui-popconfirm--bottom",
  left: "wui-popconfirm--left",
  right: "wui-popconfirm--right",
};

const generatedId = useId();
const titleId = computed(() => `wui-popconfirm-${generatedId}-title`);
const descriptionId = computed(() => `wui-popconfirm-${generatedId}-description`);
const bubbleId = computed(() => `wui-popconfirm-${generatedId}-bubble`);

const open = ref(false);
const rootRef = ref(null);
const triggerRef = ref(null);
const okRef = ref(null);

const rootClass = computed(() =>
  ["wui-popconfirm", PLACEMENT_CLASS[props.placement] ?? PLACEMENT_CLASS.top, props.className]
    .filter(Boolean)
    .join(" ")
);

function close() {
  open.value = false;
}

function toggle() {
  if (props.disabled) return;
  open.value = !open.value;
}

function cancel() {
  close();
  emit("cancel");
  nextTick(() => triggerRef.value?.focus());
}

function confirm() {
  close();
  emit("confirm");
  nextTick(() => triggerRef.value?.focus());
}

function onDocumentPointerDown(event) {
  if (!open.value) return;
  if (rootRef.value && !rootRef.value.contains(event.target)) close();
}

function onDocumentKeyDown(event) {
  if (!open.value || event.key !== "Escape") return;
  close();
  triggerRef.value?.focus();
}

function onTriggerKeyDown(event) {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  toggle();
}

onMounted(() => {
  document.addEventListener("mousedown", onDocumentPointerDown);
  document.addEventListener("keydown", onDocumentKeyDown);
});

onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDocumentPointerDown);
  document.removeEventListener("keydown", onDocumentKeyDown);
});

// 打开时把焦点移入气泡，关闭后焦点回到触发元素。
watch(open, (isOpen) => {
  if (isOpen) nextTick(() => okRef.value?.focus());
});
</script>

<template>
  <span ref="rootRef" v-bind="$attrs" :class="rootClass">
    <span
      ref="triggerRef"
      class="wui-popconfirm__trigger"
      tabindex="0"
      role="button"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-controls="open ? bubbleId : undefined"
      :aria-disabled="disabled || undefined"
      @click="toggle"
      @keydown="onTriggerKeyDown"
    >
      <slot />
    </span>
    <div
      v-if="open"
      :id="bubbleId"
      class="wui-popconfirm__bubble"
      role="dialog"
      aria-modal="false"
      :aria-labelledby="title ? titleId : undefined"
      :aria-describedby="description ? descriptionId : undefined"
    >
      <div v-if="title" :id="titleId" class="wui-popconfirm__title">{{ title }}</div>
      <div v-if="description" :id="descriptionId" class="wui-popconfirm__description">{{ description }}</div>
      <div class="wui-popconfirm__footer">
        <button type="button" class="wui-popconfirm__btn" @click="cancel">{{ cancelText }}</button>
        <button ref="okRef" type="button" class="wui-popconfirm__btn wui-popconfirm__btn--primary" @click="confirm">
          {{ okText }}
        </button>
      </div>
    </div>
  </span>
</template>
