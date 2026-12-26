<script setup>
import { computed } from "vue";
import "../css/skeleton.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  variant: { type: String, default: "text" },
  width: [String, Number],
  height: [String, Number],
});

const sizeStyle = computed(() => ({
  width: typeof props.width === "number" ? props.width + "px" : props.width,
  height: typeof props.height === "number" ? props.height + "px" : props.height,
}));
</script>

<template>
  <span
    v-bind="$attrs"
    :class="['wui-skeleton', 'wui-skeleton--' + variant]"
    :style="sizeStyle"
    role="status"
    aria-busy="true"
    aria-label="加载中"
  ></span>
</template>
