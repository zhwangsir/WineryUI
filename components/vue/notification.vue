<script setup>
import { computed, onUnmounted, ref, watch } from "vue";
import "../css/notification.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  type: { type: String, default: "info" },
  title: { type: String, default: "" },
  description: { type: String, default: "" },
  duration: { type: Number, default: 4500 },
  className: { type: String, default: "" },
});
const emit = defineEmits(["close"]);

const visible = ref(true);
const isError = computed(() => props.type === "error" || props.type === "danger");
let timer = null;

// 手动关闭后计时器被清理，close 事件只触发一次。
const close = () => {
  if (!visible.value) return;
  visible.value = false;
  if (timer) { clearTimeout(timer); timer = null; }
  emit("close");
};

// duration 变化时重新计时：只在 onMounted 计时会让旧的时长继续生效（与 React 端语义不一致）。
watch(() => props.duration, (duration) => {
  if (timer) { clearTimeout(timer); timer = null; }
  if (duration > 0 && visible.value) timer = setTimeout(close, duration);
}, { immediate: true });

onUnmounted(() => { if (timer) clearTimeout(timer); });
</script>

<template>
  <div
    v-if="visible"
    v-bind="$attrs"
    :class="['wui-notification', 'wui-notification--' + type, className]"
    :role="isError ? 'alert' : 'status'"
    :aria-live="isError ? 'assertive' : 'polite'"
  >
    <div class="wui-notification__content">
      <div v-if="title" class="wui-notification__title">{{ title }}</div>
      <div v-if="description" class="wui-notification__description">{{ description }}</div>
      <slot />
    </div>
    <button type="button" class="wui-notification__close" @click="close" aria-label="关闭">×</button>
  </div>
</template>
