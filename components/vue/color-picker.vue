<template>
  <div ref="rootRef" :class="['wui-color-picker', className]" v-bind="$attrs">
    <button
      ref="triggerRef"
      type="button"
      :class="['wui-color-picker__trigger', disabled ? 'wui-color-picker__trigger--disabled' : '']"
      :disabled="disabled"
      aria-haspopup="dialog"
      :aria-expanded="open"
      aria-label="颜色选择器"
      @click="!disabled && toggle()"
    >
      <span class="wui-color-picker__swatch" :style="{ background: currentText }" />
      <span :class="modelValue ? 'wui-color-picker__value' : 'wui-color-picker__placeholder'">{{ modelValue || '选择颜色' }}</span>
    </button>
    <div v-if="open && !disabled" class="wui-color-picker__panel" role="dialog" aria-label="颜色选择器">
      <div
        class="wui-color-picker__sb"
        role="application"
        tabindex="0"
        aria-label="饱和度与明度，使用方向键调整"
        @mousedown="onSbDown"
        @mousemove="onSbMove"
        @keydown="onSbKeyDown"
      >
        <div
          class="wui-color-picker__sb-thumb"
          :style="{ left: hsv[1] * 100 + '%', top: (1 - hsv[2]) * 100 + '%', background: formatHex(hsvToRgb(hsv[0], 1, 1), 1) }"
        />
      </div>
      <div
        class="wui-color-picker__hue"
        role="slider"
        tabindex="0"
        aria-label="色相"
        aria-valuemin="0"
        aria-valuemax="360"
        :aria-valuenow="Math.round(hsv[0])"
        @mousedown="onHueDown"
        @mousemove="onHueMove"
        @keydown="onHueKeyDown"
      >
        <div class="wui-color-picker__hue-thumb" :style="{ left: (hsv[0] / 360) * 100 + '%' }" />
      </div>
      <div
        class="wui-color-picker__alpha"
        :style="{ '--wui-color-picker-alpha-color': formatHex(rgb, 1) }"
        role="slider"
        tabindex="0"
        aria-label="透明度"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="Math.round(alpha * 100)"
        @mousedown="onAlphaDown"
        @mousemove="onAlphaMove"
        @keydown="onAlphaKeyDown"
      >
        <div class="wui-color-picker__alpha-thumb" :style="{ left: alpha * 100 + '%' }" />
      </div>
      <div class="wui-color-picker__inputs">
        <input
          class="wui-color-picker__input"
          :class="{ 'wui-color-picker__input--invalid': invalid }"
          :value="inputValue || currentText"
          :placeholder="activeFormat === 'rgb' ? 'rgb(0, 0, 0)' : '#000000'"
          aria-label="颜色值"
          :aria-invalid="invalid || undefined"
          :aria-errormessage="invalid ? errorId : undefined"
          @input="onInputChange"
          @blur="onInputBlur"
        />
        <p v-if="invalid" :id="errorId" class="wui-color-picker__input-error">颜色格式无效</p>
      </div>
      <div class="wui-color-picker__presets">
        <button
          v-for="color in presets"
          :key="color"
          type="button"
          :class="['wui-color-picker__preset', modelValue === color ? 'wui-color-picker__preset--selected' : '']"
          :style="{ background: color }"
          :aria-label="'选择 ' + color"
          @click="handlePresetClick(color)"
        />
      </div>
      <div class="wui-color-picker__footer">
        <button type="button" class="wui-color-picker__format-btn" @click="toggleFormat">
          {{ activeFormat === 'rgb' ? '切换为 HEX' : '切换为 RGB' }}
        </button>
        <button v-if="allowClear" type="button" class="wui-color-picker__clear-btn" @click="handleClear">清除</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import "../css/color-picker.css";

defineOptions({ inheritAttrs: false });


const HEX_PATTERN = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB_PATTERN = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*([0-9]*\.?[0-9]+)\s*)?\)$/i;

function hsvToRgb(h, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r;
  let g;
  let b;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = 60 * (((gn - bn) / d) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/** Parse a hex or rgb()/rgba() color. Returns { rgb, alpha } or null when invalid. */
function parseColor(input) {
  if (typeof input !== "string") return null;
  const text = input.trim();
  if (!text) return null;
  const hexMatch = text.match(HEX_PATTERN);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) hex = hex.split("").map((char) => char + char).join("");
    const rgb = [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
    const alpha = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return { rgb, alpha };
  }
  const rgbMatch = text.match(RGB_PATTERN);
  if (rgbMatch) {
    const channels = [rgbMatch[1], rgbMatch[2], rgbMatch[3]].map(Number);
    if (channels.some((channel) => channel > 255)) return null;
    const alpha = rgbMatch[4] === undefined ? 1 : clamp(Number(rgbMatch[4]), 0, 1);
    return { rgb: channels, alpha };
  }
  return null;
}

function formatHex(rgb, alpha) {
  const hex = rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("");
  return alpha < 1 ? "#" + hex + Math.round(alpha * 255).toString(16).padStart(2, "0") : "#" + hex;
}

function formatRgb(rgb, alpha) {
  return alpha < 1
    ? "rgba(" + rgb[0] + ", " + rgb[1] + ", " + rgb[2] + ", " + Number(alpha.toFixed(2)) + ")"
    : "rgb(" + rgb[0] + ", " + rgb[1] + ", " + rgb[2] + ")";
}

const props = defineProps({
  modelValue: { type: String, default: null },
  presets: { type: Array, default: () => ["#ff4d4f", "#ff7a45", "#ffa940", "#ffd666", "#fff566", "#95de64", "#5cdbd3", "#40a9ff", "#597ef7", "#9254de", "#f759ab", "#ffffff", "#000000"] },
  allowClear: { type: Boolean, default: true },
  disabled: { type: Boolean, default: false },
  format: { type: String, default: "hex" },
  className: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue", "change"]);

const open = ref(false);
const hsv = ref([0, 1, 1]);
const alpha = ref(1);
const inputValue = ref("");
const invalid = ref(false);
const activeFormat = ref(props.format);
const rootRef = ref(null);
const triggerRef = ref(null);
const errorId = `wui-color-picker-input-error-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

const rgb = computed(() => hsvToRgb(hsv.value[0], hsv.value[1], hsv.value[2]));
const currentText = computed(() =>
  activeFormat.value === "rgb" ? formatRgb(rgb.value, alpha.value) : formatHex(rgb.value, alpha.value)
);

function emitColor(nextRgb, nextAlpha) {
  const text = activeFormat.value === "rgb" ? formatRgb(nextRgb, nextAlpha) : formatHex(nextRgb, nextAlpha);
  emit("update:modelValue", text);
  emit("change", text);
}

function applyHsv(nextHsv, nextAlpha = alpha.value) {
  hsv.value = nextHsv;
  alpha.value = nextAlpha;
  emitColor(hsvToRgb(nextHsv[0], nextHsv[1], nextHsv[2]), nextAlpha);
}

function ratioFromEvent(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  return {
    x: rect.width ? clamp((event.clientX - rect.left) / rect.width, 0, 1) : 0,
    y: rect.height ? clamp((event.clientY - rect.top) / rect.height, 0, 1) : 0,
  };
}

function onSbDown(event) {
  onSbMove(event);
}
function onSbMove(event) {
  if (event.buttons !== 1) return;
  const { x, y } = ratioFromEvent(event);
  applyHsv([hsv.value[0], x, 1 - y]);
}
function onHueDown(event) {
  onHueMove(event);
}
function onHueMove(event) {
  if (event.buttons !== 1) return;
  const { x } = ratioFromEvent(event);
  applyHsv([x * 360, hsv.value[1], hsv.value[2]]);
}
function onAlphaDown(event) {
  onAlphaMove(event);
}
function onAlphaMove(event) {
  if (event.buttons !== 1) return;
  const { x } = ratioFromEvent(event);
  applyHsv(hsv.value, x);
}

function onHueKeyDown(event) {
  const step = event.shiftKey ? 10 : 1;
  if (event.key === "ArrowRight" || event.key === "ArrowUp") applyHsv([clamp(hsv.value[0] + step, 0, 360), hsv.value[1], hsv.value[2]]);
  else if (event.key === "ArrowLeft" || event.key === "ArrowDown") applyHsv([clamp(hsv.value[0] - step, 0, 360), hsv.value[1], hsv.value[2]]);
  else if (event.key === "Home") applyHsv([0, hsv.value[1], hsv.value[2]]);
  else if (event.key === "End") applyHsv([360, hsv.value[1], hsv.value[2]]);
  else return;
  event.preventDefault();
}

function onAlphaKeyDown(event) {
  const step = event.shiftKey ? 0.1 : 0.01;
  if (event.key === "ArrowRight" || event.key === "ArrowUp") applyHsv(hsv.value, clamp(alpha.value + step, 0, 1));
  else if (event.key === "ArrowLeft" || event.key === "ArrowDown") applyHsv(hsv.value, clamp(alpha.value - step, 0, 1));
  else if (event.key === "Home") applyHsv(hsv.value, 0);
  else if (event.key === "End") applyHsv(hsv.value, 1);
  else return;
  event.preventDefault();
}

function onSbKeyDown(event) {
  const step = event.shiftKey ? 0.1 : 0.01;
  if (event.key === "ArrowRight") applyHsv([hsv.value[0], clamp(hsv.value[1] + step, 0, 1), hsv.value[2]]);
  else if (event.key === "ArrowLeft") applyHsv([hsv.value[0], clamp(hsv.value[1] - step, 0, 1), hsv.value[2]]);
  else if (event.key === "ArrowUp") applyHsv([hsv.value[0], hsv.value[1], clamp(hsv.value[2] + step, 0, 1)]);
  else if (event.key === "ArrowDown") applyHsv([hsv.value[0], hsv.value[1], clamp(hsv.value[2] - step, 0, 1)]);
  else return;
  event.preventDefault();
}

function onInputChange(event) {
  const text = event.target.value;
  inputValue.value = text;
  const parsed = parseColor(text);
  if (!parsed) {
    invalid.value = true;
    return;
  }
  invalid.value = false;
  hsv.value = rgbToHsv(...parsed.rgb);
  alpha.value = parsed.alpha;
  const text2 = activeFormat.value === "rgb" ? formatRgb(parsed.rgb, parsed.alpha) : formatHex(parsed.rgb, parsed.alpha);
  emit("update:modelValue", text2);
  emit("change", text2);
}

function onInputBlur() {
  inputValue.value = "";
  invalid.value = false;
}

function handlePresetClick(color) {
  const parsed = parseColor(color);
  if (!parsed) return;
  hsv.value = rgbToHsv(...parsed.rgb);
  alpha.value = parsed.alpha;
  emit("update:modelValue", color);
  emit("change", color);
}

function handleClear() {
  hsv.value = [0, 1, 1];
  alpha.value = 1;
  inputValue.value = "";
  invalid.value = false;
  emit("update:modelValue", null);
  emit("change", null);
  open.value = false;
}

function toggleFormat() {
  activeFormat.value = activeFormat.value === "rgb" ? "hex" : "rgb";
  const text = activeFormat.value === "rgb" ? formatRgb(rgb.value, alpha.value) : formatHex(rgb.value, alpha.value);
  emit("update:modelValue", text);
  emit("change", text);
}

function toggle() {
  open.value = !open.value;
}

function handlePointerDown(event) {
  if (rootRef.value && !rootRef.value.contains(event.target)) open.value = false;
}
function handleKeyDown(event) {
  if (event.key !== "Escape") return;
  open.value = false;
  triggerRef.value?.focus();
}

onMounted(() => {
  document.addEventListener("mousedown", handlePointerDown);
  document.addEventListener("keydown", handleKeyDown);
});
onBeforeUnmount(() => {
  document.removeEventListener("mousedown", handlePointerDown);
  document.removeEventListener("keydown", handleKeyDown);
});

watch(
  () => props.format,
  (value) => {
    activeFormat.value = value;
  }
);

watch(
  () => props.modelValue,
  (value) => {
    const parsed = parseColor(value);
    if (!parsed) return;
    hsv.value = rgbToHsv(...parsed.rgb);
    alpha.value = parsed.alpha;
  },
  { immediate: true }
);
</script>
