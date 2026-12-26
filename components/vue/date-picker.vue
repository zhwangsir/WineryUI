<template>
  <div ref="rootRef" :class="['wui-date-picker', className]" v-bind="$attrs">
    <input
      :id="inputId"
      ref="inputRef"
      type="text"
      readonly
      :class="['wui-date-picker__input', !selected ? 'wui-date-picker__input--placeholder' : '', disabled ? 'wui-date-picker__input--disabled' : '']"
      :value="formattedValue"
      :placeholder="placeholder"
      :disabled="disabled"
      @click="toggleOpen"
      @keydown="handleInputKeyDown"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-controls="open ? panelId : undefined"
    />
    <button
      v-if="allowClear && selected && !disabled"
      type="button"
      class="wui-date-picker__clear"
      aria-label="清除日期"
      @click="clear"
    >
      ×
    </button>
    <div
      v-if="open && !disabled"
      :id="panelId"
      ref="panelRef"
      class="wui-date-picker__panel"
      role="dialog"
      aria-label="日期选择器"
      aria-modal="false"
    >
      <div v-if="presets && presets.length" class="wui-date-picker__presets">
        <button
          v-for="(preset, index) in presets"
          :key="preset.label ?? index"
          type="button"
          class="wui-date-picker__preset"
          @click="selectDate(preset.value())"
        >
          {{ preset.label }}
        </button>
      </div>
      <div class="wui-date-picker__calendar">
        <div class="wui-date-picker__views" role="group" aria-label="视图切换">
          <button
            v-for="item in viewOrder"
            :key="item"
            type="button"
            :class="['wui-date-picker__view-btn', view === item ? 'wui-date-picker__view-btn--active' : '']"
            :aria-pressed="view === item"
            @click="changeView(item)"
          >
            {{ viewLabel(item) }}
          </button>
        </div>
        <div class="wui-date-picker__header">
          <button type="button" class="wui-date-picker__header-btn" :aria-label="shiftLabel(-1)" @click="shift(-1)">‹</button>
          <span :id="headerId" class="wui-date-picker__header-title">{{ headerTitle }}</span>
          <button type="button" class="wui-date-picker__header-btn" :aria-label="shiftLabel(1)" @click="shift(1)">›</button>
        </div>

        <div v-if="view === 'day'" class="wui-date-picker__calendar-grid" role="grid" :aria-labelledby="headerId">
          <div class="wui-date-picker__weekdays" role="row">
            <div v-for="day in WEEKDAYS" :key="day" role="columnheader" class="wui-date-picker__weekday">{{ day }}</div>
          </div>
          <div class="wui-date-picker__days" role="rowgroup" @keydown="handleGridKeyDown">
            <div v-for="(week, weekIndex) in weeks" :key="weekIndex" class="wui-date-picker__row" role="row">
              <button
                v-for="cell in week"
                :key="dayKey(cell.date)"
                type="button"
                role="gridcell"
                :data-focus-key="dayKey(cell.date)"
                :tabindex="focusedDate && isSameDay(cell.date, focusedDate) ? 0 : -1"
                :class="[
                  'wui-date-picker__day',
                  cell.otherMonth ? 'wui-date-picker__day--other-month' : '',
                  isSameDay(cell.date, today) ? 'wui-date-picker__day--today' : '',
                  isSameDay(cell.date, selected) ? 'wui-date-picker__day--selected' : '',
                  disabledDate && disabledDate(cell.date) ? 'wui-date-picker__day--disabled' : ''
                ]"
                :disabled="disabledDate && !!disabledDate(cell.date)"
                :aria-label="formatDate(cell.date, format)"
                :aria-selected="isSameDay(cell.date, selected)"
                :aria-current="isSameDay(cell.date, today) ? 'date' : undefined"
                @click="!disabledDate || !disabledDate(cell.date) ? selectDate(cell.date) : null"
                @focus="focusedDate = cell.date"
              >
                {{ cell.date.getDate() }}
              </button>
            </div>
          </div>
        </div>

        <div v-else-if="view === 'month'" class="wui-date-picker__months">
          <button
            v-for="(label, index) in MONTHS"
            :key="label"
            type="button"
            :data-focus-key="'month-' + index"
            tabindex="-1"
            :class="['wui-date-picker__month', selected && selected.getMonth() === index && selected.getFullYear() === viewDate.getFullYear() ? 'wui-date-picker__month--selected' : '']"
            :aria-pressed="!!selected && selected.getMonth() === index && selected.getFullYear() === viewDate.getFullYear()"
            @click="pickMonth(index)"
          >
            {{ label }}
          </button>
        </div>

        <div v-else class="wui-date-picker__years">
          <button
            v-for="item in yearRange"
            :key="item"
            type="button"
            :data-focus-key="'year-' + item"
            tabindex="-1"
            :class="['wui-date-picker__year', selected && selected.getFullYear() === item ? 'wui-date-picker__year--selected' : '']"
            :aria-pressed="!!selected && selected.getFullYear() === item"
            @click="pickYear(item)"
          >
            {{ item }}
          </button>
        </div>
      </div>
      <div class="wui-date-picker__footer">
        <button
          type="button"
          class="wui-date-picker__footer-btn"
          :disabled="disabledDate && !!disabledDate(today)"
          @click="selectDate(today)"
        >
          今天
        </button>
        <button type="button" class="wui-date-picker__footer-btn" @click="selectDate(null)">清除</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import "../css/date-picker.css";

defineOptions({ inheritAttrs: false });

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
const MONTHS = Array.from({ length: 12 }, (_, index) => `${index + 1}月`);
const viewOrder = ["year", "month", "day"];

const props = defineProps({
  modelValue: { type: Date, default: undefined },
  defaultValue: { type: Date, default: null },
  id: { type: String, default: undefined },
  placeholder: { type: String, default: "选择日期" },
  disabled: { type: Boolean, default: false },
  disabledDate: { type: Function, default: null },
  presets: { type: Array, default: () => [] },
  format: { type: String, default: "YYYY-MM-DD" },
  allowClear: { type: Boolean, default: true },
  className: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue", "change"]);

const generatedId = useId();
const inputId = computed(() => props.id ?? `wui-date-picker-${generatedId}`);
const panelId = computed(() => `${inputId.value}-panel`);
const headerId = computed(() => `${inputId.value}-header`);

const open = ref(false);
const inner = ref(props.defaultValue);
const viewDate = ref(props.modelValue ?? props.defaultValue ?? new Date());
const view = ref("day");
const focusedDate = ref(props.modelValue ?? props.defaultValue ?? new Date());
const inputRef = ref(null);
const rootRef = ref(null);
const panelRef = ref(null);
let pendingFocus = null;

const controlled = computed(() => props.modelValue !== undefined);
const selected = computed(() => (controlled.value ? props.modelValue : inner.value));
const today = computed(() => startOfDay(new Date()));

const formattedValue = computed(() => formatDate(selected.value, props.format));

const headerTitle = computed(() => {
  const year = viewDate.value.getFullYear();
  const month = viewDate.value.getMonth();
  if (view.value === "day") return `${year}年 ${MONTHS[month]}`;
  if (view.value === "month") return `${year}年`;
  return `${year - 5} - ${year + 6}`;
});

const yearRange = computed(() => {
  const year = viewDate.value.getFullYear();
  return Array.from({ length: 12 }, (_, index) => year - 5 + index);
});

const weeks = computed(() => {
  const year = viewDate.value.getFullYear();
  const month = viewDate.value.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const cells = [];
  for (let index = firstDay - 1; index >= 0; index--) {
    cells.push({ date: new Date(year, month - 1, prevMonthDays - index), otherMonth: true });
  }
  for (let index = 1; index <= daysInMonth; index++) {
    cells.push({ date: new Date(year, month, index), otherMonth: false });
  }
  for (let index = 42 - cells.length; index >= 1; index--) {
    cells.push({ date: new Date(year, month + 1, index), otherMonth: true });
  }
  const result = [];
  for (let index = 0; index < cells.length; index += 7) result.push(cells.slice(index, index + 7));
  return result;
});

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
function isSameDay(a, b) {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function dayKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}
function addDays(date, amount) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + amount);
  return next;
}
function formatDate(date, fmt = props.format) {
  if (!date) return "";
  const parts = {
    YYYY: String(date.getFullYear()),
    MM: String(date.getMonth() + 1).padStart(2, "0"),
    DD: String(date.getDate()).padStart(2, "0"),
  };
  return fmt.replace(/YYYY|MM|DD/g, (token) => parts[token]);
}
function viewLabel(item) {
  return item === "year" ? "年" : item === "month" ? "月" : "日";
}
function shiftLabel(delta) {
  if (view.value === "day") return delta < 0 ? "上个月" : "下个月";
  if (view.value === "month") return delta < 0 ? "上一年" : "下一年";
  return delta < 0 ? "上一组年份" : "下一组年份";
}

function commit(date) {
  if (!controlled.value) inner.value = date;
  emit("update:modelValue", date);
  emit("change", date);
}

function selectDate(date) {
  commit(date);
  open.value = false;
  view.value = "day";
  if (date) {
    viewDate.value = date;
    focusedDate.value = date;
  }
}

function clear() {
  commit(null);
  open.value = false;
}

function shift(delta) {
  const year = viewDate.value.getFullYear();
  const month = viewDate.value.getMonth();
  if (view.value === "day") viewDate.value = new Date(year, month + delta, 1);
  else if (view.value === "month") viewDate.value = new Date(year + delta, month, 1);
  else viewDate.value = new Date(year + delta * 12, month, 1);
}

function changeView(next) {
  view.value = next;
  if (next === "day") pendingFocus = dayKey(focusedDate.value);
  else if (next === "month") pendingFocus = `month-${viewDate.value.getMonth()}`;
  else pendingFocus = `year-${viewDate.value.getFullYear()}`;
  focusPending();
}

function pickMonth(index) {
  viewDate.value = new Date(viewDate.value.getFullYear(), index, 1);
  view.value = "day";
  pendingFocus = dayKey(viewDate.value);
  focusPending();
}

function pickYear(item) {
  viewDate.value = new Date(item, viewDate.value.getMonth(), 1);
  view.value = "month";
  pendingFocus = `month-${viewDate.value.getMonth()}`;
  focusPending();
}

function focusPending() {
  nextTick(() => {
    if (!pendingFocus || !panelRef.value) return;
    const target = panelRef.value.querySelector(`[data-focus-key="${pendingFocus}"]`);
    if (target) {
      target.focus();
      pendingFocus = null;
    }
  });
}

function handleGridKeyDown(event) {
  if (!focusedDate.value) return;
  let next = null;
  if (event.key === "ArrowLeft") next = addDays(focusedDate.value, -1);
  else if (event.key === "ArrowRight") next = addDays(focusedDate.value, 1);
  else if (event.key === "ArrowUp") next = addDays(focusedDate.value, -7);
  else if (event.key === "ArrowDown") next = addDays(focusedDate.value, 7);
  else if (event.key === "Home") next = new Date(focusedDate.value.getFullYear(), focusedDate.value.getMonth(), 1);
  else if (event.key === "End") {
    next = new Date(
      focusedDate.value.getFullYear(),
      focusedDate.value.getMonth(),
      new Date(focusedDate.value.getFullYear(), focusedDate.value.getMonth() + 1, 0).getDate()
    );
  } else if (event.key === "PageUp") {
    next = new Date(focusedDate.value.getFullYear(), focusedDate.value.getMonth() - (event.shiftKey ? 12 : 1), focusedDate.value.getDate());
  } else if (event.key === "PageDown") {
    next = new Date(focusedDate.value.getFullYear(), focusedDate.value.getMonth() + (event.shiftKey ? 12 : 1), focusedDate.value.getDate());
  } else return;
  event.preventDefault();
  focusedDate.value = next;
  if (next.getMonth() !== viewDate.value.getMonth() || next.getFullYear() !== viewDate.value.getFullYear()) {
    viewDate.value = new Date(next.getFullYear(), next.getMonth(), 1);
  }
  pendingFocus = dayKey(next);
  focusPending();
}

function toggleOpen() {
  if (props.disabled) return;
  open.value = !open.value;
}

function handleInputKeyDown(event) {
  if (props.disabled) return;
  if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    open.value = true;
  }
}

function handlePointerDown(event) {
  if (rootRef.value && !rootRef.value.contains(event.target)) open.value = false;
}
function handleKeyDown(event) {
  if (event.key !== "Escape") return;
  open.value = false;
  inputRef.value?.focus();
}

onMounted(() => {
  document.addEventListener("mousedown", handlePointerDown);
  document.addEventListener("keydown", handleKeyDown);
});
onBeforeUnmount(() => {
  document.removeEventListener("mousedown", handlePointerDown);
  document.removeEventListener("keydown", handleKeyDown);
});

watch(
  () => props.modelValue,
  (value) => {
    if (!value) return;
    viewDate.value = value;
    focusedDate.value = value;
  }
);
</script>
