<script setup>
import { computed, ref, watch } from "vue";
import "../css/calendar.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  modelValue: { type: [Date, String], default: undefined },
  defaultValue: { type: [Date, String], default: null },
  disabledDate: { type: Function, default: null },
  className: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue", "select", "panelChange"]);

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const isSameDay = (a, b) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayKey = (date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
const toISODay = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

// 接受 Date 或 'YYYY-MM-DD' 字符串；其它输入返回 null。
function parseCalendarDate(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === "string") {
    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value.trim());
    if (!match) return null;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

const controlled = computed(() => props.modelValue !== undefined);
const inner = ref(parseCalendarDate(props.defaultValue));
const selected = computed(() => (controlled.value ? parseCalendarDate(props.modelValue) : inner.value));

const initialSelected = controlled.value ? parseCalendarDate(props.modelValue) : parseCalendarDate(props.defaultValue);
const initial = initialSelected ?? new Date();
const panelDate = ref(new Date(initial.getFullYear(), initial.getMonth(), 1));
const focusedDate = ref(initialSelected ?? startOfDay(new Date()));
const today = startOfDay(new Date());

const year = computed(() => panelDate.value.getFullYear());
const month = computed(() => panelDate.value.getMonth());
const title = computed(() => `${year.value}年 ${month.value + 1}月`);

const weeks = computed(() => {
  const y = year.value;
  const m = month.value;
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const firstDay = new Date(y, m, 1).getDay();
  const prevMonthDays = new Date(y, m, 0).getDate();
  const cells = [];
  for (let index = firstDay - 1; index >= 0; index -= 1) {
    cells.push({ date: new Date(y, m - 1, prevMonthDays - index), otherMonth: true });
  }
  for (let index = 1; index <= daysInMonth; index += 1) {
    cells.push({ date: new Date(y, m, index), otherMonth: false });
  }
  for (let index = 42 - cells.length; index >= 1; index -= 1) {
    cells.push({ date: new Date(y, m + 1, index), otherMonth: true });
  }
  const result = [];
  for (let index = 0; index < cells.length; index += 7) result.push(cells.slice(index, index + 7));
  return result;
});

function shiftPanel(delta) {
  const next = new Date(year.value, month.value + delta, 1);
  panelDate.value = next;
  focusedDate.value = new Date(next.getFullYear(), next.getMonth(), 1);
  emit("panelChange", next);
}

function selectDate(date) {
  if (props.disabledDate && props.disabledDate(date)) return;
  if (!controlled.value) inner.value = date;
  emit("update:modelValue", date);
  emit("select", date);
}

function handleGridKeyDown(event) {
  if (!focusedDate.value) return;
  let next = null;
  if (event.key === "ArrowLeft") next = new Date(focusedDate.value.getFullYear(), focusedDate.value.getMonth(), focusedDate.value.getDate() - 1);
  else if (event.key === "ArrowRight") next = new Date(focusedDate.value.getFullYear(), focusedDate.value.getMonth(), focusedDate.value.getDate() + 1);
  else if (event.key === "ArrowUp") next = new Date(focusedDate.value.getFullYear(), focusedDate.value.getMonth(), focusedDate.value.getDate() - 7);
  else if (event.key === "ArrowDown") next = new Date(focusedDate.value.getFullYear(), focusedDate.value.getMonth(), focusedDate.value.getDate() + 7);
  else if (event.key === "PageUp") {
    event.preventDefault();
    shiftPanel(-1);
    return;
  } else if (event.key === "PageDown") {
    event.preventDefault();
    shiftPanel(1);
    return;
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    selectDate(focusedDate.value);
    return;
  } else return;
  event.preventDefault();
  focusedDate.value = next;
  if (next.getMonth() !== month.value || next.getFullYear() !== year.value) {
    const moved = new Date(next.getFullYear(), next.getMonth(), 1);
    panelDate.value = moved;
    emit("panelChange", moved);
  }
}

function pickToday() {
  selectDate(today);
  const next = new Date(today.getFullYear(), today.getMonth(), 1);
  panelDate.value = next;
  focusedDate.value = today;
  emit("panelChange", next);
}

function isDisabled(date) {
  return props.disabledDate ? !!props.disabledDate(date) : false;
}

watch(
  selected,
  (next) => {
    if (!next) return;
    panelDate.value = new Date(next.getFullYear(), next.getMonth(), 1);
    focusedDate.value = next;
  },
  { flush: "post" }
);
</script>

<template>
  <div v-bind="$attrs" :class="['wui-calendar', className]">
    <div class="wui-calendar__header">
      <button type="button" class="wui-calendar__nav" aria-label="上个月" @click="shiftPanel(-1)">‹</button>
      <span class="wui-calendar__title" aria-live="polite">{{ title }}</span>
      <button type="button" class="wui-calendar__nav" aria-label="下个月" @click="shiftPanel(1)">›</button>
    </div>

    <div class="wui-calendar__weekdays" role="row">
      <div v-for="day in WEEKDAYS" :key="day" role="columnheader" class="wui-calendar__weekday">{{ day }}</div>
    </div>

    <div class="wui-calendar__grid" role="grid" @keydown="handleGridKeyDown">
      <div v-for="(week, weekIndex) in weeks" :key="weekIndex" role="row" class="wui-calendar__row">
        <div v-for="cell in week" :key="dayKey(cell.date)" role="gridcell" class="wui-calendar__cell">
          <button
            type="button"
            :class="[
              'wui-calendar__day',
              cell.otherMonth ? 'wui-calendar__day--other-month' : '',
              isSameDay(cell.date, today) ? 'wui-calendar__day--today' : '',
              isSameDay(cell.date, selected) ? 'wui-calendar__day--selected' : '',
              isDisabled(cell.date) ? 'wui-calendar__day--disabled' : ''
            ]"
            :tabindex="focusedDate && isSameDay(cell.date, focusedDate) ? 0 : -1"
            :disabled="isDisabled(cell.date)"
            :aria-label="toISODay(cell.date)"
            :aria-selected="isSameDay(cell.date, selected)"
            :aria-current="isSameDay(cell.date, today) ? 'date' : undefined"
            @click="selectDate(cell.date)"
            @focus="focusedDate = cell.date"
          >
            {{ cell.date.getDate() }}
          </button>
        </div>
      </div>
    </div>

    <div class="wui-calendar__footer">
      <button type="button" class="wui-calendar__today" :disabled="isDisabled(today)" @click="pickToday">今天</button>
    </div>
  </div>
</template>
