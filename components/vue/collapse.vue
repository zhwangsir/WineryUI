<script setup>
import { computed, ref, useId } from "vue";
import "../css/collapse.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  items: { type: Array, default: () => [] },
  modelValue: { type: [String, Number, Array], default: undefined },
  defaultValue: { type: [String, Number, Array], default: undefined },
  accordion: Boolean,
  bordered: Boolean,
  size: { type: String, default: "default" },
  className: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue", "change"]);

const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const inner = ref(normalize(props.defaultValue));

function normalize(value) {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? [...value] : [value];
}

const activeKeys = computed(() =>
  normalize(props.modelValue !== undefined ? props.modelValue : inner.value)
);

function isOpen(key) {
  return activeKeys.value.some((active) => String(active) === String(key));
}

function toggle(key) {
  const open = isOpen(key);
  const next = props.accordion
    ? open
      ? []
      : [key]
    : open
      ? activeKeys.value.filter((active) => String(active) !== String(key))
      : [...activeKeys.value, key];
  if (props.modelValue === undefined) inner.value = next;
  emit("update:modelValue", next);
  emit("change", next);
}
</script>

<template>
  <div
    :class="[
      'wui-collapse',
      accordion && 'wui-collapse--accordion',
      bordered && 'wui-collapse--bordered',
      size !== 'default' && `wui-collapse--${size}`,
      className,
    ]"
    v-bind="$attrs"
  >
    <div v-for="(item, index) in items" :key="item.key" class="wui-collapse__item">
      <h3 class="wui-collapse__heading">
        <button
          type="button"
          :id="`${baseId}-header-${index}`"
          class="wui-collapse__header"
          :aria-expanded="isOpen(item.key)"
          :aria-controls="isOpen(item.key) ? `${baseId}-panel-${index}` : undefined"
          :disabled="item.disabled"
          @click="toggle(item.key)"
        >
          <span class="wui-collapse__label">
            <slot name="title" :item="item" :index="index">{{ item.title }}</slot>
          </span>
          <span class="wui-collapse__arrow" aria-hidden="true" />
        </button>
      </h3>
      <Transition name="wui-collapse-reveal">
        <div
          v-if="isOpen(item.key)"
          :id="`${baseId}-panel-${index}`"
          class="wui-collapse__content"
          role="region"
          :aria-labelledby="`${baseId}-header-${index}`"
        >
          <div class="wui-collapse__panel">
            <slot :item="item" :index="index">{{ item.content }}</slot>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>
