<template>
  <div v-bind="$attrs" ref="containerRef" :class="['wui-watermark', className]" :style="style">
    <slot />
    <div
      v-if="dataUrl"
      ref="overlayRef"
      class="wui-watermark__overlay"
      :style="{ zIndex, backgroundImage: `url(${dataUrl})` }"
      aria-hidden="true"
    />
  </div>
</template>
<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import "../css/watermark.css";

defineOptions({ inheritAttrs: false });

const DEFAULT_GAP = [120, 100];

function normalizeGap(gap) {
  const x = Array.isArray(gap) && Number.isFinite(gap[0]) ? gap[0] : DEFAULT_GAP[0];
  const y = Array.isArray(gap) && Number.isFinite(gap[1]) ? gap[1] : DEFAULT_GAP[1];
  return [x, y];
}

const props = defineProps({
  content: { type: [String, Array], default: "" },
  image: String,
  width: { type: Number, default: 120 },
  height: { type: Number, default: 60 },
  rotate: { type: Number, default: -22 },
  fontSize: { type: Number, default: 16 },
  fontColor: { type: String, default: "rgba(0,0,0,0.15)" },
  fontFamily: String,
  zIndex: { type: Number, default: 10 },
  gap: { type: Array, default: () => [120, 100] },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

// 与 React 端 onRemove 对齐：覆盖层被外部移除时发出 remove 事件。
const emit = defineEmits(["remove"]);

const containerRef = ref(null);
const overlayRef = ref(null);
const dataUrl = ref("");
let observer = null;
let active = true;

const contentKey = computed(() =>
  Array.isArray(props.content) ? props.content.join("\n") : String(props.content ?? "")
);
const normalizedGap = computed(() => normalizeGap(props.gap));

function generateWatermark() {
  if (!contentKey.value && !props.image) {
    dataUrl.value = "";
    return;
  }
  const canvas = document.createElement("canvas");
  const [gapX, gapY] = normalizedGap.value;
  const totalW = props.width + gapX;
  const totalH = props.height + gapY;
  canvas.width = totalW;
  canvas.height = totalH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    dataUrl.value = "";
    return;
  }
  ctx.translate(totalW / 2, totalH / 2);
  ctx.rotate((props.rotate * Math.PI) / 180);

  if (props.image) {
    const img = new window.Image();
    img.onload = () => {
      if (!active) return;
      ctx.drawImage(img, -props.width / 2, -props.height / 2, props.width, props.height);
      dataUrl.value = canvas.toDataURL();
    };
    img.onerror = () => {
      if (!active) return;
      dataUrl.value = "";
    };
    img.src = props.image;
  } else {
    const themeFont = containerRef.value
      ? getComputedStyle(containerRef.value).getPropertyValue("--winery-font-body").trim()
      : "";
    ctx.font = `${props.fontSize}px ${props.fontFamily || themeFont || "sans-serif"}`;
    ctx.fillStyle = props.fontColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lines = contentKey.value ? contentKey.value.split("\n") : [];
    const lineHeight = props.fontSize * 1.5;
    const startY = -((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, index) => {
      ctx.fillText(line, 0, startY + index * lineHeight);
    });
    dataUrl.value = canvas.toDataURL();
  }
}

function setupObserver() {
  if (!containerRef.value) return;
  observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.removedNodes) {
        if (node === overlayRef.value) {
          emit("remove");
          return;
        }
      }
    }
  });
  observer.observe(containerRef.value, { childList: true, subtree: true });
}

onMounted(() => {
  generateWatermark();
  setupObserver();
});

onBeforeUnmount(() => {
  active = false;
  if (observer) observer.disconnect();
});

watch(
  () => [
    contentKey.value,
    props.image,
    props.width,
    props.height,
    props.rotate,
    props.fontSize,
    props.fontColor,
    props.fontFamily,
    normalizedGap.value[0],
    normalizedGap.value[1],
  ],
  () => generateWatermark()
);
</script>
