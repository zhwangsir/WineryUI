<template>
  <div v-bind="$attrs" ref="containerRef" :class="rootClass" :style="style" role="radiogroup">
    <div ref="thumbRef" class="wui-segmented__thumb" aria-hidden="true" />
    <button
      v-for="(option, index) in options"
      :key="option.value"
      type="button"
      :ref="(element) => (itemRefs[index] = element)"
      :class="[
        'wui-segmented__item',
        option.value === currentValue && 'wui-segmented__item--active',
        option.disabled && 'wui-segmented__item--disabled',
      ]"
      role="radio"
      :aria-checked="option.value === currentValue"
      :disabled="option.disabled || disabled"
      :tabindex="index === entryIndex ? 0 : -1"
      @click="pick(option)"
      @keydown="(event) => handleKeyDown(event, index)"
    >
      {{ option.icon }} {{ option.label }}
    </button>
  </div>
</template>
<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import "../css/segmented.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  options: { type: Array, default: () => [] },
  modelValue: { type: [String, Number], default: undefined },
  defaultValue: { type: [String, Number], default: undefined },
  size: { type: String, default: "default" },
  block: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

// 与 React 端 onChange 对齐：值变化通过 update:modelValue 与 change 事件回传。
const emit = defineEmits(["update:modelValue", "change"]);

const containerRef = ref(null);
const thumbRef = ref(null);
const itemRefs = ref([]);
const innerValue = ref(props.defaultValue);

const isControlled = computed(() => props.modelValue !== undefined);

const enabledIndexes = computed(() =>
  props.options.reduce((acc, option, index) => {
    if (!option.disabled) acc.push(index);
    return acc;
  }, [])
);

const fallbackValue = computed(() =>
  enabledIndexes.value.length
    ? props.options[enabledIndexes.value[0]].value
    : undefined
);

// 选中值不允许落在禁用项上：modelValue / defaultValue 指向禁用项时回退到第一个可用项，
// 指示器、高亮类、aria-checked 与 roving tabindex 因此始终指向同一个可用项。
const requestedValue = computed(() =>
  (isControlled.value ? props.modelValue : innerValue.value) ?? fallbackValue.value
);

const currentValue = computed(() => {
  if (!enabledIndexes.value.length) return undefined;
  const hit = props.options.some(
    (option) => option.value === requestedValue.value && !option.disabled
  );
  return hit ? requestedValue.value : fallbackValue.value;
});

const activeIndex = computed(() =>
  props.options.findIndex((option) => option.value === currentValue.value && !option.disabled)
);

const entryIndex = computed(() => (activeIndex.value >= 0 ? activeIndex.value : enabledIndexes.value[0] ?? -1));

const optionsSignature = computed(() =>
  props.options.map((option) => `${option.value}\u0000${option.label}`).join("\u0001")
);

const rootClass = computed(() =>
  [
    "wui-segmented",
    props.block && "wui-segmented--block",
    props.size !== "default" && `wui-segmented--${props.size}`,
    props.className,
  ].filter(Boolean).join(" ")
);

function updateThumb() {
  const thumb = thumbRef.value;
  if (!thumb) return;
  const index = props.options.findIndex((option) => option.value === currentValue.value);
  const item = index >= 0 ? itemRefs.value[index] : null;
  if (!item) {
    thumb.style.width = "0px";
    thumb.style.transform = "translateX(0)";
    thumb.style.opacity = "0";
    return;
  }
  thumb.style.opacity = "1";
  thumb.style.width = `${item.offsetWidth}px`;
  thumb.style.transform = `translateX(${item.offsetLeft}px)`;
}

function pick(option) {
  if (!option || option.disabled || props.disabled) return;
  if (!isControlled.value) innerValue.value = option.value;
  emit("update:modelValue", option.value);
  emit("change", option.value);
}

function handleKeyDown(event, index) {
  if (props.disabled || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (!enabledIndexes.value.length) return;
  const position = enabledIndexes.value.indexOf(index);
  let next;
  switch (event.key) {
    case "ArrowRight":
    case "ArrowDown":
      next = enabledIndexes.value[(position + 1 + enabledIndexes.value.length) % enabledIndexes.value.length];
      break;
    case "ArrowLeft":
    case "ArrowUp":
      next = enabledIndexes.value[(position - 1 + enabledIndexes.value.length) % enabledIndexes.value.length];
      break;
    case "Home":
      next = enabledIndexes.value[0];
      break;
    case "End":
      next = enabledIndexes.value[enabledIndexes.value.length - 1];
      break;
    default:
      return;
  }
  event.preventDefault();
  pick(props.options[next]);
  nextTick(() => itemRefs.value[next]?.focus());
}

let observer = null;

function handleResize() {
  updateThumb();
}

onMounted(() => {
  updateThumb();
  window.addEventListener("resize", handleResize);
  if (typeof ResizeObserver !== "undefined" && containerRef.value) {
    observer = new ResizeObserver(handleResize);
    observer.observe(containerRef.value);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
  observer?.disconnect();
});

watch([currentValue, optionsSignature], () => nextTick(updateThumb));
</script>
