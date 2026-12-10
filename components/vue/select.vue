<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, nextTick } from "vue";
import "../css/select.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  options: { type: Array, default: () => [] },
  value: [String, Number],
  defaultValue: [String, Number],
  placeholder: String,
  label: String,
});

const emit = defineEmits(["change"]);

const open = ref(false);
const inner = ref(props.defaultValue);
const activeIndex = ref(-1);
const selected = computed(() => (props.value !== undefined ? props.value : inner.value));
const current = computed(() => props.options.find((o) => o.value === selected.value));
const root = ref(null);
const triggerRef = ref(null);
const listboxRef = ref(null);
let selectIdCounter = 0;
const selectId = `wui-select-${++selectIdCounter}`;

function onDoc(e) {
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
      const selIdx = props.options.findIndex((o) => o.value === selected.value);
      activeIndex.value = selIdx >= 0 ? selIdx : 0;
    });
  } else {
    activeIndex.value = -1;
  }
});

function pick(o) {
  inner.value = o.value;
  emit("change", o.value);
  open.value = false;
  triggerRef.value?.focus();
}

function onTriggerKeyDown(e) {
  if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    if (!open.value) open.value = true;
  }
}

function onListboxKeyDown(e) {
  switch (e.key) {
    case "ArrowDown":
      e.preventDefault();
      activeIndex.value = Math.min(activeIndex.value + 1, props.options.length - 1);
      break;
    case "ArrowUp":
      e.preventDefault();
      activeIndex.value = Math.max(activeIndex.value - 1, 0);
      break;
    case "Home":
      e.preventDefault();
      activeIndex.value = 0;
      break;
    case "End":
      e.preventDefault();
      activeIndex.value = props.options.length - 1;
      break;
    case "Enter":
    case " ":
      e.preventDefault();
      if (activeIndex.value >= 0 && activeIndex.value < props.options.length) pick(props.options[activeIndex.value]);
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
  <div class="wui-select" ref="root" v-bind="$attrs">
    <span v-if="label" class="wui-select__label">{{ label }}</span>
    <button
      ref="triggerRef"
      type="button"
      class="wui-select__trigger"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="selectId + '-listbox'"
      @click="open = !open"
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
        v-for="(o, i) in options"
        :key="String(o.value)"
        :id="selectId + '-option-' + i"
        role="option"
        :aria-selected="o.value === selected"
        :class="['wui-select__option', o.value === selected ? 'wui-select__option--selected' : '']"
        @click="pick(o)"
      >
        {{ o.label }}
      </li>
    </ul>
  </div>
</template>
