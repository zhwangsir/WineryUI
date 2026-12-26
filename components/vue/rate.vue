<script setup>
import { computed, ref, useAttrs } from "vue";
import "../css/rate.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  modelValue: { type: Number, default: undefined },
  defaultValue: { type: Number, default: 0 },
  count: { type: Number, default: 5 },
  allowHalf: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  className: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue", "change"]);

const attrs = useAttrs();
const ariaLabel = computed(() => attrs["aria-label"] ?? "评分");

const controlled = computed(() => props.modelValue !== undefined);
const internal = ref(props.defaultValue);
const hoverValue = ref(null);
const starRefs = ref([]);
const current = computed(() => (controlled.value ? props.modelValue : internal.value));
const display = computed(() => (hoverValue.value === null ? current.value : hoverValue.value));
// 焦点星（roving tabindex）与选中星分离：未评分（value=0）时不应有任何星被标记为选中。
const activeStar = computed(() => Math.min(props.count, Math.max(1, Math.ceil(current.value || 0))));
const checkedStar = computed(() => (current.value > 0 ? activeStar.value : 0));

// 值变化层：每次评分变化都派发 update:modelValue，与 React 端 onChange 的触发时机一致。
// 提交层：值确实发生变化时才派发 change，与 Element Plus 的事件语义一致。
const commit = (next) => {
  const previous = current.value;
  if (!controlled.value) internal.value = next;
  emit("update:modelValue", next);
  if (next !== previous) emit("change", next);
};

// 悬停预览值：能测量宽度时按指针落在左 / 右半区给出半星 / 整星；
// 无法测量时保留当前分值已有的半星状态，避免把半星错误地显示成全亮。
const previewValue = (star, event) => {
  if (!props.allowHalf) return star;
  const rect = event?.currentTarget?.getBoundingClientRect?.();
  if (rect && rect.width) {
    const x = typeof event.clientX === "number" ? event.clientX : 0;
    return x - rect.left < rect.width / 2 ? star - 0.5 : star;
  }
  const base = current.value || 0;
  return base === star - 0.5 ? base : star;
};

const handleClick = (star, event) => {
  if (props.disabled) return;
  let next = star;
  if (props.allowHalf) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect && rect.width) next = event.clientX - rect.left < rect.width / 2 ? star - 0.5 : star;
  }
  commit(next);
};

const handleKeyDown = (event) => {
  if (props.disabled) return;
  const unit = props.allowHalf ? 0.5 : 1;
  const base = current.value || 0;
  let next = null;
  if (event.key === "ArrowRight" || event.key === "ArrowUp") next = base + unit;
  if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = base - unit;
  if (event.key === "Home") next = props.allowHalf ? 0.5 : 1;
  if (event.key === "End") next = props.count;
  if (next === null) return;
  event.preventDefault();
  const clamped = Math.min(props.count, Math.max(0, next));
  commit(clamped);
  const index = Math.min(props.count, Math.max(1, Math.ceil(clamped)));
  const node = starRefs.value[index - 1];
  if (node) node.focus();
};
</script>

<template>
  <div
    v-bind="$attrs"
    :class="['wui-rate', disabled ? 'wui-rate--disabled' : '', className]"
    role="radiogroup"
    :aria-label="ariaLabel"
  >
    <button
      v-for="star in count"
      :key="star"
      ref="starRefs"
      type="button"
      :class="[
        'wui-rate__star',
        star <= display ? 'wui-rate__star--active' : '',
        allowHalf && star - 0.5 <= display && star > display ? 'wui-rate__star--half' : ''
      ]"
      :disabled="disabled"
      :tabindex="star === activeStar ? 0 : -1"
      :aria-label="star + ' 星'"
      :aria-checked="star === checkedStar"
      role="radio"
      @click="handleClick(star, $event)"
      @mouseenter="!disabled && (hoverValue = previewValue(star, $event))"
      @mousemove="!disabled && (hoverValue = previewValue(star, $event))"
      @mouseleave="!disabled && (hoverValue = null)"
      @focus="!disabled && (hoverValue = previewValue(star, null))"
      @blur="!disabled && (hoverValue = null)"
      @keydown="handleKeyDown($event)"
    >
      ★
    </button>
  </div>
</template>
