<template>
  <div ref="rootRef" :class="['wui-cascader', className]" v-bind="$attrs">
    <input
      :id="inputId"
      type="text"
      readonly
      role="combobox"
      :aria-expanded="open"
      aria-haspopup="listbox"
      :aria-controls="open ? dropdownId : undefined"
      :aria-autocomplete="showSearch ? 'list' : undefined"
      :aria-busy="loading || undefined"
      :class="['wui-cascader__input', !displayValue ? 'wui-cascader__input--placeholder' : '', disabled ? 'wui-cascader__input--disabled' : '']"
      :value="displayValue"
      :placeholder="placeholder"
      :disabled="disabled"
      @click="!disabled && toggle()"
      @keydown="handleInputKeyDown"
    />
    <button v-if="clearable && displayValue && !disabled" type="button" class="wui-cascader__clear" aria-label="清除选择" @click="handleClear">×</button>
    <div v-if="open && !disabled" :id="dropdownId" class="wui-cascader__dropdown" role="dialog" aria-label="级联选择器">
      <div v-if="showSearch" class="wui-cascader__search">
        <input
          ref="searchRef"
          type="text"
          class="wui-cascader__search-input"
          placeholder="搜索..."
          :value="searchKeyword"
          @input="searchKeyword = $event.target.value"
        />
      </div>
      <div v-if="loading" class="wui-cascader__loading" role="status">加载中...</div>
      <div v-else class="wui-cascader__columns">
        <div
          v-for="(column, ci) in columns"
          :key="ci"
          class="wui-cascader__column"
          role="listbox"
          :aria-label="'第' + (ci + 1) + '级'"
          @keydown="handleColumnKeyDown($event, ci, column)"
        >
          <button
            v-for="(option, index) in column"
            :key="option.value"
            type="button"
            role="option"
            :ref="(element) => { optionRefs[ci] = optionRefs[ci] || []; optionRefs[ci][index] = element; }"
            :tabindex="(activeIndexes[ci] ?? 0) === index ? 0 : -1"
            :class="['wui-cascader__option', selectedPath[ci]?.value === option.value ? 'wui-cascader__option--selected' : '', option.disabled ? 'wui-cascader__option--disabled' : '']"
            :aria-selected="selectedPath[ci]?.value === option.value"
            :aria-busy="loadingValues.has(option.value) || undefined"
            :disabled="option.disabled"
            @focus="setActiveIndex(ci, index)"
            @click="!option.disabled && handleSelect(option, ci)"
          >
            <span>{{ option.label }}</span>
            <span v-if="loadingValues.has(option.value)" class="wui-cascader__option-loading" aria-label="加载中" />
            <span v-else-if="option.children?.length || option.isLeaf === false" class="wui-cascader__option-arrow" aria-hidden="true">›</span>
          </button>
          <div v-if="!column.length" class="wui-cascader__empty">无匹配数据</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import "../css/cascader.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  options: { type: Array, default: () => [] },
  modelValue: { type: [String, Number], default: undefined },
  placeholder: { type: String, default: "请选择" },
  disabled: { type: Boolean, default: false },
  showSearch: { type: Boolean, default: false },
  changeOnSelect: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  displayRender: { type: Function, default: (labels) => labels.join(" / ") },
  clearable: { type: Boolean, default: true },
  onLoad: { type: Function, default: null },
  className: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue", "change"]);

const generatedId = useId();
const inputId = `wui-cascader-${generatedId}`;
const dropdownId = `${inputId}-dropdown`;

const open = ref(false);
const searchKeyword = ref("");
const selectedValues = ref(
  props.modelValue === undefined || props.modelValue === null
    ? []
    : findPath(props.options, props.modelValue).map((node) => node.value)
);
const loadingValues = ref(new Set());
const loadedChildren = ref({});
const activeIndexes = ref({});
const rootRef = ref(null);
const searchRef = ref(null);
const optionRefs = {};

const tree = computed(() => mergeLoadedChildren(props.options, loadedChildren.value));

const displayOptions = computed(() => filterOptions(tree.value, searchKeyword.value));

// The selected path is re-derived from the tree so lazily loaded children stay reachable.
const selectedPath = computed(() => {
  const path = [];
  let nodes = tree.value;
  for (const key of selectedValues.value) {
    const node = nodes.find((item) => item.value === key);
    if (!node) break;
    path.push(node);
    nodes = node.children ?? [];
  }
  return path;
});

const columns = computed(() => {
  if (searchKeyword.value) return [displayOptions.value];
  const result = [displayOptions.value];
  for (const node of selectedPath.value) {
    if (!node.children?.length) break;
    result.push(node.children);
  }
  return result;
});

const displayValue = computed(() =>
  selectedPath.value.length ? props.displayRender(selectedPath.value.map((node) => node.label)) : ""
);

function mergeLoadedChildren(nodes, loaded) {
  return nodes.map((node) => {
    const children = loaded[node.value];
    const source = children ?? node.children;
    const next = { ...node };
    if (source?.length) next.children = mergeLoadedChildren(source, loaded);
    return next;
  });
}

function findPath(options, targetValue) {
  const path = [];
  function dfs(nodes, trail) {
    for (const node of nodes) {
      if (node.value === targetValue) {
        path.push(...trail, node);
        return true;
      }
      if (node.children?.length && dfs(node.children, [...trail, node])) return true;
    }
    return false;
  }
  dfs(options, []);
  return path;
}

function filterOptions(options, keyword) {
  if (!keyword) return options;
  // Search flattens every matching node into a single list, like antd's search panel.
  const result = [];
  function dfs(nodes) {
    for (const node of nodes) {
      const matches = node.label.toLowerCase().includes(keyword.toLowerCase());
      const filteredChildren = node.children ? dfs(node.children) : [];
      if (matches || filteredChildren.length > 0) {
        result.push({ ...node, children: filteredChildren.length > 0 ? filteredChildren : node.children });
      }
    }
    return result;
  }
  dfs(options);
  return result;
}

function setActiveIndex(level, index) {
  activeIndexes.value = { ...activeIndexes.value, [level]: index };
}

function handleColumnKeyDown(event, level, column) {
  if (!column.length) return;
  const current = activeIndexes.value[level] ?? 0;
  let next = current;
  if (event.key === "ArrowDown") next = (current + 1) % column.length;
  else if (event.key === "ArrowUp") next = (current - 1 + column.length) % column.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = column.length - 1;
  else return;
  event.preventDefault();
  setActiveIndex(level, next);
  nextTick(() => optionRefs[level]?.[next]?.focus());
}

async function handleSelect(option, level) {
  const newPath = [...selectedPath.value.slice(0, level), option];
  selectedValues.value = newPath.map((node) => node.value);
  const hasChildren = !!option.children?.length;
  const needsLoad = !hasChildren && option.isLeaf === false && !!props.onLoad;
  if (!hasChildren && !needsLoad) {
    emit("update:modelValue", option.value);
    emit("change", option.value, newPath);
    if (!props.changeOnSelect) open.value = false;
    return;
  }
  if (needsLoad && !loadedChildren.value[option.value]) {
    loadingValues.value = new Set([...loadingValues.value, option.value]);
    try {
      const children = await props.onLoad(option);
      if (Array.isArray(children)) {
        loadedChildren.value = { ...loadedChildren.value, [option.value]: children };
      }
    } finally {
      const next = new Set(loadingValues.value);
      next.delete(option.value);
      loadingValues.value = next;
    }
  }
  if (props.changeOnSelect) {
    emit("update:modelValue", option.value);
    emit("change", option.value, newPath);
  }
}

function handleClear() {
  emit("update:modelValue", null);
  emit("change", null, []);
  selectedValues.value = [];
  open.value = false;
}

function toggle() {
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
  if (event.key === "Escape") open.value = false;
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
    selectedValues.value = value === undefined || value === null ? [] : findPath(tree.value, value).map((node) => node.value);
  }
);
</script>
