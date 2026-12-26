<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, nextTick, useId } from "vue";
import "../css/select.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  options: { type: Array, default: () => [] },
  value: [String, Number],
  defaultValue: [String, Number],
  placeholder: String,
  label: String,
  disabled: { type: Boolean, default: false },
});

const emit = defineEmits(["change"]);

const open = ref(false);
const inner = ref(props.defaultValue);
const activeIndex = ref(-1);
const selected = computed(() => (props.value !== undefined ? props.value : inner.value));
const list = computed(() => (Array.isArray(props.options) ? props.options : []));
const current = computed(() => list.value.find((o) => o.value === selected.value));
const root = ref(null);
const triggerRef = ref(null);
const listboxRef = ref(null);
const uid = useId();
const selectId = `wui-select-${uid}`;

function findEnabledIndex(start, step) {
  for (let i = start; i >= 0 && i < list.value.length; i += step) {
    if (!list.value[i] || !list.value[i].disabled) return i;
  }
  return -1;
}

function onDoc(e) {
  if (!open.value) return;
  if (root.value && !root.value.contains(e.target)) {
    open.value = false;
    triggerRef.value?.focus();
  }
}

onMounted(() => {
  document.addEventListener("mousedown", onDoc);
});
onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDoc);
});

watch(open, (isOpen) => {
  if (isOpen) {
    nextTick(() => {
      listboxRef.value?.focus();
      const selIdx = list.value.findIndex((o) => o.value === selected.value);
      const initial = selIdx >= 0 && list.value[selIdx] && !list.value[selIdx].disabled ? selIdx : findEnabledIndex(0, 1);
      activeIndex.value = initial;
    });
  } else {
    activeIndex.value = -1;
  }
});

watch(() => props.disabled, (isDisabled) => {
  if (isDisabled) open.value = false;
});

function pick(o) {
  if (props.disabled || !o || o.disabled) return;
  inner.value = o.value;
  emit("change", o.value);
  open.value = false;
  triggerRef.value?.focus();
}

function toggle() {
  if (props.disabled) return;
  open.value = !open.value;
}

function onTriggerKeyDown(e) {
  if (props.disabled) return;
  if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    if (!open.value) open.value = true;
  }
}

function onListboxKeyDown(e) {
  if (props.disabled) return;
  switch (e.key) {
    case "ArrowDown": {
      e.preventDefault();
      const next = activeIndex.value < 0 ? findEnabledIndex(0, 1) : findEnabledIndex(activeIndex.value + 1, 1);
      if (next >= 0) activeIndex.value = next;
      break;
    }
    case "ArrowUp": {
      e.preventDefault();
      const prev = findEnabledIndex(activeIndex.value < 0 ? list.value.length - 1 : activeIndex.value - 1, -1);
      if (prev >= 0) activeIndex.value = prev;
      break;
    }
    case "Home": {
      e.preventDefault();
      const first = findEnabledIndex(0, 1);
      if (first >= 0) activeIndex.value = first;
      break;
    }
    case "End": {
      e.preventDefault();
      const last = findEnabledIndex(list.value.length - 1, -1);
      if (last >= 0) activeIndex.value = last;
      break;
    }
    case "Enter":
    case " ":
      e.preventDefault();
      if (activeIndex.value >= 0 && activeIndex.value < list.value.length) pick(list.value[activeIndex.value]);
      break;
    case "Escape":
      e.preventDefault();
      open.value = false;
      triggerRef.value?.focus();
      break;
    case "Tab":
      open.value = false;
      break;
  }
}
</script>

<template>
  <div
    class="wui-select"
    :class="{ 'wui-select--disabled': disabled }"
    ref="root"
    v-bind="$attrs"
  >
    <span v-if="label" :id="selectId + '-label'" class="wui-select__label">{{ label }}</span>
    <button
      ref="triggerRef"
      type="button"
      class="wui-select__trigger"
      :disabled="disabled"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="selectId + '-listbox'"
      :aria-labelledby="label ? selectId + '-label' : undefined"
      @click="toggle"
      @keydown="onTriggerKeyDown"
    >
      <span :class="current ? 'wui-select__value' : 'wui-select__placeholder'">
        {{ current ? current.label : placeholder }}
      </span>
      <span class="wui-select__caret" aria-hidden="true"></span>
    </button>
    <ul
      v-if="open"
      ref="listboxRef"
      :id="selectId + '-listbox'"
      class="wui-select__menu"
      role="listbox"
      tabindex="0"
      :aria-activedescendant="activeIndex >= 0 ? selectId + '-option-' + activeIndex : undefined"
      @keydown="onListboxKeyDown"
    >
      <li
        v-for="(o, i) in list"
        :key="String(o.value)"
        :id="selectId + '-option-' + i"
        role="option"
        :aria-selected="o.value === selected"
        :aria-disabled="o.disabled ? true : undefined"
        :class="[
          'wui-select__option',
          o.value === selected ? 'wui-select__option--selected' : '',
          o.disabled ? 'wui-select__option--disabled' : '',
        ]"
        @click="pick(o)"
      >
        {{ o.label }}
      </li>
    </ul>
  </div>
</template>
