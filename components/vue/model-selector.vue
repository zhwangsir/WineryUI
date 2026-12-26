<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from "vue";
import "../css/model-selector.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · ModelSelector — Agent 模型选择器。
 * 受控用 modelValue + update:modelValue，非受控用 defaultValue；change 事件收到 (model, index)，index 是原始 models 下标。
 * 下拉行为：点击外部关闭、Esc 关闭并把焦点还给触发按钮、↑↓/Home/End 移动、Enter/Space 选中、Tab 关闭。
 * 无障碍：触发按钮 aria-haspopup=listbox + aria-expanded + aria-controls；列表 role=listbox + aria-activedescendant。
 */
const props = defineProps({
  models: { type: Array, default: () => [] },
  modelValue: { type: String, default: undefined },
  defaultValue: { type: String, default: undefined },
  placeholder: { type: String, default: "选择模型" },
  disabled: { type: Boolean, default: false },
  searchable: { type: Boolean, default: false },
  className: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue", "change"]);

const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const rootRef = ref(null);
const triggerRef = ref(null);
const searchRef = ref(null);
const listRef = ref(null);
const open = ref(false);
const query = ref("");
const activeIndex = ref(-1);
const innerValue = ref(props.defaultValue);

const isControlled = computed(() => props.modelValue !== undefined);
const currentValue = computed(() => (isControlled.value ? props.modelValue : innerValue.value));
const selected = computed(
  () => props.models.find((model) => model.id === currentValue.value) || null
);
const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase();
  return props.models
    .map((model, index) => ({ model, index }))
    .filter(({ model }) => {
      if (!props.searchable || !needle) return true;
      const haystack = [model.id, model.name, model.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
});
const listId = `${baseId}-listbox`;

function onDocumentPointerDown(event) {
  if (rootRef.value && !rootRef.value.contains(event.target)) {
    open.value = false;
    activeIndex.value = -1;
  }
}

watch(open, async (isOpen) => {
  if (!isOpen) {
    document.removeEventListener("mousedown", onDocumentPointerDown);
    activeIndex.value = -1;
    return;
  }
  document.addEventListener("mousedown", onDocumentPointerDown);
  const position = filtered.value.findIndex(({ model }) => model.id === currentValue.value);
  activeIndex.value = position >= 0 ? position : 0;
  await nextTick();
  if (props.searchable) searchRef.value?.focus();
  else listRef.value?.focus();
});

onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDocumentPointerDown);
});

function openMenu() {
  if (props.disabled) return;
  query.value = "";
  open.value = true;
}

function closeMenu() {
  open.value = false;
  activeIndex.value = -1;
}

function pick(model, index) {
  if (model.disabled) return;
  if (!isControlled.value) innerValue.value = model.id;
  emit("update:modelValue", model.id);
  emit("change", model, index);
  closeMenu();
  triggerRef.current?.focus();
}

function moveActive(delta) {
  const list = filtered.value;
  if (!list.length) return;
  let next = activeIndex.value;
  for (let step = 0; step < list.length; step += 1) {
    next = (next + delta + list.length) % list.length;
    if (!list[next].model.disabled) {
      activeIndex.value = next;
      return;
    }
  }
}

function edgeActive(position) {
  const list = filtered.value;
  if (!list.length) return;
  if (position === "first") {
    const first = list.findIndex(({ model }) => !model.disabled);
    if (first >= 0) activeIndex.value = first;
    return;
  }
  for (let index = list.length - 1; index >= 0; index -= 1) {
    if (!list[index].model.disabled) {
      activeIndex.value = index;
      return;
    }
  }
}

function handleKeyDown(event) {
  if (event.key === "Escape") {
    if (open.value) {
      event.preventDefault();
      closeMenu();
      triggerRef.current?.focus();
    }
    return;
  }
  if (!open.value) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openMenu();
    }
    return;
  }
  if (event.target === triggerRef.value && (event.key === "Enter" || event.key === " ")) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    moveActive(1);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    moveActive(-1);
  } else if (event.key === "Home") {
    event.preventDefault();
    edgeActive("first");
  } else if (event.key === "End") {
    event.preventDefault();
    edgeActive("last");
  } else if (event.key === "Enter" || event.key === " ") {
    const entry = filtered.value[activeIndex.value];
    if (entry) {
      event.preventDefault();
      pick(entry.model, entry.index);
    }
  } else if (event.key === "Tab") {
    closeMenu();
  }
}
</script>

<template>
  <div
    :class="['wui-model-selector', open && 'wui-model-selector--open', className]"
    ref="rootRef"
    @keydown="handleKeyDown"
    v-bind="$attrs"
  >
    <button
      ref="triggerRef"
      type="button"
      class="wui-model-selector__trigger"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="listId"
      :disabled="disabled"
      @click="open ? closeMenu() : openMenu()"
    >
      <span :class="selected ? 'wui-model-selector__value' : 'wui-model-selector__placeholder'">
        {{ selected ? selected.name : placeholder }}
      </span>
      <span class="wui-model-selector__caret" aria-hidden="true" />
    </button>
    <template v-if="open">
      <input
        v-if="searchable"
        ref="searchRef"
        type="text"
        class="wui-model-selector__search"
        placeholder="搜索模型"
        aria-label="搜索模型"
        :aria-controls="listId"
        :value="query"
        @input="query = $event.target.value; activeIndex = 0"
      />
      <ul
        ref="listRef"
        :id="listId"
        class="wui-model-selector__menu"
        role="listbox"
        tabindex="-1"
        :aria-activedescendant="activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined"
      >
        <li v-if="filtered.length === 0" class="wui-model-selector__empty" role="presentation">
          无匹配模型
        </li>
        <li
          v-for="({ model, index }, position) in filtered"
          :key="String(model.id)"
          :id="`${listId}-option-${position}`"
          role="option"
          :aria-selected="model.id === currentValue"
          :aria-disabled="model.disabled ? 'true' : undefined"
          :class="[
            'wui-model-selector__option',
            position === activeIndex && 'wui-model-selector__option--active',
            model.id === currentValue && 'wui-model-selector__option--selected',
            model.disabled && 'wui-model-selector__option--disabled',
          ]"
          @click="pick(model, index)"
        >
          <span class="wui-model-selector__option-head">
            <span class="wui-model-selector__option-name">{{ model.name }}</span>
            <span v-if="model.badge" class="wui-model-selector__option-badge">{{ model.badge }}</span>
          </span>
          <span v-if="model.description" class="wui-model-selector__option-description">
            {{ model.description }}
          </span>
        </li>
      </ul>
    </template>
  </div>
</template>
