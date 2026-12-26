<script>
import { h } from "vue";

const JUSTIFY_CLASS = {
  start: "wui-grid--justify-start",
  center: "wui-grid--justify-center",
  end: "wui-grid--justify-end",
  "space-between": "wui-grid--justify-space-between",
};

const ALIGN_CLASS = {
  top: "wui-grid--align-top",
  middle: "wui-grid--align-middle",
  bottom: "wui-grid--align-bottom",
};

const clampSpan = (value) => Math.min(24, Math.max(1, Number(value) || 1));

// 列：与 React 版 GridItem 同名导出，props 语义一致。
export const GridItem = {
  name: "WuiGridItem",
  inheritAttrs: false,
  props: {
    span: { type: Number, default: 24 },
    offset: { type: Number, default: 0 },
    className: { type: String, default: "" },
  },
  setup(props, { slots, attrs }) {
    return () =>
      h(
        "div",
        {
          ...attrs,
          class: ["wui-grid__item", props.className].filter(Boolean).join(" "),
          style: {
            ...(attrs.style || {}),
            "--wui-grid-item-span": clampSpan(props.span),
            "--wui-grid-item-offset": Math.max(0, Number(props.offset) || 0),
          },
        },
        slots.default ? slots.default() : []
      );
  },
};
</script>

<script setup>
import { computed } from "vue";
import "../css/grid.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  gutter: { type: [Number, Array], default: 0 },
  justify: { type: String, default: "start" },
  align: { type: String, default: "top" },
  className: { type: String, default: "" },
});

const rootClass = computed(() =>
  [
    "wui-grid",
    JUSTIFY_CLASS[props.justify] ?? JUSTIFY_CLASS.start,
    ALIGN_CLASS[props.align] ?? ALIGN_CLASS.top,
    props.className,
  ]
    .filter(Boolean)
    .join(" ")
);

const rootStyle = computed(() => {
  const [horizontal, vertical] = Array.isArray(props.gutter) ? props.gutter : [props.gutter, props.gutter];
  return {
    "--wui-grid-gutter-x": `${horizontal}px`,
    "--wui-grid-gutter-y": `${vertical}px`,
  };
});
</script>

<template>
  <div v-bind="$attrs" :class="rootClass" :style="rootStyle">
    <slot />
  </div>
</template>
