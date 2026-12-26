<template>
  <div ref="containerRef" :class="['wui-mentions', className]" :style="style">
    <textarea
      v-bind="$attrs"
      ref="textareaRef"
      :id="id"
      class="wui-mentions__textarea"
      :value="currentValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :rows="rows"
      role="combobox"
      :aria-expanded="open"
      aria-haspopup="listbox"
      aria-autocomplete="list"
      :aria-controls="listboxId"
      :aria-activedescendant="activeIndex >= 0 ? optionId(activeIndex) : undefined"
      @input="handleInput"
      @keydown="handleKeyDown"
    />
    <ul
      ref="listRef"
      :id="listboxId"
      class="wui-mentions__dropdown"
      role="listbox"
      :aria-label="placeholder"
      :hidden="!open"
    >
      <li v-if="loading" class="wui-mentions__empty">加载中…</li>
      <li v-else-if="!filteredOptions.length" class="wui-mentions__empty">无匹配项</li>
      <template v-else>
        <li
          v-for="(option, index) in filteredOptions"
          :key="option.value"
          :id="optionId(index)"
          :class="[
            'wui-mentions__option',
            index === activeIndex && 'wui-mentions__option--active',
            option.disabled && 'wui-mentions__option--disabled',
          ]"
          role="option"
          :aria-selected="index === activeIndex"
          :aria-disabled="option.disabled || undefined"
          @mousedown.prevent="insertMention(option)"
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
import "../css/mentions.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  options: { type: Array, default: () => [] },
  modelValue: { type: String, default: undefined },
  defaultValue: { type: String, default: "" },
  prefix: { type: String, default: "@" },
  filterOption: { type: [Boolean, Function], default: true },
  placeholder: String,
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  rows: { type: Number, default: 4 },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
  id: String,
});

const emit = defineEmits(["update:modelValue", "change", "select"]);

const containerRef = ref(null);
const textareaRef = ref(null);
const listRef = ref(null);
const innerValue = ref(props.defaultValue);
const activeIndex = ref(-1);
const mention = ref(null);
const listboxId = `wui-mentions-${useId()}-listbox`;
let frame = 0;

const isControlled = computed(() => props.modelValue !== undefined);
const currentValue = computed(() => (isControlled.value ? props.modelValue : innerValue.value));
const open = computed(() => mention.value !== null);

const normalizedOptions = computed(() =>
  props.options.map((option) => (typeof option === "string" ? { value: option, label: option } : option))
);

function matchesFilter(option, query) {
  if (typeof props.filterOption === "function") return props.filterOption(query, option);
  if (props.filterOption === false) return true;
  const text = String(query ?? "").toLowerCase();
  return (
    String(option.label ?? "").toLowerCase().includes(text) ||
    String(option.value ?? "").toLowerCase().includes(text)
  );
}

const filteredOptions = computed(() =>
  mention.value ? normalizedOptions.value.filter((option) => matchesFilter(option, mention.value.query)) : []
);

const enabledIndexes = computed(() =>
  filteredOptions.value.reduce((acc, option, index) => {
    if (!option.disabled) acc.push(index);
    return acc;
  }, [])
);

const optionId = (index) => `${listboxId}-option-${index}`;

function detectMention(text, cursor) {
  const lastPrefix = text.lastIndexOf(props.prefix, cursor - 1);
  if (lastPrefix === -1) return null;
  // The trigger must start a word, otherwise "user@example.com" would open the dropdown.
  if (lastPrefix > 0 && /[A-Za-z0-9_]/.test(text[lastPrefix - 1])) return null;
  return { start: lastPrefix, end: cursor, query: text.slice(lastPrefix + props.prefix.length, cursor) };
}

function setValue(val) {
  if (!isControlled.value) innerValue.value = val;
  emit("update:modelValue", val);
  emit("change", val);
}

function close() {
  mention.value = null;
  activeIndex.value = -1;
}

function handleInput(event) {
  const text = event.target.value;
  const cursor = event.target.selectionStart;
  setValue(text);
  mention.value = detectMention(text, cursor);
  activeIndex.value = -1;
}

function insertMention(option) {
  if (!mention.value || !option || option.disabled) return;
  const textarea = textareaRef.value;
  const text = currentValue.value;
  const { start, end } = mention.value;
  const before = text.slice(0, start);
  const after = text.slice(end);
  const inserted = `${props.prefix}${option.value} `;
  const newText = before + inserted + after;
  setValue(newText);
  emit("select", option.value, option);
  close();
  const caret = start + inserted.length;
  frame = requestAnimationFrame(() => {
    frame = 0;
    if (!textarea) return;
    textarea.setSelectionRange(caret, caret);
    textarea.focus();
  });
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
      if (!open.value) return;
      event.preventDefault();
      moveActive(event.key === "ArrowDown" ? 1 : -1);
      break;
    case "Enter":
      if (!open.value) return;
      if (activeIndex.value < 0 || !filteredOptions.value[activeIndex.value]) return;
      event.preventDefault();
      insertMention(filteredOptions.value[activeIndex.value]);
      break;
    case "Escape":
      if (!open.value) return;
      event.preventDefault();
      close();
      break;
    default:
      break;
  }
}

function onDocumentMouseDown(event) {
  if (containerRef.value && !containerRef.value.contains(event.target)) close();
}

watch(
  open,
  (isNowOpen) => {
    if (isNowOpen) document.addEventListener("mousedown", onDocumentMouseDown);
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
  if (frame) cancelAnimationFrame(frame);
});
</script>
