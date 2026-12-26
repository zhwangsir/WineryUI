<template>
  <div :class="['wui-image', className]">
    <img
      v-bind="$attrs"
      ref="imgRef"
      :class="['wui-image__img', previewable && 'wui-image__img--previewable']"
      :src="useFallback ? fallback : src"
      :alt="alt"
      :loading="loading"
      :style="imgStyle"
      :role="previewable ? 'button' : undefined"
      :tabindex="previewable ? 0 : undefined"
      :aria-haspopup="previewable ? 'dialog' : undefined"
      @load="handleLoad"
      @error="handleError"
      @click="handleClick"
      @keydown="handleKeydown"
    />
    <div v-if="status === 'loading'" class="wui-image__placeholder" :style="placeholderStyle">
      <slot name="placeholder">{{ placeholder }}</slot>
    </div>
    <div
      v-if="status === 'error'"
      class="wui-image__placeholder wui-image__placeholder--error"
      :style="placeholderStyle"
    >
      <slot name="error">{{ placeholder || '加载失败' }}</slot>
    </div>
  </div>
  <div
    v-if="previewOpen"
    ref="previewRef"
    class="wui-image__preview"
    role="dialog"
    aria-modal="true"
    aria-label="图片预览"
    @click="closePreview"
  >
    <div class="wui-image__preview-content" :style="previewTransform" @click.stop>
      <img :src="src" :alt="alt" />
    </div>
    <div class="wui-image__preview-toolbar" @click.stop>
      <button type="button" class="wui-image__preview-btn" @click="zoomOut" aria-label="缩小">−</button>
      <button type="button" class="wui-image__preview-btn" @click="zoomIn" aria-label="放大">+</button>
      <button type="button" class="wui-image__preview-btn" @click="rotate" aria-label="旋转">↻</button>
      <button type="button" class="wui-image__preview-btn" @click="reset" aria-label="重置">⟲</button>
      <button
        type="button"
        ref="closeBtnRef"
        class="wui-image__preview-btn"
        @click="closePreview"
        aria-label="关闭"
      >
        ×
      </button>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import "../css/image.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: "" },
  width: [String, Number],
  height: [String, Number],
  fit: { type: String, default: "fill" },
  loading: { type: String, default: "lazy" },
  preview: { type: Boolean, default: true },
  placeholder: [String, Object],
  fallback: String,
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

// "click" 必须声明，否则父级 onClick 会留在 $attrs 里，与 emit 形成双回调。
const emit = defineEmits(["load", "error", "click"]);

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const imgRef = ref(null);
const closeBtnRef = ref(null);
const triggerRef = ref(null);
const previewRef = ref(null);
const status = ref("loading");
const useFallback = ref(false);
const previewOpen = ref(false);
const scale = ref(1);
const rotation = ref(0);

// Vue 的 style 绑定不会给数字补 px，数值尺寸需自行转成带单位的字符串。
const imgStyle = computed(() => {
  const size = (value) => (typeof value === "number" ? `${value}px` : value);
  return {
    width: size(props.width),
    height: size(props.height),
    objectFit: props.fit,
    ...props.style,
  };
});

const placeholderStyle = computed(() => {
  const size = (value) => (typeof value === "number" ? `${value}px` : value);
  return {
    width: size(props.width),
    height: size(props.height),
  };
});

const previewTransform = computed(() => ({
  transform: `scale(${scale.value}) rotate(${rotation.value}deg)`,
}));

const previewable = computed(() => props.preview && status.value === "loaded");

function handleLoad(e) {
  status.value = "loaded";
  emit("load", e);
}

function handleError(e) {
  if (props.fallback && !useFallback.value) {
    useFallback.value = true;
  } else {
    status.value = "error";
  }
  emit("error", e);
}

function handleClick(event) {
  emit("click", event);
  if (previewable.value) openPreview();
}

function handleKeydown(event) {
  if (!previewable.value) return;
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openPreview();
  }
}

function openPreview() {
  if (!previewable.value) return;
  triggerRef.value = document.activeElement ?? imgRef.value;
  previewOpen.value = true;
  scale.value = 1;
  rotation.value = 0;
}

function closePreview() {
  previewOpen.value = false;
  const target = triggerRef.value;
  if (target && typeof target.focus === "function" && document.contains(target)) {
    target.focus();
  } else {
    imgRef.value?.focus?.();
  }
}

function zoomIn() {
  scale.value = Math.min(scale.value * 1.2, 5);
}
function zoomOut() {
  scale.value = Math.max(scale.value / 1.2, 0.2);
}
function rotate() {
  rotation.value += 90;
}
function reset() {
  scale.value = 1;
  rotation.value = 0;
}

function onKeyDown(e) {
  if (e.key === "Escape") {
    e.preventDefault();
    closePreview();
    return;
  }
  if (e.key !== "Tab") return;
  const dialog = previewRef.value;
  if (!dialog) return;
  const focusable = Array.from(dialog.querySelectorAll(FOCUSABLE));
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || !dialog.contains(active))) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || !dialog.contains(active))) {
    e.preventDefault();
    first.focus();
  }
}

// 换源后回到加载态；命中缓存时浏览器可能先于监听触发 load，这里补一次完成判定。
watch(
  () => props.src,
  () => {
    status.value = "loading";
    useFallback.value = false;
    const node = imgRef.value;
    if (node && node.complete && node.naturalWidth > 0) status.value = "loaded";
  }
);

onMounted(() => {
  const node = imgRef.value;
  if (node && node.complete && node.naturalWidth > 0) status.value = "loaded";
});

watch(
  previewOpen,
  (open) => {
    if (open) {
      document.addEventListener("keydown", onKeyDown);
      closeBtnRef.value?.focus();
    } else {
      document.removeEventListener("keydown", onKeyDown);
    }
  },
  { flush: "post" }
);

onBeforeUnmount(() => {
  document.removeEventListener("keydown", onKeyDown);
});
</script>
