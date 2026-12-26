<script setup>
import "../css/icon.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 20 },
  strokeWidth: { type: Number, default: 1.5 },
});

/* 与 components/react/icon.jsx 同一份 path 数据。 */
const ICON_PATHS = {
  "arrow-right": "M4 12 H20 M13 5 L20 12 L13 19",
  "arrow-left": "M20 12 H4 M11 5 L4 12 L11 19",
  "arrow-up": "M12 20 V4 M5 11 L12 4 L19 11",
  "arrow-down": "M12 4 V20 M5 13 L12 20 L19 13",
  "chevron-down": "M5 9 L12 16 L19 9",
  "chevron-up": "M5 15 L12 8 L19 15",
  "close": "M5 5 L19 19 M19 5 L5 19",
  "check": "M4 12 L10 18 L20 6",
  "plus": "M12 4 V20 M4 12 H20",
  "minus": "M4 12 H20",
  "search": "M18 11 A7 7 0 1 1 4 11 A7 7 0 1 1 18 11 Z M16.5 16.5 L21 21",
  "menu": "M4 7 H20 M4 12 H20 M4 17 H20",
  "info": "M21 12 A9 9 0 1 1 3 12 A9 9 0 1 1 21 12 Z M12 11 V17 M12 7 V8",
  "warning": "M12 3 L22 20 H2 Z M12 9 V14 M12 16.5 V17.5",
  "calendar": "M4 6 H20 V20 H4 Z M4 10 H20 M8 3 V6 M16 3 V6",
  "user": "M16 8 A4 4 0 1 1 8 8 A4 4 0 1 1 16 8 Z M5 21 A7 7 0 0 1 19 21",
};
</script>

<template>
  <svg
    v-if="ICON_PATHS[props.name]"
    class="wui-icon"
    :width="props.size"
    :height="props.size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="props.strokeWidth"
    stroke-linecap="square"
    stroke-linejoin="miter"
    aria-hidden="true"
    focusable="false"
    v-bind="$attrs"
  >
    <path :d="ICON_PATHS[props.name]" />
  </svg>
</template>
