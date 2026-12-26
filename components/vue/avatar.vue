<script setup>
import { computed, ref, watch } from "vue";
import "../css/avatar.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  src: { type: String, default: "" },
  alt: { type: String, default: "" },
  size: { type: [String, Number], default: "medium" },
  shape: { type: String, default: "circle" },
  className: { type: String, default: "" },
});

const failed = ref(false);
watch(
  () => props.src,
  () => {
    failed.value = false;
  }
);
const showImage = computed(() => Boolean(props.src) && !failed.value);
const custom = computed(() => typeof props.size === "number");
const sizeClass = computed(() => (custom.value ? "" : "wui-avatar--" + props.size));
const customStyle = computed(() => (custom.value
  ? { width: props.size + "px", height: props.size + "px", fontSize: Math.round(props.size / 2.6) + "px" }
  : null));
</script>

<template>
  <span
    v-bind="$attrs"
    :class="['wui-avatar', sizeClass, 'wui-avatar--' + shape, className]"
    :style="customStyle"
  >
    <img
      v-if="showImage"
      :src="src"
      :alt="alt"
      class="wui-avatar__img"
      @error="failed = true"
    />
    <slot v-else />
  </span>
</template>
