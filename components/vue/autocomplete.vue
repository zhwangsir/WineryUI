<template>
  <div ref="containerRef" :class="['wui-autocomplete', className]" :style="style">
    <input
      v-bind="$attrs"
      ref="inputRef"
      :id="id"
      class="wui-autocomplete__input"
      type="text"
      :value="currentValue"
      :placeholder="placeholder"
      :disabled="disabled"
      role="combobox"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      aria-autocomplete="list"
      :aria-controls="listboxId"
      :aria-activedescendant="activeIndex >= 0 ? optionId(activeIndex) : undefined"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
      @keydown="handleKeyDown"
    />
    <ul
      ref="listRef"
      :id="listboxId"
      class="wui-autocomplete__dropdown"
      role="listbox"
      :aria-label="placeholder"
      :hidden="!isOpen"
    >
      <li v-if="loading" class="wui-autocomplete__empty">加载中…</li>
      <li v-else-if="!filteredOptions.length" class="wui-autocomplete__empty">无匹配项</li>
      <template v-else>
        <li
          v-for="(option, index) in filteredOptions"
          :key="option.value"
          :id="optionId(index)"
          :class="[
            'wui-autocomplete__option',
            index === activeIndex && 'wui-autocomplete__option--active',
            option.disabled && 'wui-autocomplete__option--disabled',
          ]"
          role="option"
          :aria-selected="index === activeIndex"
          :aria-disabled="option.disabled || undefined"
          @mousedown.prevent="selectOption(option)"
          @mouseenter="onOptionEnter(option, index)"
        >
          {{ option.label ?? option.value }}
        </li>
      </template>
    </ul>
  </div>
</template>
<script setup>
import { computed, onBeforeUnmount, ref, useId, watch } from "vue";
import "../css/autocomplete.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  options: { type: Array, default: () => [] },
  modelValue: { type: String, default: undefined },
  defaultValue: { type: String, default: "" },
  placeholder: String,
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  filterOption: { type: [Boolean, Function], default: true },
  open: { type: Boolean, default: undefined },
  defaultOpen: { type: Boolean, default: false },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
  id: String,
});

const emit = defineEmits(["update:modelValue", "change", "select", "update:open", "openChange"]);

const containerRef = ref(null);
const inputRef = ref(null);
const listRef = ref(null);
const innerValue = ref(props.defaultValue);
const innerOpen = ref(props.defaultOpen);
const activeIndex = ref(-1);
const listboxId = `wui-autocomplete-${useId()}-listbox`;
let blurTimer = null;

const isControlled = computed(() => props.modelValue !== undefined);
const currentValue = computed(() => (isControlled.value ? props.modelValue : innerValue.value));
const isOpen = computed(() => (props.open !== undefined ? props.open : innerOpen.value));

const normalizedOptions = computed(() =>
  props.options.map((option) => (typeof option === "string" ? { value: option, label: option } : option))
);

function matchesFilter(option, inputValue) {
  if (typeof props.filterOption === "function") return props.filterOption(inputValue, option);
  if (props.filterOption === false) return true;
  const text = String(inputValue ?? "").toLowerCase();
  return (
    String(option.label ?? "").toLowerCase().includes(text) ||
    String(option.value ?? "").toLowerCase().includes(text)
  );
}

const filteredOptions = computed(() => normalizedOptions.value.filter((option) => matchesFilter(option, currentValue.value)));

const enabledIndexes = computed(() =>
  filteredOptions.value.reduce((acc, option, index) => {
    if (!option.disabled) acc.push(index);
    return acc;
  }, [])
);

const optionId = (index) => `${listboxId}-option-${index}`;

function clearBlurTimer() {
  if (blurTimer !== null) {
    clearTimeout(blurTimer);
    blurTimer = null;
  }
}

function setValue(val) {
  if (!isControlled.value) innerValue.value = val;
  emit("update:modelValue", val);
  emit("change", val);
}

function setOpen(val) {
  if (val === isOpen.value) return;
  if (props.open === undefined) innerOpen.value = val;
  if (!val) activeIndex.value = -1;
  emit("update:open", val);
  emit("openChange", val);
}

function selectOption(option) {
  if (!option || option.disabled) return;
  setValue(option.value);
  emit("select", option.value, option);
  clearBlurTimer();
  setOpen(false);
  activeIndex.value = -1;
  inputRef.value?.focus();
}

function handleInput(event) {
  setValue(event.target.value);
  setOpen(true);
  activeIndex.value = -1;
}

function handleFocus() {
  clearBlurTimer();
  setOpen(true);
}

function handleBlur() {
  clearBlurTimer();
  blurTimer = setTimeout(() => {
    blurTimer = null;
    setOpen(false);
    activeIndex.value = -1;
  }, 150);
}

function onOptionEnter(option, index) {
  if (!option.disabled) activeIndex.value = index;
}

function moveActive(delta) {
  if (!enabledIndexes.value.length) {
    activeIndex.value = -1;
    return;
  }
  const position = enabledIndexes.value.indexOf(activeIndex.value);
  activeIndex.value =
    position === -1
      ? delta > 0
        ? enabledIndexes.value[0]
        : enabledIndexes.value[enabledIndexes.value.length - 1]
      : enabledIndexes.value[(position + delta + enabledIndexes.value.length) % enabledIndexes.value.length];
}

function handleKeyDown(event) {
  if (event.defaultPrevented) return;
  switch (event.key) {
    case "ArrowDown":
    case "ArrowUp":
      event.preventDefault();
      if (!isOpen.value) {
        setOpen(true);
        return;
      }
      moveActive(event.key === "ArrowDown" ? 1 : -1);
      break;
    case "Home":
    case "End":
      if (!isOpen.value) return;
      event.preventDefault();
      activeIndex.value = enabledIndexes.value.length
        ? event.key === "Home"
          ? enabledIndexes.value[0]
          : enabledIndexes.value[enabledIndexes.value.length - 1]
        : -1;
      break;
    case "Enter":
      if (!isOpen.value) return;
      event.preventDefault();
      if (activeIndex.value >= 0 && filteredOptions.value[activeIndex.value]) {
        selectOption(filteredOptions.value[activeIndex.value]);
      } else {
        setOpen(false);
      }
      break;
    case "Escape":
      if (!isOpen.value) return;
      event.preventDefault();
      setOpen(false);
      activeIndex.value = -1;
      break;
    default:
      break;
  }
}

function onDocumentMouseDown(event) {
  if (containerRef.value && !containerRef.value.contains(event.target)) {
    setOpen(false);
    activeIndex.value = -1;
  }
}

watch(
  isOpen,
  (open) => {
    if (open) document.addEventListener("mousedown", onDocumentMouseDown);
    else document.removeEventListener("mousedown", onDocumentMouseDown);
  },
  { immediate: true }
);

watch(activeIndex, (index) => {
  if (index >= 0 && listRef.value) {
    listRef.value.children[index]?.scrollIntoView?.({ block: "nearest" });
  }
});

watch(
  () => filteredOptions.value.length,
  (length) => {
    if (activeIndex.value >= length) activeIndex.value = -1;
  }
);

onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDocumentMouseDown);
  clearBlurTimer();
});
</script>
