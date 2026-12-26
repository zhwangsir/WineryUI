<template>
  <div
    v-if="$slots.default"
    class="wui-spin__container"
    :class="wrapperClassName"
    :aria-busy="spinning && visible ? true : undefined"
  >
    <slot />
    <div v-if="spinning && visible" class="wui-spin__overlay">
      <div v-bind="$attrs" :class="spinClass" :style="style" role="status" aria-live="polite" :aria-label="tip ? undefined : '加载中'">
        <div class="wui-spin__dot" aria-hidden="true" />
        <div v-if="tip || $slots.tip" class="wui-spin__tip">
          <slot name="tip">
            <component :is="tip" v-if="isVNode(tip)" />
            <template v-else>{{ tip }}</template>
          </slot>
        </div>
      </div>
    </div>
  </div>
  <div
    v-else-if="spinning && visible"
    v-bind="$attrs"
    :class="spinClass"
    :style="style"
    role="status"
    aria-live="polite"
    :aria-label="tip ? undefined : '加载中'"
  >
    <div class="wui-spin__dot" aria-hidden="true" />
    <div v-if="tip || $slots.tip" class="wui-spin__tip">
      <slot name="tip">
        <component :is="tip" v-if="isVNode(tip)" />
        <template v-else>{{ tip }}</template>
      </slot>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, isVNode } from "vue";
import "../css/spin.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  spinning: { type: Boolean, default: true },
  delay: { type: Number, default: 0 },
  size: { type: String, default: "default" },
  tip: [String, Object],
  wrapperClassName: { type: String, default: "" },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

const visible = ref(Boolean(props.spinning) && !props.delay);
let timer = null;

const spinClass = computed(() =>
  ["wui-spin", props.size !== "default" && `wui-spin--${props.size}`, props.className]
    .filter(Boolean)
    .join(" ")
);

function updateVisibility() {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  if (!props.spinning) {
    visible.value = false;
    return;
  }
  if (!props.delay) {
    visible.value = true;
    return;
  }
  visible.value = false;
  timer = setTimeout(() => {
    visible.value = true;
  }, props.delay);
}

onMounted(updateVisibility);
onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
});

watch(() => [props.spinning, props.delay], updateVisibility);
</script>
