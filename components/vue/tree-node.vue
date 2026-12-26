<template>
  <div
    v-bind="$attrs"
    :ref="register"
    :class="[
      'wui-tree__node',
      isSelected && 'wui-tree__node--selected',
      isDisabled && 'wui-tree__node--disabled',
    ]"
    role="treeitem"
    :aria-level="level"
    :aria-expanded="hasChildren ? isExpanded : undefined"
    :aria-selected="selectable ? isSelected : undefined"
    :aria-checked="checkable ? (isIndeterminate ? 'mixed' : isChecked) : undefined"
    :aria-disabled="isDisabled || undefined"
    :tabindex="isFocused ? 0 : -1"
    @focus="onFocus"
    @keydown="onKeyDown"
  >
    <div class="wui-tree__node-content" @click="onSelect">
      <span
        :class="['wui-tree__switcher', !hasChildren && 'wui-tree__switcher--leaf']"
        aria-hidden="true"
        @click.stop="onExpand"
      >
        {{ hasChildren ? (isExpanded ? '▼' : '▶') : '' }}
      </span>
      <input
        v-if="checkable"
        ref="checkboxRef"
        type="checkbox"
        class="wui-tree__checkbox"
        :checked="isChecked"
        :disabled="isDisabled"
        tabindex="-1"
        @click.stop
        @change="onCheck"
      />
      <span class="wui-tree__title">{{ node.title }}</span>
    </div>
    <div v-if="hasChildren && isExpanded" class="wui-tree__children" role="group">
      <tree-node
        v-for="child in node.children"
        :key="child.key"
        :node="child"
        :level="level + 1"
        :checkable="checkable"
        :selectable="selectable"
        :checked-keys="checkedKeys"
        :selected-keys="selectedKeys"
        :expanded-keys="expandedKeys"
        :disabled="disabled"
      />
    </div>
  </div>
</template>
<script setup>
import { computed, inject, onMounted, ref, watch } from "vue";

defineOptions({ inheritAttrs: false, name: "WuiTreeNode" });

// 内部节点：由 WuiTree 通过 provide/inject 提供导航与状态，单独使用不会自行改变父级状态。
const props = defineProps({
  node: { type: Object, required: true },
  level: { type: Number, default: 1 },
  checkable: { type: Boolean, default: false },
  selectable: { type: Boolean, default: true },
  checkedKeys: { type: Array, default: () => [] },
  selectedKeys: { type: Array, default: () => [] },
  expandedKeys: { type: Array, default: () => [] },
  disabled: { type: Boolean, default: false },
});

const nav = inject("wui-tree-nav", null);

const hasChildren = computed(() => Array.isArray(props.node.children) && props.node.children.length > 0);
const isExpanded = computed(() => props.expandedKeys.includes(props.node.key));
const isChecked = computed(() => props.checkedKeys.includes(props.node.key));
const isIndeterminate = computed(
  () => props.checkable && !!nav?.halfCheckedKeys?.has(props.node.key)
);
const isSelected = computed(() => props.selectedKeys.includes(props.node.key));
const isDisabled = computed(() => props.disabled || props.node.disabled);
const isFocused = computed(() => nav?.activeKey === props.node.key);

// 半选态落在 checkbox 的 DOM 属性上，indeterminate 没有对应的 HTML 属性。
const checkboxRef = ref(null);

function syncIndeterminate() {
  if (checkboxRef.value) checkboxRef.value.indeterminate = isIndeterminate.value;
}

onMounted(syncIndeterminate);
watch(isIndeterminate, syncIndeterminate);

function register(element) {
  nav?.registerNode(props.node.key, element);
}

function onFocus(event) {
  if (event && event.target !== event.currentTarget) return;
  nav?.setFocusedKey(props.node.key);
}

function onKeyDown(event) {
  if (event.target !== event.currentTarget) return;
  nav?.handleKeyDown(event, props.node);
}

function onExpand() {
  if (!hasChildren.value || isDisabled.value) return;
  nav?.handleExpand(props.node);
}

function onCheck() {
  if (isDisabled.value) return;
  nav?.handleCheck(props.node);
}

function onSelect() {
  if (!props.selectable || isDisabled.value) return;
  nav?.handleSelect(props.node);
}
</script>
