<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import "../css/time-picker.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  modelValue: { type: String, default: undefined },
  defaultValue: { type: String, default: null },
  format: { type: String, default: "HH:mm" },
  hourStep: { type: Number, default: 1 },
  minuteStep: { type: Number, default: 1 },
  secondStep: { type: Number, default: 1 },
  disabled: { type: Boolean, default: false },
  disabledTime: { type: Function, default: null },
  placeholder: { type: String, default: "选择时间" },
  allowClear: { type: Boolean, default: true },
  className: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue", "change", "openChange"]);

const TWO = (value) => String(value).padStart(2, "0");

const buildOptions = (limit, step) => {
  const result = [];
  const size = Math.max(1, step);
  for (let value = 0; value < limit; value += size) result.push(value);
  return result;
};

// 解析 'HH:mm' 或 'HH:mm:ss'；非法输入返回 null。
function parseTime(value) {
  if (typeof value !== "string") return null;
  const parts = value.trim().split(":");
  if (parts.length < 2 || parts.length > 3) return null;
  const numbers = parts.map((part) => Number(part));
  if (numbers.some((item) => !Number.isInteger(item) || item < 0)) return null;
  const [hour, minute, second = 0] = numbers;
  if (hour > 23 || minute > 59 || second > 59) return null;
  return { hour, minute, second };
}

function formatTime(time, format = "HH:mm") {
  if (!time) return "";
  const base = `${TWO(time.hour)}:${TWO(time.minute)}`;
  return format === "HH:mm:ss" ? `${base}:${TWO(time.second)}` : base;
}

const generatedId = useId();
const triggerId = computed(() => `wui-time-picker-${generatedId}`);
const panelId = computed(() => `${triggerId.value}-panel`);

const open = ref(false);
const inner = ref(props.defaultValue);
const draft = ref(parseTime(props.defaultValue) ?? { hour: 0, minute: 0, second: 0 });
const rootRef = ref(null);
const triggerRef = ref(null);

const controlled = computed(() => props.modelValue !== undefined);
const selected = computed(() => (controlled.value ? props.modelValue : inner.value));
const selectedTime = computed(() => parseTime(selected.value));

const hours = computed(() => buildOptions(24, props.hourStep));
const minutes = computed(() => buildOptions(60, props.minuteStep));
const seconds = computed(() => buildOptions(60, props.secondStep));
const showSeconds = computed(() => props.format === "HH:mm:ss");

// disabledTime(hour, minute, second) 返回 true 表示该时刻不可选。
function isTimeDisabled(hour, minute, second) {
  return props.disabledTime ? !!props.disabledTime(hour, minute, second) : false;
}

function close() {
  open.value = false;
  emit("openChange", false);
}

function openPanel() {
  if (props.disabled) return;
  draft.value = selectedTime.value ?? { hour: 0, minute: 0, second: 0 };
  open.value = true;
  emit("openChange", true);
}

function commit(time) {
  const value = formatTime(time, props.format);
  if (!controlled.value) inner.value = value;
  emit("update:modelValue", value);
  emit("change", value, formatTime(time, "HH:mm:ss"));
}

function pick(kind, option) {
  const candidate = { ...draft.value, [kind]: option };
  if (isTimeDisabled(candidate.hour, candidate.minute, candidate.second)) return;
  draft.value = candidate;
  commit(candidate);
}

function optionDisabled(kind, option) {
  return isTimeDisabled(
    kind === "hour" ? option : draft.value.hour,
    kind === "minute" ? option : draft.value.minute,
    kind === "second" ? option : draft.value.second
  );
}

// 列内键盘操作：上下键移动，Home/End 跳到首尾。
function onColumnKeyDown(event, kind, options) {
  const current = draft.value[kind];
  const index = options.indexOf(current);
  let next = null;
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    event.preventDefault();
    const delta = event.key === "ArrowUp" ? -1 : 1;
    next = options[(index + delta + options.length) % options.length];
  } else if (event.key === "Home") {
    event.preventDefault();
    next = options[0];
  } else if (event.key === "End") {
    event.preventDefault();
    next = options[options.length - 1];
  } else return;
  const candidate = { ...draft.value, [kind]: next };
  if (isTimeDisabled(candidate.hour, candidate.minute, candidate.second)) return;
  draft.value = candidate;
}

function clear() {
  if (!controlled.value) inner.value = null;
  emit("update:modelValue", null);
  emit("change", null, "");
  close();
}

function onTriggerKeyDown(event) {
  if (event.key === "ArrowDown" && !open.value) {
    event.preventDefault();
    openPanel();
  }
}

function onDocumentPointerDown(event) {
  if (!open.value) return;
  if (rootRef.value && !rootRef.value.contains(event.target)) close();
}

function onDocumentKeyDown(event) {
  if (!open.value || event.key !== "Escape") return;
  close();
  triggerRef.value?.focus();
}

onMounted(() => {
  document.addEventListener("mousedown", onDocumentPointerDown);
  document.addEventListener("keydown", onDocumentKeyDown);
});

onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDocumentPointerDown);
  document.removeEventListener("keydown", onDocumentKeyDown);
});

watch(selectedTime, (next) => {
  if (next) draft.value = { ...next };
});
</script>

<template>
  <div ref="rootRef" v-bind="$attrs" :class="['wui-time-picker', className]">
    <button
      :id="triggerId"
      ref="triggerRef"
      type="button"
      :class="['wui-time-picker__trigger', disabled ? 'wui-time-picker__trigger--disabled' : '']"
      :disabled="disabled"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-controls="open ? panelId : undefined"
      @click="open ? close() : openPanel()"
      @keydown="onTriggerKeyDown"
    >
      <span :class="selectedTime ? 'wui-time-picker__value' : 'wui-time-picker__placeholder'">
        {{ selectedTime ? formatTime(selectedTime, format) : placeholder }}
      </span>
    </button>
    <button
      v-if="allowClear && selectedTime && !disabled"
      type="button"
      class="wui-time-picker__clear"
      aria-label="清除时间"
      @click="clear"
    >
      ×
    </button>
    <div
      v-if="open && !disabled"
      :id="panelId"
      class="wui-time-picker__panel"
      role="dialog"
      aria-label="时间选择器"
      aria-modal="false"
    >
      <div
        class="wui-time-picker__column"
        role="listbox"
        aria-label="小时"
        :aria-activedescendant="'hour-' + draft.hour"
        tabindex="0"
        @keydown="onColumnKeyDown($event, 'hour', hours)"
      >
        <button
          v-for="option in hours"
          :key="option"
          type="button"
          role="option"
          :id="'hour-' + option"
          :aria-selected="option === draft.hour"
          :disabled="optionDisabled('hour', option)"
          :class="['wui-time-picker__option', option === draft.hour ? 'wui-time-picker__option--active' : '']"
          @click="pick('hour', option)"
        >
          {{ TWO(option) }}
        </button>
      </div>
      <div
        class="wui-time-picker__column"
        role="listbox"
        aria-label="分钟"
        :aria-activedescendant="'minute-' + draft.minute"
        tabindex="0"
        @keydown="onColumnKeyDown($event, 'minute', minutes)"
      >
        <button
          v-for="option in minutes"
          :key="option"
          type="button"
          role="option"
          :id="'minute-' + option"
          :aria-selected="option === draft.minute"
          :disabled="optionDisabled('minute', option)"
          :class="['wui-time-picker__option', option === draft.minute ? 'wui-time-picker__option--active' : '']"
          @click="pick('minute', option)"
        >
          {{ TWO(option) }}
        </button>
      </div>
      <div
        v-if="showSeconds"
        class="wui-time-picker__column"
        role="listbox"
        aria-label="秒"
        :aria-activedescendant="'second-' + draft.second"
        tabindex="0"
        @keydown="onColumnKeyDown($event, 'second', seconds)"
      >
        <button
          v-for="option in seconds"
          :key="option"
          type="button"
          role="option"
          :id="'second-' + option"
          :aria-selected="option === draft.second"
          :disabled="optionDisabled('second', option)"
          :class="['wui-time-picker__option', option === draft.second ? 'wui-time-picker__option--active' : '']"
          @click="pick('second', option)"
        >
          {{ TWO(option) }}
        </button>
      </div>
    </div>
  </div>
</template>
