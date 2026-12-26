<template>
  <div v-if="failed" v-bind="$attrs" :class="['wui-qr-code', 'wui-qr-code--error', className]" :style="style" role="img" aria-label="二维码生成失败">
    <span class="wui-qr-code__error">内容过长，无法生成二维码</span>
  </div>
  <div v-else v-bind="$attrs" :class="['wui-qr-code', className]" :style="style">
    <svg :width="size" :height="size" :viewBox="`0 0 ${total} ${total}`" role="img" :aria-label="`QR code: ${value}`">
      <rect :width="total" :height="total" :fill="bgColor" />
      <rect
        v-for="cell in cells"
        :key="`${cell.r}-${cell.c}`"
        :x="cell.c + margin"
        :y="cell.r + margin"
        width="1"
        height="1"
        :fill="fgColor"
      />
    </svg>
  </div>
</template>
<script setup>
import { computed } from "vue";
import { generateQRCode } from "../qr-code-generator.js";
import "../css/qr-code.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  value: { type: String, default: "" },
  size: { type: Number, default: 128 },
  level: { type: String, default: "M", validator: (value) => ["L", "M", "Q", "H"].includes(value) },
  margin: { type: Number, default: 4 },
  bgColor: { type: String, default: "#ffffff" },
  fgColor: { type: String, default: "#000000" },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

const LEVEL_MAP = { L: 0, M: 1, Q: 2, H: 3 };

const matrix = computed(() => {
  try {
    return generateQRCode(props.value, { level: LEVEL_MAP[props.level] ?? 1 });
  } catch {
    return null;
  }
});

const failed = computed(() => matrix.value === null);
const total = computed(() => (matrix.value ? matrix.value.length + props.margin * 2 : 0));
const cells = computed(() => {
  const result = [];
  if (!matrix.value) return result;
  matrix.value.forEach((row, r) => row.forEach((cell, c) => {
    if (cell) result.push({ r, c });
  }));
  return result;
});
</script>
