<template>
  <div
    v-bind="$attrs"
    :class="toastClass"
    :style="style"
    :role="isError ? 'alert' : 'status'"
    :aria-live="isError ? 'assertive' : 'polite'"
  >
    <slot />
  </div>
</template>
<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import "../css/toast.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  type: String,
  duration: { type: Number, default: 3000 },
  position: { type: String, default: "top-center" },
  size: { type: String, default: "default" },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

// 与 React 端 onClose 对齐：自动关闭时发出 close 事件。
const emit = defineEmits(["close"]);

const isError = computed(() => props.type === "error" || props.type === "danger");

const toastClass = computed(() =>
  [
    "wui-toast",
    props.type && `wui-toast--${props.type}`,
    `wui-toast--${props.position}`,
    props.size !== "default" && `wui-toast--${props.size}`,
    props.className,
  ].filter(Boolean).join(" ")
);

let timer = null;

function startTimer() {
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
  if (props.duration) {
    timer = setTimeout(() => {
      timer = null;
      emit("close");
    }, props.duration);
  }
}

onMounted(startTimer);

watch(() => props.duration, startTimer);

onBeforeUnmount(() => {
  if (timer !== null) clearTimeout(timer);
});
</script>
