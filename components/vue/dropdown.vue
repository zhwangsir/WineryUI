<script setup>
import { computed, onBeforeUnmount, ref, useId, watch } from "vue";
import "../css/dropdown.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  options: { type: Array, default: () => [] },
  modelValue: { type: [String, Number], default: undefined },
  defaultValue: { type: [String, Number], default: undefined },
  placeholder: { type: String, default: "请选择" },
  disabled: Boolean,
  placement: { type: String, default: "bottomLeft" },
  size: { type: String, default: "default" },
  label: { type: String, default: "下拉选择" },
  className: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue", "change"]);

const PLACEMENTS = ["bottomLeft", "bottomRight", "topLeft", "topRight"];
const open = ref(false);
const inner = ref(props.defaultValue);
const activeIndex = ref(-1);
const rootRef = ref(null);
const triggerRef = ref(null);
const menuId = `wui-dropdown-menu-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

const selected = computed(() => (props.modelValue !== undefined ? props.modelValue : inner.value));
const current = computed(() => props.options.find((option) => option.value === selected.value));
const enabledIndexes = computed(() =>
  props.options.map((option, index) => (option.disabled ? -1 : index)).filter((index) => index !== -1)
);
const placement = computed(() => (PLACEMENTS.includes(props.placement) ? props.placement : "bottomLeft"));

function close(restoreFocus = true) {
  open.value = false;
  activeIndex.value = -1;
  if (restoreFocus) triggerRef.value?.focus();
}

function openWith(index) {
  open.value = true;
  activeIndex.value = index;
}

function moveActive(direction) {
  if (!enabledIndexes.value.length) return;
  const position = enabledIndexes.value.indexOf(activeIndex.value);
  const next =
    position === -1
      ? enabledIndexes.value[0]
      : enabledIndexes.value[
          Math.min(Math.max(position + direction, 0), enabledIndexes.value.length - 1)
        ];
  activeIndex.value = next;
}

function pick(option) {
  if (!option || option.disabled) return;
  if (props.modelValue === undefined) inner.value = option.value;
  emit("update:modelValue", option.value);
  emit("change", option.value);
  close(true);
}

function toggle() {
  if (props.disabled) return;
  if (open.value) close(true);
  else if (enabledIndexes.value.length) openWith(enabledIndexes.value[0]);
}

function handleKeydown(event) {
  if (props.disabled || event.defaultPrevented) return;
  if (!enabledIndexes.value.length && event.key !== "Escape") return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    if (open.value) moveActive(1);
    else openWith(enabledIndexes.value[0]);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    if (open.value) moveActive(-1);
    else openWith(enabledIndexes.value[enabledIndexes.value.length - 1]);
  } else if (event.key === "Home") {
    event.preventDefault();
    if (!open.value) open.value = true;
    activeIndex.value = enabledIndexes.value[0];
  } else if (event.key === "End") {
    event.preventDefault();
    if (!open.value) open.value = true;
    activeIndex.value = enabledIndexes.value[enabledIndexes.value.length - 1];
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    if (!open.value) {
      openWith(enabledIndexes.value[0]);
    } else if (activeIndex.value >= 0) {
      pick(props.options[activeIndex.value]);
    }
  } else if (event.key === "Escape") {
    if (open.value) {
      event.preventDefault();
      close(true);
    }
  } else if (event.key === "Tab") {
    if (open.value) close(false);
  }
}

function onDocumentPointerDown(event) {
  if (rootRef.value && !rootRef.value.contains(event.target)) close(false);
}

watch(open, (isOpen) => {
  if (isOpen) document.addEventListener("mousedown", onDocumentPointerDown);
  else document.removeEventListener("mousedown", onDocumentPointerDown);
});
onBeforeUnmount(() => document.removeEventListener("mousedown", onDocumentPointerDown));
</script>

<template>
  <div
    :class="[
      'wui-dropdown',
      `wui-dropdown--${placement}`,
      size !== 'default' && `wui-dropdown--${size}`,
      disabled && 'wui-dropdown--disabled',
      className,
    ]"
    ref="rootRef"
    v-bind="$attrs"
  >
    <button
      ref="triggerRef"
      type="button"
      class="wui-dropdown__trigger"
      :disabled="disabled"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="menuId"
      :aria-activedescendant="open && activeIndex >= 0 ? `${menuId}-option-${activeIndex}` : undefined"
      :aria-label="label"
      @click="toggle"
      @keydown="handleKeydown"
    >
      <span :class="current ? 'wui-dropdown__value' : 'wui-dropdown__placeholder'">
        {{ current ? current.label : placeholder }}
      </span>
      <span class="wui-dropdown__caret" aria-hidden="true" />
    </button>
    <Transition name="wui-dropdown">
      <ul
        v-if="open"
        :id="menuId"
        class="wui-dropdown__menu"
        role="listbox"
        :aria-label="label"
        @mousedown.prevent
      >
        <li
          v-for="(option, index) in options"
          :key="String(option.value)"
          :id="`${menuId}-option-${index}`"
          role="option"
          :aria-selected="option.value === selected"
          :aria-disabled="option.disabled || undefined"
          :class="[
            'wui-dropdown__option',
            index === activeIndex && 'wui-dropdown__option--active',
            option.value === selected && 'wui-dropdown__option--selected',
          ]"
          @mouseenter="!option.disabled && (activeIndex = index)"
          @click="pick(option)"
        >
          {{ option.label }}
        </li>
      </ul>
    </Transition>
  </div>
</template>
