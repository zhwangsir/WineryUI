<template>
  <div ref="rootRef" :class="['wui-date-picker', 'wui-date-picker--range', className]" v-bind="$attrs">
    <div class="wui-date-picker__range-inputs">
      <input
        :id="inputId"
        ref="startRef"
        type="text"
        readonly
        :class="['wui-date-picker__input', !pending[0] ? 'wui-date-picker__input--placeholder' : '', disabled ? 'wui-date-picker__input--disabled' : '']"
        :value="formatDate(pending[0])"
        :placeholder="placeholder[0]"
        :disabled="disabled"
        @click="focusField('start', $event)"
        @keydown="focusField('start', $event)"
        aria-haspopup="dialog"
        :aria-expanded="open"
        :aria-controls="open ? panelId : undefined"
      />
      <span class="wui-date-picker__separator" aria-hidden="true"> ~ </span>
      <input
        :id="inputId + '-end'"
        ref="endRef"
        type="text"
        readonly
        :class="['wui-date-picker__input', !pending[1] ? 'wui-date-picker__input--placeholder' : '', disabled ? 'wui-date-picker__input--disabled' : '']"
        :value="formatDate(pending[1])"
        :placeholder="placeholder[1]"
        :disabled="disabled"
        @click="focusField('end', $event)"
        @keydown="focusField('end', $event)"
        aria-haspopup="dialog"
        :aria-expanded="open"
        :aria-controls="open ? panelId : undefined"
      />
    </div>
    <button
      v-if="allowClear && pending[0] && !disabled"
      type="button"
      class="wui-date-picker__clear"
      aria-label="清除日期范围"
      @click="clear"
    >
      ×
    </button>
    <div
      v-if="open && !disabled"
      :id="panelId"
      ref="panelRef"
      class="wui-date-picker__panel wui-date-picker__panel--range"
      role="dialog"
      aria-label="日期范围选择器"
      aria-modal="false"
    >
      <div v-if="presets && presets.length" class="wui-date-picker__presets">
        <button
          v-for="(preset, index) in presets"
          :key="preset.label ?? index"
          type="button"
          class="wui-date-picker__preset"
          @click="applyPreset(preset)"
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
                  isSameDay(cell.date, pending[0]) ? 'wui-date-picker__day--selected' : '',
                  inRange(cell.date) ? 'wui-date-picker__day--in-range' : '',
                  isSameDay(cell.date, pending[0]) ? 'wui-date-picker__day--range-start' : '',
                  isSameDay(cell.date, pending[1]) ? 'wui-date-picker__day--range-end' : '',
                  disabledDate && disabledDate(cell.date) ? 'wui-date-picker__day--disabled' : ''
                ]"
                :disabled="disabledDate && !!disabledDate(cell.date)"
                :aria-label="formatDate(cell.date, format)"
                :aria-selected="isSameDay(cell.date, pending[0]) || isSameDay(cell.date, pending[1])"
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
            :class="['wui-date-picker__month', monthSelected && index === pending[0].getMonth() ? 'wui-date-picker__month--selected' : '']"
            :aria-pressed="monthSelected && index === pending[0].getMonth()"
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
            :class="['wui-date-picker__year', pending[0] && pending[0].getFullYear() === item ? 'wui-date-picker__year--selected' : '']"
            :aria-pressed="!!pending[0] && pending[0].getFullYear() === item"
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
          @click="selectToday"
        >
          今天
        </button>
        <button type="button" class="wui-date-picker__footer-btn" @click="clear">清除</button>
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
  modelValue: { type: Array, default: undefined },
  defaultValue: { type: Array, default: () => [null, null] },
  id: { type: String, default: undefined },
  placeholder: { type: Array, default: () => ["开始日期", "结束日期"] },
  disabled: { type: Boolean, default: false },
  disabledDate: { type: Function, default: null },
  presets: { type: Array, default: () => [] },
  format: { type: String, default: "YYYY-MM-DD" },
  allowClear: { type: Boolean, default: true },
  className: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue", "change"]);

const generatedId = useId();
const inputId = computed(() => props.id ?? `wui-range-picker-${generatedId}`);
const panelId = computed(() => `${inputId.value}-panel`);
const headerId = computed(() => `${inputId.value}-header`);

const open = ref(false);
const inner = ref(props.defaultValue);
const pending = ref([
  props.modelValue?.[0] ?? props.defaultValue?.[0] ?? null,
  props.modelValue?.[1] ?? props.defaultValue?.[1] ?? null,
]);
const activeField = ref("start");
const viewDate = ref(props.modelValue?.[0] ?? props.defaultValue?.[0] ?? new Date());
const view = ref("day");
const focusedDate = ref(props.modelValue?.[0] ?? props.defaultValue?.[0] ?? new Date());
const rootRef = ref(null);
const startRef = ref(null);
const endRef = ref(null);
const panelRef = ref(null);
let pendingFocus = null;

const controlled = computed(() => props.modelValue !== undefined);
const current = computed(() => (controlled.value ? props.modelValue : inner.value));
const today = computed(() => startOfDay(new Date()));

const currentKey = computed(() =>
  `${current.value?.[0] ? dayKey(current.value[0]) : ""}|${current.value?.[1] ? dayKey(current.value[1]) : ""}`
);

const monthSelected = computed(() => !!pending.value[0] && pending.value[0].getFullYear() === viewDate.value.getFullYear());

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
function inRange(date) {
  const [start, end] = pending.value;
  return !!start && !!end && date > start && date < end;
}
function viewLabel(item) {
  return item === "year" ? "年" : item === "month" ? "月" : "日";
}
function shiftLabel(delta) {
  if (view.value === "day") return delta < 0 ? "上个月" : "下个月";
  if (view.value === "month") return delta < 0 ? "上一年" : "下一年";
  return delta < 0 ? "上一组年份" : "下一组年份";
}

function commit(dates) {
  if (!controlled.value) inner.value = dates;
  emit("update:modelValue", dates);
  emit("change", dates);
}

function selectDate(date) {
  if (activeField.value === "start") {
    const end = pending.value[1] && pending.value[1] >= date ? pending.value[1] : null;
    pending.value = [date, end];
    focusedDate.value = date;
    if (!end) {
      activeField.value = "end";
      return;
    }
    commit([date, end]);
  } else {
    const start = pending.value[0] && pending.value[0] <= date ? pending.value[0] : date;
    const end = pending.value[0] && pending.value[0] <= date ? date : pending.value[0];
    pending.value = [start, end];
    focusedDate.value = date;
    commit([start, end]);
  }
  open.value = false;
  view.value = "day";
}

function selectToday() {
  const todayValue = startOfDay(new Date());
  pending.value = [todayValue, todayValue];
  commit([todayValue, todayValue]);
  open.value = false;
}

function applyPreset(preset) {
  const [start, end] = preset.value();
  pending.value = [start, end];
  focusedDate.value = start;
  commit([start, end]);
  open.value = false;
  view.value = "day";
}

function clear() {
  pending.value = [null, null];
  commit([null, null]);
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

function focusField(field, event) {
  if (props.disabled) return;
  if (event.type === "keydown") {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activeField.value = field;
      open.value = true;
    }
    return;
  }
  const wasActive = activeField.value === field;
  activeField.value = field;
  open.value = wasActive ? !open.value : true;
}

function handlePointerDown(event) {
  if (rootRef.value && !rootRef.value.contains(event.target)) open.value = false;
}
function handleKeyDown(event) {
  if (event.key !== "Escape") return;
  open.value = false;
  startRef.value?.focus();
}

onMounted(() => {
  document.addEventListener("mousedown", handlePointerDown);
  document.addEventListener("keydown", handleKeyDown);
});
onBeforeUnmount(() => {
  document.removeEventListener("mousedown", handlePointerDown);
  document.removeEventListener("keydown", handleKeyDown);
});

watch(currentKey, () => {
  pending.value = [current.value?.[0] ?? null, current.value?.[1] ?? null];
  if (current.value?.[0]) {
    viewDate.value = current.value[0];
    focusedDate.value = current.value[0];
  }
});
</script>
