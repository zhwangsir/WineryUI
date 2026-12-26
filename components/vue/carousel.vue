<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import "../css/carousel.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  slides: { type: Array, default: () => [] },
  modelValue: { type: Number, default: undefined },
  defaultValue: { type: Number, default: 0 },
  autoplay: Boolean,
  interval: { type: Number, default: 3000 },
  loop: { type: Boolean, default: true },
  arrows: { type: Boolean, default: true },
  indicators: { type: Boolean, default: true },
  indicatorPosition: { type: String, default: "bottom" },
  size: { type: String, default: "default" },
  label: { type: String, default: "轮播" },
  className: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue", "change"]);

const INDICATOR_POSITIONS = ["bottom", "top", "left", "right"];
const count = computed(() => props.slides.length);
const inner = ref(props.defaultValue);
const paused = ref(false);
let timer = null;

const current = computed(() => {
  if (!count.value) return 0;
  const raw = props.modelValue !== undefined ? props.modelValue : inner.value;
  return Math.min(Math.max(raw, 0), count.value - 1);
});

const position = computed(() =>
  INDICATOR_POSITIONS.includes(props.indicatorPosition) ? props.indicatorPosition : "bottom"
);

const atStart = computed(() => !props.loop && current.value <= 0);
const atEnd = computed(() => !props.loop && current.value >= count.value - 1);

function goTo(index) {
  if (!count.value) return;
  const next = props.loop
    ? (index + count.value) % count.value
    : Math.min(Math.max(index, 0), count.value - 1);
  if (props.modelValue === undefined) inner.value = next;
  emit("update:modelValue", next);
  emit("change", next);
}

function prev() {
  goTo(current.value - 1);
}

function next() {
  goTo(current.value + 1);
}

function stopTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

function startTimer() {
  stopTimer();
  if (!props.autoplay || paused.value || count.value <= 1) return;
  timer = setInterval(() => goTo(current.value + 1), props.interval);
}

watch(
  () => [props.autoplay, props.interval, props.modelValue, inner.value, paused.value, count.value],
  startTimer,
  { immediate: true }
);
onBeforeUnmount(stopTimer);

function handleKeydown(event) {
  if (event.defaultPrevented) return;
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    prev();
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    next();
  } else if (event.key === "Home") {
    event.preventDefault();
    goTo(0);
  } else if (event.key === "End") {
    event.preventDefault();
    goTo(count.value - 1);
  }
}

function slideText(slide) {
  return slide && typeof slide === "object" && "label" in slide ? slide.label : slide;
}
</script>

<template>
  <div
    v-if="count"
    :class="[
      'wui-carousel',
      size !== 'default' && `wui-carousel--${size}`,
      position !== 'bottom' && `wui-carousel--indicators-${position}`,
      className,
    ]"
    role="region"
    aria-roledescription="轮播"
    :aria-label="label"
    tabindex="0"
    @keydown="handleKeydown"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    v-bind="$attrs"
  >
    <div class="wui-carousel__viewport" aria-live="off">
      <Transition name="wui-carousel-fade" mode="out-in">
        <div
          :key="current"
          class="wui-carousel__item"
          role="group"
          aria-roledescription="幻灯片"
          :aria-label="`${current + 1} / ${count}`"
        >
          <slot :index="current" :slide="slides[current]">{{ slideText(slides[current]) }}</slot>
        </div>
      </Transition>
      <template v-if="arrows">
        <button
          type="button"
          class="wui-carousel__arrow wui-carousel__arrow--prev"
          aria-label="上一张"
          :disabled="atStart"
          @click="prev"
        >
          ‹
        </button>
        <button
          type="button"
          class="wui-carousel__arrow wui-carousel__arrow--next"
          aria-label="下一张"
          :disabled="atEnd"
          @click="next"
        >
          ›
        </button>
      </template>
    </div>
    <div v-if="indicators" class="wui-carousel__indicators" role="group" aria-label="幻灯片选择">
      <button
        v-for="(slide, index) in slides"
        :key="index"
        type="button"
        :class="['wui-carousel__indicator', index === current && 'wui-carousel__indicator--active']"
        :aria-label="`第 ${index + 1} 张`"
        :aria-current="index === current ? 'true' : undefined"
        @click="goTo(index)"
      />
    </div>
  </div>
</template>
