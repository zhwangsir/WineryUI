<script setup>
import { computed, onBeforeUnmount, ref, useAttrs, watch } from "vue";
import "../css/slider.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  modelValue: { type: Number, default: undefined },
  defaultValue: { type: Number, default: 0 },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  disabled: { type: Boolean, default: false },
  className: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue", "change"]);

const attrs = useAttrs();
const ariaLabel = computed(() => attrs["aria-label"] ?? "滑块");
const rootAttrs = computed(() => {
  const { "aria-label": label, ...rest } = attrs;
  return rest;
});

const controlled = computed(() => props.modelValue !== undefined);
const internal = ref(props.defaultValue);
const dragging = ref(false);
const trackRef = ref(null);
const current = computed(() => (controlled.value ? props.modelValue : internal.value));
const bounds = computed(() => ({
  current: current.value,
  min: props.min,
  max: props.max,
  step: props.step,
  disabled: props.disabled,
}));

const clamp = (raw, limit) => {
  const safeStep = limit.step > 0 ? limit.step : 1;
  const snapped = limit.min + Math.round((raw - limit.min) / safeStep) * safeStep;
  return Math.min(Math.max(snapped, limit.min), limit.max);
};

const commit = (next) => {
  if (!controlled.value) internal.value = next;
  emit("update:modelValue", next);
  emit("change", next);
};

const valueFromClientX = (clientX) => {
  const track = trackRef.value;
  const limit = bounds.value;
  if (!track) return limit.current;
  const rect = track.getBoundingClientRect();
  if (!rect.width) return limit.current;
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  return clamp(limit.min + ratio * (limit.max - limit.min), limit);
};

const handleMouseDown = (event) => {
  if (props.disabled) return;
  dragging.value = true;
  commit(valueFromClientX(event.clientX));
};

const handleKeyDown = (event) => {
  const limit = bounds.value;
  if (limit.disabled) return;
  let next = null;
  if (event.key === "ArrowRight" || event.key === "ArrowUp") next = limit.current + limit.step;
  if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = limit.current - limit.step;
  if (event.key === "Home") next = limit.min;
  if (event.key === "End") next = limit.max;
  if (event.key === "PageUp") next = limit.current + limit.step * 10;
  if (event.key === "PageDown") next = limit.current - limit.step * 10;
  if (next === null) return;
  event.preventDefault();
  // 键盘路径必须和鼠标拖拽一样按 step 对齐，否则 value=7、step=5 时 ArrowRight 会得到 12 而不是 10。
  commit(clamp(next, limit));
};

const percentage = computed(() => (
  props.max === props.min ? 0 : ((current.value - props.min) / (props.max - props.min)) * 100
));

// 拖拽期间监听 document，避免指针移出轨道后状态卡住。
const onDocumentMove = (event) => {
  if (props.disabled) return;
  commit(valueFromClientX(event.clientX));
};
const onDocumentUp = () => { dragging.value = false; };

watch(dragging, (value) => {
  if (value) {
    document.addEventListener("mousemove", onDocumentMove);
    document.addEventListener("mouseup", onDocumentUp);
  } else {
    document.removeEventListener("mousemove", onDocumentMove);
    document.removeEventListener("mouseup", onDocumentUp);
  }
});

onBeforeUnmount(() => {
  document.removeEventListener("mousemove", onDocumentMove);
  document.removeEventListener("mouseup", onDocumentUp);
});
</script>

<template>
  <div
    v-bind="rootAttrs"
    :class="['wui-slider', disabled ? 'wui-slider--disabled' : '', className]"
  >
    <div ref="trackRef" class="wui-slider__track" @mousedown="handleMouseDown">
      <div class="wui-slider__fill" :style="{ width: percentage + '%' }" />
      <div
        class="wui-slider__thumb"
        :style="{ left: percentage + '%' }"
        role="slider"
        :aria-label="ariaLabel"
        :aria-valuemin="min"
        :aria-valuemax="max"
        :aria-valuenow="current"
        :aria-disabled="disabled || undefined"
        :tabindex="disabled ? -1 : 0"
        @keydown="handleKeyDown"
      />
    </div>
    <span class="wui-slider__value" aria-hidden="true">{{ current }}</span>
  </div>
</template>
