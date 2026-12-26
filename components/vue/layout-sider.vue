<template>
  <aside v-bind="$attrs" :class="['wui-layout__sider', className]" :style="siderStyle">
    <slot />
  </aside>
</template>
<script setup>
import { computed } from "vue";
defineOptions({ inheritAttrs: false, name: "LayoutSider" });

const props = defineProps({
  width: { type: [String, Number], default: 200 },
  collapsedWidth: { type: [String, Number], default: 80 },
  collapsed: { type: Boolean, default: false },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

// Vue 的 style 绑定不会像 React 那样给数字补 px，数值宽度需自行转成带单位的字符串。
const siderStyle = computed(() => {
  const width = props.collapsed ? props.collapsedWidth : props.width;
  return {
    width: typeof width === "number" ? `${width}px` : width,
    ...props.style,
  };
});
</script>
