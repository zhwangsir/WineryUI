<template>
  <div v-bind="$attrs" :class="rootClass" :style="style" role="tree" aria-multiselectable="true">
    <tree-node
      v-for="node in treeData"
      :key="node.key"
      :node="node"
      :level="1"
      :checkable="checkable"
      :selectable="selectable"
      :checked-keys="checkedKeys"
      :selected-keys="selectedKeys"
      :expanded-keys="expandedKeys"
      :disabled="disabled"
    />
  </div>
</template>
<script setup>
import { computed, provide, ref, watch } from "vue";
import TreeNode from "./tree-node.vue";
import "../css/tree.css";

defineOptions({ inheritAttrs: false, name: "WuiTree" });

const props = defineProps({
  treeData: { type: Array, default: () => [] },
  checkable: { type: Boolean, default: false },
  selectable: { type: Boolean, default: true },
  checkedKeys: { type: Array, default: undefined },
  defaultCheckedKeys: { type: Array, default: () => [] },
  selectedKeys: { type: Array, default: undefined },
  defaultSelectedKeys: { type: Array, default: () => [] },
  expandedKeys: { type: Array, default: undefined },
  defaultExpandedKeys: { type: Array, default: () => [] },
  defaultExpandAll: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  blockNode: { type: Boolean, default: false },
  showLine: { type: Boolean, default: false },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

// 与 React 端 onCheck/onSelect/onExpand 对齐：check(keys, info) / select(keys, info) / expand(keys)。
const emit = defineEmits(["check", "select", "expand"]);

function collectKeys(treeData) {
  const keys = [];
  const walk = (nodes) => {
    for (const node of nodes) {
      keys.push(node.key);
      if (node.children) walk(node.children);
    }
  };
  walk(treeData);
  return keys;
}

function flattenVisible(treeData, expandedKeys) {
  const nodes = [];
  const walk = (list, level) => {
    for (const node of list) {
      nodes.push({ node, level });
      if (node.children && node.children.length && expandedKeys.includes(node.key)) {
        walk(node.children, level + 1);
      }
    }
  };
  walk(treeData, 1);
  return nodes;
}

// 后代节点的 key（不含自身），用于勾选级联与半选态推导。
function collectDescendantKeys(node) {
  const keys = [];
  const walk = (nodes) => {
    for (const child of nodes) {
      keys.push(child.key);
      if (child.children && child.children.length) walk(child.children);
    }
  };
  if (node.children && node.children.length) walk(node.children);
  return keys;
}

// 勾选级联只作用于可用后代：disabled 节点及其子树保持原状态。
function collectEnabledDescendantKeys(node) {
  const keys = [];
  const walk = (nodes) => {
    for (const child of nodes) {
      if (child.disabled) continue;
      keys.push(child.key);
      if (child.children && child.children.length) walk(child.children);
    }
  };
  if (node.children && node.children.length) walk(node.children);
  return keys;
}

// 半选（indeterminate）节点：后代被部分勾选，或某个子节点本身处于半选状态。
function computeHalfCheckedKeys(treeData, checkedKeys) {
  const half = new Set();
  const checked = new Set(checkedKeys);
  const walk = (nodes) => {
    for (const node of nodes) {
      const children = node.children || [];
      if (!children.length) continue;
      const descendants = collectDescendantKeys(node);
      const checkedCount = descendants.reduce(
        (count, key) => (checked.has(key) ? count + 1 : count),
        0
      );
      if (checkedCount > 0 && checkedCount < descendants.length) half.add(node.key);
      if (children.some((child) => half.has(child.key))) half.add(node.key);
      walk(children);
    }
  };
  walk(treeData);
  return half;
}

function buildParentMap(treeData) {
  const parents = new Map();
  const walk = (list, parentKey) => {
    for (const node of list) {
      if (parentKey !== undefined) parents.set(node.key, parentKey);
      if (node.children) walk(node.children, node.key);
    }
  };
  walk(treeData, undefined);
  return parents;
}

const innerChecked = ref(props.defaultCheckedKeys);
const innerSelected = ref(props.defaultSelectedKeys);
const innerExpanded = ref(
  props.defaultExpandAll ? collectKeys(props.treeData) : props.defaultExpandedKeys
);
const focusedKey = ref(null);
const nodeRefs = new Map();

const isControlled = (keys) => keys !== undefined && keys !== null;
const checkedKeys = computed(() => (isControlled(props.checkedKeys) ? props.checkedKeys : innerChecked.value));
const selectedKeys = computed(() => (isControlled(props.selectedKeys) ? props.selectedKeys : innerSelected.value));
const expandedKeys = computed(() => (isControlled(props.expandedKeys) ? props.expandedKeys : innerExpanded.value));

const visibleNodes = computed(() => flattenVisible(props.treeData, expandedKeys.value));
const parentMap = computed(() => buildParentMap(props.treeData));
const halfCheckedKeys = computed(() => computeHalfCheckedKeys(props.treeData, checkedKeys.value));
const activeKey = computed(() =>
  focusedKey.value !== null && visibleNodes.value.some((entry) => entry.node.key === focusedKey.value)
    ? focusedKey.value
    : visibleNodes.value[0]?.node.key ?? null
);

const rootClass = computed(() =>
  [
    "wui-tree",
    props.showLine && "wui-tree--show-line",
    props.blockNode && "wui-tree--block",
    props.className,
  ].filter(Boolean).join(" ")
);

function handleCheck(node) {
  if (props.disabled || node.disabled) return;
  const isChecked = checkedKeys.value.includes(node.key);
  // 勾选/取消父节点级联到可用后代；disabled 的后代保持原状态，用户无法操作它们。
  const targets = [node.key, ...collectEnabledDescendantKeys(node)];
  const next = [...checkedKeys.value];
  for (const key of targets) {
    const index = next.indexOf(key);
    if (isChecked) {
      if (index !== -1) next.splice(index, 1);
    } else if (index === -1) {
      next.push(key);
    }
  }
  if (!isControlled(props.checkedKeys)) innerChecked.value = next;
  emit("check", next, { node, checked: !isChecked });
}

function handleSelect(node) {
  if (!props.selectable || props.disabled || node.disabled) return;
  const isSelected = selectedKeys.value.includes(node.key);
  const next = isSelected
    ? selectedKeys.value.filter((key) => key !== node.key)
    : [...selectedKeys.value, node.key];
  if (!isControlled(props.selectedKeys)) innerSelected.value = next;
  emit("select", next, { node, selected: !isSelected });
}

function handleExpand(node) {
  if (props.disabled || node.disabled) return;
  const isExpanded = expandedKeys.value.includes(node.key);
  const next = isExpanded
    ? expandedKeys.value.filter((key) => key !== node.key)
    : [...expandedKeys.value, node.key];
  if (!isControlled(props.expandedKeys)) innerExpanded.value = next;
  emit("expand", next);
}

function focusNode(key) {
  focusedKey.value = key;
  nodeRefs.get(key)?.focus();
}

function registerNode(key, element) {
  if (element) nodeRefs.set(key, element);
  else nodeRefs.delete(key);
}

function handleKeyDown(event, node) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target !== event.currentTarget) return;
  const index = visibleNodes.value.findIndex((entry) => entry.node.key === node.key);
  if (index === -1) return;
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  const expanded = expandedKeys.value.includes(node.key);
  let targetKey = null;
  switch (event.key) {
    case "ArrowDown":
      targetKey = visibleNodes.value[index + 1]?.node.key ?? null;
      break;
    case "ArrowUp":
      targetKey = visibleNodes.value[index - 1]?.node.key ?? null;
      break;
    case "Home":
      targetKey = visibleNodes.value[0]?.node.key ?? null;
      break;
    case "End":
      targetKey = visibleNodes.value[visibleNodes.value.length - 1]?.node.key ?? null;
      break;
    case "ArrowRight":
      if (hasChildren && !expanded) {
        event.preventDefault();
        handleExpand(node);
        return;
      }
      if (hasChildren && expanded) targetKey = visibleNodes.value[index + 1]?.node.key ?? null;
      break;
    case "ArrowLeft":
      if (hasChildren && expanded) {
        event.preventDefault();
        handleExpand(node);
        return;
      }
      targetKey = parentMap.value.get(node.key) ?? null;
      break;
    case "Enter":
      event.preventDefault();
      handleSelect(node);
      return;
    case " ":
      event.preventDefault();
      if (props.checkable) handleCheck(node);
      else handleSelect(node);
      return;
    default:
      return;
  }
  if (targetKey !== null) {
    event.preventDefault();
    focusNode(targetKey);
  }
}

// 子节点通过 inject 复用同一份导航与状态，避免逐层透传。
provide("wui-tree-nav", {
  get activeKey() {
    return activeKey.value;
  },
  get halfCheckedKeys() {
    return halfCheckedKeys.value;
  },
  handleCheck,
  handleSelect,
  handleExpand,
  handleKeyDown,
  focusNode,
  registerNode,
  setFocusedKey: (key) => {
    focusedKey.value = key;
  },
});

watch(
  () => props.treeData,
  (treeData) => {
    if (!isControlled(props.expandedKeys) && props.defaultExpandAll) {
      innerExpanded.value = collectKeys(treeData);
    }
  }
);
</script>
