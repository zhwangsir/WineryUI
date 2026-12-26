<template>
  <div ref="wrapperRef" :class="['wui-affix', className]" v-bind="$attrs">
    <div v-if="affixed" class="wui-affix__placeholder" :style="placeholderStyle" aria-hidden="true" />
    <div
      ref="contentRef"
      :class="[
        'wui-affix__content',
        affixed ? 'wui-affix--fixed' : '',
        affixed && fixedSide === 'top' ? 'wui-affix--top' : '',
        affixed && fixedSide === 'bottom' ? 'wui-affix--bottom' : ''
      ]"
      :style="affixed ? fixedStyle : undefined"
    >
      <slot />
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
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
const fixedSide = ref(null);
const fixedStyle = ref({});
const placeholderStyle = ref({});
const wrapperRef = ref(null);
const contentRef = ref(null);
let frame = 0;

function resolveTarget() {
  const target = props.target;
  let resolved = null;
  if (typeof target === "function") resolved = target();
  else if (typeof target === "string") resolved = document.querySelector(target);
  else if (target) resolved = target;
  return resolved || window;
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

  let nextSide = null;
  let nextStyle = {};
  if (props.offsetTop !== null && wrapperRect.top - targetRect.top <= props.offsetTop) {
    nextSide = "top";
    nextStyle = { top: targetRect.top + props.offsetTop + "px", left: wrapperRect.left + "px", width: wrapperRect.width + "px" };
  } else if (props.offsetBottom !== null && wrapperRect.bottom >= targetRect.bottom - props.offsetBottom) {
    nextSide = "bottom";
    nextStyle = {
      bottom: window.innerHeight - (targetRect.bottom - props.offsetBottom) + "px",
      left: wrapperRect.left + "px",
      width: wrapperRect.width + "px",
    };
  }
  const nextAffixed = nextSide !== null;

  const wasAffixed = affixed.value;
  if (nextAffixed !== wasAffixed) {
    affixed.value = nextAffixed;
    emit("change", nextAffixed);
  }

  if (nextAffixed) {
    fixedStyle.value = nextStyle;
    fixedSide.value = nextSide;
    const width = content.offsetWidth + "px";
    const height = content.offsetHeight + "px";
    if (placeholderStyle.value.width !== width || placeholderStyle.value.height !== height) {
      placeholderStyle.value = { width, height };
    }
  } else if (wasAffixed) {
    fixedStyle.value = {};
    fixedSide.value = null;
    placeholderStyle.value = {};
  }
}

function scheduleUpdate() {
  if (frame) return;
  frame = requestAnimationFrame(update);
}

let scrollTarget = null;

function bindListeners() {
  const targetElement = resolveTarget();
  scrollTarget = targetElement === window ? window : targetElement;
  scrollTarget.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
}

function unbindListeners() {
  if (scrollTarget) scrollTarget.removeEventListener("scroll", scheduleUpdate);
  scrollTarget = null;
  window.removeEventListener("resize", scheduleUpdate);
}

onMounted(() => {
  bindListeners();
  scheduleUpdate();
});

onBeforeUnmount(() => {
  unbindListeners();
  if (frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
});

watch(() => props.target, () => {
  unbindListeners();
  bindListeners();
  scheduleUpdate();
});
</script>
