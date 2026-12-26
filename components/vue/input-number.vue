<script setup>
import { computed, ref, watch } from "vue";
import "../css/input-number.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  modelValue: { type: [Number, String], default: undefined },
  defaultValue: { type: [Number, String], default: undefined },
  min: { type: Number, default: -Infinity },
  max: { type: Number, default: Infinity },
  step: { type: Number, default: 1 },
  precision: { type: Number, default: undefined },
  disabled: { type: Boolean, default: false },
  readOnly: { type: Boolean, default: false },
  placeholder: { type: String, default: "" },
  className: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue", "change"]);

const toNumber = (raw) => {
  if (raw === null || raw === undefined || raw === "") return null;
  const parsed = Number(raw);
  return Number.isNaN(parsed) ? null : parsed;
};
const formatValue = (value) => (value === null || value === undefined ? "" : String(value));

// 受控值写入输入框时的显示文本：解析后与新值一致则保留用户原始输入（如 "1." / "01"）。
// 不能用 Number(text) 直接比较：Number("") === 0 会让 modelValue=0 永远无法写回输入框。
const syncText = (rawText, nextValue) => {
  const parsed = toNumber(rawText);
  if (parsed !== null && parsed === toNumber(nextValue)) return rawText;
  return formatValue(nextValue);
};

const controlled = computed(() => props.modelValue !== undefined);
const text = ref(controlled.value ? formatValue(props.modelValue) : String(props.defaultValue ?? ""));
const prevValue = ref(props.modelValue);
// 已提交的值：与 Element Plus 的 data.currentValue 语义一致——只在提交（步进 / 失焦提交）时更新，
// 输入过程中不更新，因此提交时才能判断数值是否真的发生了变化。
const committedValue = ref(controlled.value ? toNumber(props.modelValue) : toNumber(text.value));

// 受控值变化时同步显示文本；用户原始输入（如 "1."）解析后与新值一致时保留原文。
watch(() => props.modelValue, (value) => {
  if (value === prevValue.value) return;
  prevValue.value = value;
  const nextText = syncText(text.value, value);
  if (nextText !== text.value) text.value = nextText;
  // 外部改值（而非用户输入引起）时同步已提交值，避免提交时误判成“数值发生了变化”。
  if (toNumber(text.value) !== toNumber(value)) committedValue.value = toNumber(value);
});

const base = computed(() => (controlled.value ? toNumber(props.modelValue) : toNumber(text.value)));
const current = computed(() => base.value ?? 0);
const valueMin = computed(() => (Number.isFinite(props.min) ? props.min : undefined));
const valueMax = computed(() => (Number.isFinite(props.max) ? props.max : undefined));
const atMin = computed(() => Number.isFinite(props.min) && current.value <= props.min);
const atMax = computed(() => Number.isFinite(props.max) && current.value >= props.max);

// 先按 precision 舍入，再夹取到 [min, max]：顺序颠倒会让舍入结果越界（如 min=0.04、precision=1 → 0）。
const clamp = (raw) => {
  let next = raw;
  if (props.precision !== undefined && props.precision !== null) next = Number(next.toFixed(props.precision));
  if (Number.isFinite(props.min)) next = Math.max(next, props.min);
  if (Number.isFinite(props.max)) next = Math.min(next, props.max);
  return next;
};

// 值变化层：每次数值变化都派发 update:modelValue，与 React 端 onChange 的触发时机一致。
// 提交层：步进点击或输入框提交（失焦 / 回车）时派发 change，与 Element Plus 的事件语义一致。
const commit = (next) => {
  if (!controlled.value) text.value = String(next);
  emit("update:modelValue", next);
  if (next !== committedValue.value) {
    committedValue.value = next;
    emit("change", next);
  }
};

const increment = () => {
  const next = base.value === null ? (Number.isFinite(props.min) ? props.min : props.step) : base.value + props.step;
  commit(clamp(next));
};

const decrement = () => {
  const next = base.value === null ? (Number.isFinite(props.min) ? props.min : 0) : base.value - props.step;
  commit(clamp(next));
};

// 输入过程中只更新值变化层：Element Plus 在每次按键时也不派发 change。
const handleInput = (event) => {
  const raw = event.target.value;
  text.value = raw;
  if (raw === "") { emit("update:modelValue", null); return; }
  const next = toNumber(raw);
  if (next === null) return;
  emit("update:modelValue", next);
};

// 提交层：输入框提交（失焦 / 回车）时派发 change。
const handleCommit = (event) => {
  const next = toNumber(event.target.value);
  if (next === committedValue.value) return;
  committedValue.value = next;
  emit("change", next);
};

const handleKeyDown = (event) => {
  if (props.disabled || props.readOnly) return;
  if (event.key === "ArrowUp") { event.preventDefault(); increment(); }
  if (event.key === "ArrowDown") { event.preventDefault(); decrement(); }
};
</script>

<template>
  <div :class="['wui-input-number', disabled ? 'wui-input-number--disabled' : '', className]">
    <button
      type="button"
      class="wui-input-number__btn wui-input-number__btn--decrement"
      @click="decrement"
      :disabled="disabled || readOnly || atMin"
      aria-label="减少"
      tabindex="-1"
    >
      −
    </button>
    <input
      v-bind="$attrs"
      type="text"
      inputmode="numeric"
      class="wui-input-number__input"
      :value="text"
      @input="handleInput"
      @change="handleCommit"
      @keydown="handleKeyDown"
      :disabled="disabled"
      :readonly="readOnly"
      :placeholder="placeholder"
      :aria-valuemin="valueMin"
      :aria-valuemax="valueMax"
      :aria-valuenow="base === null ? undefined : base"
      role="spinbutton"
    />
    <button
      type="button"
      class="wui-input-number__btn wui-input-number__btn--increment"
      @click="increment"
      :disabled="disabled || readOnly || atMax"
      aria-label="增加"
      tabindex="-1"
    >
      +
    </button>
  </div>
</template>
