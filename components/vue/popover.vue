<script setup>
import { computed, onBeforeUnmount, ref, useId, watch } from "vue";
import "../css/popover.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  trigger: { type: String, default: "click" },
  content: { type: String, default: "" },
  placement: { type: String, default: "bottom" },
  open: { type: Boolean, default: undefined },
  defaultOpen: { type: Boolean, default: false },
  className: { type: String, default: "" },
});
const emit = defineEmits(["update:open", "openChange"]);

const rootRef = ref(null);
const contentId = useId();
const innerOpen = ref(props.defaultOpen);
const controlled = computed(() => props.open !== undefined);
const isOpen = computed(() => (controlled.value ? props.open : innerOpen.value));

const setOpen = (next) => {
  if (!controlled.value) innerOpen.value = next;
  emit("update:open", next);
  emit("openChange", next);
};

const handleClickOutside = (event) => {
  if (rootRef.value && !rootRef.value.contains(event.target)) setOpen(false);
};

watch(isOpen, (open) => {
  if (open) document.addEventListener("mousedown", handleClickOutside);
  else document.removeEventListener("mousedown", handleClickOutside);
}, { immediate: true });

onBeforeUnmount(() => document.removeEventListener("mousedown", handleClickOutside));

const toggle = () => setOpen(!isOpen.value);

// 原生控件（button / a / input 等）会自行派发 click，键盘路径不再重复切换。
const NATIVE_ACTIVATION = "button, a[href], input, select, textarea";
const isNativeControl = (target) =>
  Boolean(target && typeof target.closest === "function" && target.closest(NATIVE_ACTIVATION));

const handleKeyDown = (event) => {
  if (event.key === "Escape" && isOpen.value) { event.preventDefault(); setOpen(false); return; }
  if (props.trigger !== "click") return;
  if (event.key !== "Enter" && event.key !== " ") return;
  if (isNativeControl(event.target)) return;
  event.preventDefault();
  toggle();
};
</script>

<template>
  <span
    ref="rootRef"
    v-bind="$attrs"
    :class="['wui-popover', className]"
    @mouseenter="trigger === 'hover' && setOpen(true)"
    @mouseleave="trigger === 'hover' && setOpen(false)"
  >
    <span
      class="wui-popover__trigger"
      role="button"
      tabindex="0"
      aria-haspopup="true"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? contentId : undefined"
      @click="trigger === 'click' && toggle()"
      @keydown="handleKeyDown"
    >
      <slot />
    </span>
    <div
      v-if="isOpen"
      :id="contentId"
      :class="['wui-popover__content', 'wui-popover__content--' + placement]"
      role="tooltip"
    >
      <slot name="content">{{ content }}</slot>
    </div>
  </span>
</template>
