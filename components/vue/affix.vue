<template>
  <div ref="wrapperRef" :class="['wui-affix', className]" v-bind="$attrs">
    <div v-if="affixed" class="wui-affix__placeholder" :style="placeholderStyle" aria-hidden="true" />
    <div
      ref="contentRef"
      :class="[
        'wui-affix__content',
        affixed ? 'wui-affix--fixed' : '',
        affixed && offsetTop !== null ? 'wui-affix--top' : '',
        affixed && offsetBottom !== null ? 'wui-affix--bottom' : ''
      ]"
      :style="affixed ? fixedStyle : undefined"
    >
      <slot />
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import "../css/affix.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  offsetTop: { type: Number, default: 0 },
  offsetBottom: { type: Number, default: null },
  target: { type: [String, Object, Function], default: null },
  className: { type: String, default: "" },
});

const emit = defineEmits(["change"]);

const affixed = ref(false);
const fixedStyle = ref({});
const placeholderStyle = ref({});
const wrapperRef = ref(null);
const contentRef = ref(null);
let frame = 0;

function resolveTarget() {
  const target = props.target;
  if (typeof target === "function") return target();
  if (typeof target === "string") return document.querySelector(target);
  if (target) return target;
  return window;
}

function update() {
  frame = 0;
  const wrapper = wrapperRef.value;
  const content = contentRef.value;
  if (!wrapper || !content) return;

  const targetElement = resolveTarget();
  const isWindow = targetElement === window;
  const wrapperRect = wrapper.getBoundingClientRect();
  const targetRect = isWindow
    ? { top: 0, bottom: window.innerHeight }
    : targetElement.getBoundingClientRect();

  let nextAffixed = false;
  let nextStyle = {};
  if (props.offsetTop !== null && wrapperRect.top - targetRect.top <= props.offsetTop) {
    nextAffixed = true;
    nextStyle = { top: targetRect.top + props.offsetTop + "px", left: wrapperRect.left + "px", width: wrapperRect.width + "px" };
  } else if (props.offsetBottom !== null && wrapperRect.bottom >= targetRect.bottom - props.offsetBottom) {
    nextAffixed = true;
    nextStyle = {
      bottom: window.innerHeight - (targetRect.bottom - props.offsetBottom) + "px",
      left: wrapperRect.left + "px",
      width: wrapperRect.width + "px",
    };
  }

  const wasAffixed = affixed.value;
  if (nextAffixed !== wasAffixed) {
    affixed.value = nextAffixed;
    emit("change", nextAffixed);
  }

  if (nextAffixed) {
    fixedStyle.value = nextStyle;
    const width = content.offsetWidth + "px";
    const height = content.offsetHeight + "px";
    if (placeholderStyle.value.width !== width || placeholderStyle.value.height !== height) {
      placeholderStyle.value = { width, height };
    }
  } else if (wasAffixed) {
    fixedStyle.value = {};
    placeholderStyle.value = {};
  }
}

function scheduleUpdate() {
  if (frame) return;
  frame = requestAnimationFrame(update);
}

onMounted(() => {
  const targetElement = resolveTarget();
  const scrollTarget = targetElement === window ? window : targetElement;
  scrollTarget.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  scheduleUpdate();
});

onBeforeUnmount(() => {
  const targetElement = resolveTarget();
  const scrollTarget = targetElement === window ? window : targetElement;
  scrollTarget.removeEventListener("scroll", scheduleUpdate);
  window.removeEventListener("resize", scheduleUpdate);
  if (frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
});
</script>
