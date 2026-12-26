<script>
import { h } from "vue";

const collectDescendantKeys = (node) => {
  const keys = [];
  const walk = (nodes) => {
    for (const child of nodes) {
      keys.push(child.key);
      if (child.children && child.children.length) walk(child.children);
    }
  };
  if (node.children && node.children.length) walk(node.children);
  return keys;
};

// 半选节点：后代被部分勾选，或某个子节点本身处于半选状态。
const computeHalfCheckedKeys = (treeData, checkedKeys) => {
  const half = [];
  const checked = new Set(checkedKeys);
  const walk = (nodes) => {
    for (const node of nodes) {
      const children = node.children || [];
      if (!children.length) continue;
      const descendants = collectDescendantKeys(node);
      const checkedCount = descendants.reduce((count, key) => (checked.has(key) ? count + 1 : count), 0);
      if (checkedCount > 0 && checkedCount < descendants.length && !half.includes(node.key)) half.push(node.key);
      if (children.some((child) => half.includes(child.key)) && !half.includes(node.key)) half.push(node.key);
      walk(children);
    }
  };
  walk(treeData);
  return half;
};

// 按标题过滤：命中节点及其祖先保留，其余剔除。
const filterTree = (nodes, keyword) => {
  if (!keyword) return nodes;
  const result = [];
  for (const node of nodes) {
    const children = node.children ? filterTree(node.children, keyword) : [];
    const selfMatch = String(node.title ?? "").toLowerCase().includes(keyword);
    if (selfMatch || children.length) {
      result.push({ ...node, children: selfMatch && node.children ? node.children : children });
    }
  }
  return result;
};

// 节点渲染：与 React 版一致，自带节点结构，不复用 components/vue/tree.vue。
export const TreeSelectNode = {
  name: "WuiTreeSelectNode",
  props: {
    node: { type: Object, required: true },
    level: { type: Number, default: 1 },
    multiple: { type: Boolean, default: false },
    checkedKeys: { type: Array, default: () => [] },
    halfCheckedKeys: { type: Array, default: () => [] },
    expandedKeys: { type: Array, default: () => [] },
    searching: { type: Boolean, default: false },
  },
  emits: ["toggle", "check", "select"],
  setup(props, { emit }) {
    return () => {
      const node = props.node;
      const hasChildren = Array.isArray(node.children) && node.children.length > 0;
      const isExpanded = props.expandedKeys.includes(node.key) || props.searching;
      const isChecked = props.checkedKeys.includes(node.key);
      const isHalfChecked = props.halfCheckedKeys.includes(node.key);
      const isSelected = props.checkedKeys.includes(node.key);
      const isDisabled = !!node.disabled;

      const content = h(
        "div",
        {
          class: "wui-tree-select__node-content",
          onClick: () => {
            if (isDisabled) return;
            emit("select", node);
          },
        },
        [
          h(
            "span",
            {
              class: ["wui-tree-select__switcher", hasChildren ? "" : "wui-tree-select__switcher--leaf"]
                .filter(Boolean)
                .join(" "),
              "aria-hidden": hasChildren ? undefined : "true",
              onClick: (event) => {
                if (!hasChildren || isDisabled) return;
                event.stopPropagation();
                emit("toggle", node);
              },
            },
            [hasChildren ? (isExpanded ? "▼" : "▶") : ""]
          ),
          props.multiple
            ? h("input", {
                type: "checkbox",
                class: "wui-tree-select__checkbox",
                checked: isChecked,
                disabled: isDisabled,
                onClick: (event) => event.stopPropagation(),
                onChange: () => {
                  if (isDisabled) return;
                  emit("check", node);
                },
              })
            : null,
          h("span", { class: "wui-tree-select__title" }, node.title),
        ]
      );

      const children = hasChildren && isExpanded
        ? h(
            "div",
            { class: "wui-tree-select__children", role: "group" },
            node.children.map((child) =>
              h(TreeSelectNode, {
                key: child.key,
                node: child,
                level: props.level + 1,
                multiple: props.multiple,
                checkedKeys: props.checkedKeys,
                halfCheckedKeys: props.halfCheckedKeys,
                expandedKeys: props.expandedKeys,
                searching: props.searching,
                onToggle: (target) => emit("toggle", target),
                onCheck: (target) => emit("check", target),
                onSelect: (target) => emit("select", target),
              })
            )
          )
        : null;

      return h(
        "div",
        {
          class: [
            "wui-tree-select__node",
            isSelected ? "wui-tree-select__node--selected" : "",
            isDisabled ? "wui-tree-select__node--disabled" : "",
          ]
            .filter(Boolean)
            .join(" "),
          role: "treeitem",
          "aria-level": props.level,
          "aria-expanded": hasChildren ? isExpanded : undefined,
          "aria-selected": props.multiple ? undefined : isSelected,
          "aria-checked": props.multiple ? (isHalfChecked ? "mixed" : isChecked) : undefined,
          "aria-disabled": isDisabled || undefined,
        },
        [content, children]
      );
    };
  },
};
</script>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import "../css/tree-select.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  modelValue: { type: [String, Array], default: undefined },
  defaultValue: { type: [String, Array], default: undefined },
  multiple: { type: Boolean, default: false },
  treeData: { type: Array, default: () => [] },
  placeholder: { type: String, default: "请选择" },
  allowClear: { type: Boolean, default: true },
  searchable: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  className: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue", "change", "openChange"]);

const open = ref(false);
const inner = ref(props.defaultValue === undefined ? (props.multiple ? [] : null) : props.defaultValue);
const expandedKeys = ref([]);
const keyword = ref("");
const rootRef = ref(null);
const triggerRef = ref(null);

const controlled = computed(() => props.modelValue !== undefined);
const selected = computed(() => (controlled.value ? props.modelValue : inner.value));
const selectedKeys = computed(() => {
  if (selected.value === undefined || selected.value === null) return [];
  return Array.isArray(selected.value) ? selected.value : [selected.value];
});

const searching = computed(() => keyword.value.trim() !== "");
const visibleTree = computed(() => filterTree(props.treeData, keyword.value.trim().toLowerCase()));
const halfCheckedKeys = computed(() => computeHalfCheckedKeys(props.treeData, selectedKeys.value));

function close() {
  open.value = false;
  keyword.value = "";
  emit("openChange", false);
}

function openPanel() {
  if (props.disabled) return;
  open.value = true;
  emit("openChange", true);
}

function commit(nextKeys) {
  const nextValue = props.multiple ? nextKeys : nextKeys[0] ?? null;
  if (!controlled.value) inner.value = nextValue;
  emit("update:modelValue", nextValue);
  emit("change", nextValue, props.multiple ? nextKeys : nextKeys[0] ?? null);
}

function toggleExpand(node) {
  expandedKeys.value = expandedKeys.value.includes(node.key)
    ? expandedKeys.value.filter((item) => item !== node.key)
    : [...expandedKeys.value, node.key];
}

function handleCheck(node) {
  if (node.disabled) return;
  const isChecked = selectedKeys.value.includes(node.key);
  const targets = [node.key, ...collectDescendantKeys(node)];
  const next = [...selectedKeys.value];
  for (const key of targets) {
    const index = next.indexOf(key);
    if (isChecked) {
      if (index !== -1) next.splice(index, 1);
    } else if (index === -1) {
      next.push(key);
    }
  }
  commit(next);
}

function handleSelect(node) {
  if (node.disabled) return;
  if (props.multiple) {
    handleCheck(node);
    return;
  }
  commit([node.key]);
}

function clear() {
  const next = props.multiple ? [] : null;
  if (!controlled.value) inner.value = next;
  emit("update:modelValue", next);
  emit("change", next, next);
}

// 单选时展示已选节点标题；多选时展示已选叶子标题。
const label = computed(() => {
  if (!selectedKeys.value.length) return "";
  if (props.multiple) {
    const titles = [];
    const walk = (nodes) => {
      for (const node of nodes) {
        if (selectedKeys.value.includes(node.key) && !node.children?.length) titles.push(node.title);
        if (node.children) walk(node.children);
      }
    };
    walk(props.treeData);
    return titles.join("、");
  }
  let found = "";
  const walk = (nodes) => {
    for (const node of nodes) {
      if (node.key === selectedKeys.value[0]) found = String(node.title ?? "");
      if (node.children) walk(node.children);
    }
  };
  walk(props.treeData);
  return found;
});

function onDocumentPointerDown(event) {
  if (!open.value) return;
  if (rootRef.value && !rootRef.value.contains(event.target)) close();
}

function onDocumentKeyDown(event) {
  if (!open.value || event.key !== "Escape") return;
  close();
  triggerRef.value?.focus();
}

onMounted(() => {
  document.addEventListener("mousedown", onDocumentPointerDown);
  document.addEventListener("keydown", onDocumentKeyDown);
});

onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDocumentPointerDown);
  document.removeEventListener("keydown", onDocumentKeyDown);
});
</script>

<template>
  <div ref="rootRef" v-bind="$attrs" :class="['wui-tree-select', className]">
    <button
      ref="triggerRef"
      type="button"
      :class="['wui-tree-select__trigger', disabled ? 'wui-tree-select__trigger--disabled' : '']"
      :disabled="disabled"
      aria-haspopup="tree"
      :aria-expanded="open"
      @click="open ? close() : openPanel()"
    >
      <span :class="label ? 'wui-tree-select__value' : 'wui-tree-select__placeholder'">
        {{ label || placeholder }}
      </span>
    </button>
    <button
      v-if="allowClear && selectedKeys.length > 0 && !disabled"
      type="button"
      class="wui-tree-select__clear"
      aria-label="清除选择"
      @click="clear"
    >
      ×
    </button>
    <div v-if="open && !disabled" class="wui-tree-select__panel">
      <input
        v-if="searchable"
        type="search"
        class="wui-tree-select__search"
        placeholder="搜索"
        aria-label="搜索节点"
        :value="keyword"
        @input="keyword = $event.target.value"
      />
      <div role="tree" :aria-multiselectable="multiple ? 'true' : undefined">
        <TreeSelectNode
          v-for="node in visibleTree"
          :key="node.key"
          :node="node"
          :level="1"
          :multiple="multiple"
          :checked-keys="selectedKeys"
          :half-checked-keys="halfCheckedKeys"
          :expanded-keys="expandedKeys"
          :searching="searching"
          @toggle="toggleExpand"
          @check="handleCheck"
          @select="handleSelect"
        />
      </div>
    </div>
  </div>
</template>
