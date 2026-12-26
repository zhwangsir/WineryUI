<script setup>
import { computed, provide, useAttrs } from "vue";
import "../css/breadcrumb.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  separator: { type: String, default: "/" },
  className: { type: String, default: "" },
});

const attrs = useAttrs();
const ariaLabel = computed(() => attrs["aria-label"] ?? "面包屑导航");

// "slash" / "arrow" 是命名变体：输出对应修饰类，字形由 CSS 伪元素绘制
// （条目同时输出同一字形文本，变体下由 CSS 隐藏，避免重复渲染）。
const VARIANT_GLYPHS = { slash: "/", arrow: ">" };
const variant = computed(() => (VARIANT_GLYPHS[props.separator] ? props.separator : ""));
const rootSeparator = computed(() =>
  variant.value ? VARIANT_GLYPHS[variant.value] : props.separator
);

// 条目通过 getter 读取根节点的分隔符，保持响应式。
provide("wui-breadcrumb-separator", () => rootSeparator.value);
</script>

<template>
  <nav
    v-bind="$attrs"
    :class="[
      'wui-breadcrumb',
      variant ? 'wui-breadcrumb--separator-' + variant : '',
      className
    ]"
    :aria-label="ariaLabel"
  >
    <ol class="wui-breadcrumb__list"><slot /></ol>
  </nav>
</template>
