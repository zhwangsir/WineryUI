<template>
  <div v-bind="$attrs" :class="['wui-transfer', className]" :style="style">
    <!-- Source list -->
    <div className="wui-transfer__list">
      <div className="wui-transfer__header">
        <span>{{ leftTitle }}</span>
        <span className="wui-transfer__count">{{ leftSelected.length }}/{{ sourceItems.length }}</span>
      </div>
      <input
        v-model="leftSearch"
        class="wui-transfer__search"
        type="text"
        placeholder="搜索"
        :aria-label="'搜索' + leftTitle"
        :disabled="disabled"
      />
      <ul className="wui-transfer__items" role="group" :aria-label="leftTitle">
        <li v-if="!filteredSource.length" class="wui-transfer__empty">暂无数据</li>
        <template v-else>
          <li
            v-for="item in filteredSource"
            :key="item.key"
            :class="[
              'wui-transfer__item',
              (item.disabled || disabled) && 'wui-transfer__item--disabled',
              leftSelected.includes(item.key) && 'wui-transfer__item--selected',
            ]"
            @click="onRowClick($event, item, 'left')"
          >
            <input
              type="checkbox"
              :checked="leftSelected.includes(item.key)"
              :disabled="item.disabled || disabled"
              :aria-label="String(item.title ?? item.key)"
              @click.stop
              @change="toggleLeft(item.key)"
            />
            <span>{{ item.title }}</span>
          </li>
        </template>
      </ul>
    </div>
    <!-- Operations -->
    <div className="wui-transfer__operations">
      <button
        type="button"
        class="wui-transfer__btn"
        :disabled="!leftSelected.length || disabled"
        aria-label="移到右侧"
        @click="handleMoveRight"
      >
        →
      </button>
      <button
        type="button"
        class="wui-transfer__btn"
        :disabled="!rightSelected.length || disabled"
        aria-label="移到左侧"
        @click="handleMoveLeft"
      >
        ←
      </button>
    </div>
    <!-- Target list -->
    <div className="wui-transfer__list">
      <div className="wui-transfer__header">
        <span>{{ rightTitle }}</span>
        <span className="wui-transfer__count">{{ rightSelected.length }}/{{ targetItems.length }}</span>
      </div>
      <input
        v-model="rightSearch"
        class="wui-transfer__search"
        type="text"
        placeholder="搜索"
        :aria-label="'搜索' + rightTitle"
        :disabled="disabled"
      />
      <ul className="wui-transfer__items" role="group" :aria-label="rightTitle">
        <li v-if="!filteredTarget.length" class="wui-transfer__empty">暂无数据</li>
        <template v-else>
          <li
            v-for="item in filteredTarget"
            :key="item.key"
            :class="[
              'wui-transfer__item',
              (item.disabled || disabled) && 'wui-transfer__item--disabled',
              rightSelected.includes(item.key) && 'wui-transfer__item--selected',
            ]"
            @click="onRowClick($event, item, 'right')"
          >
            <input
              type="checkbox"
              :checked="rightSelected.includes(item.key)"
              :disabled="item.disabled || disabled"
              :aria-label="String(item.title ?? item.key)"
              @click.stop
              @change="toggleRight(item.key)"
            />
            <span>{{ item.title }}</span>
          </li>
        </template>
      </ul>
    </div>
  </div>
</template>
<script setup>
import { computed, ref } from "vue";
import "../css/transfer.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  dataSource: { type: Array, default: () => [] },
  // targetKeys 为受控通道（等同 React 端 targetKeys）；modelValue 保留为 v-model 兼容别名。
  targetKeys: { type: Array, default: undefined },
  modelValue: { type: Array, default: undefined },
  defaultTargetKeys: { type: Array, default: () => [] },
  titles: { type: Array, default: () => ["Source", "Target"] },
  disabled: { type: Boolean, default: false },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

// 与 React 端 onChange 对齐：change(nextTargetKeys, direction, movedKeys)。
const emit = defineEmits(["update:targetKeys", "update:modelValue", "change"]);

const safeTitles = computed(() => (Array.isArray(props.titles) ? props.titles : []));
const leftTitle = computed(() => safeTitles.value[0] ?? "Source");
const rightTitle = computed(() => safeTitles.value[1] ?? "Target");

const innerTargetKeys = ref(props.defaultTargetKeys);
const leftSelected = ref([]);
const rightSelected = ref([]);
const leftSearch = ref("");
const rightSearch = ref("");

const controlledKeys = computed(() =>
  props.targetKeys !== undefined ? props.targetKeys : props.modelValue
);
const currentTargetKeys = computed(() =>
  controlledKeys.value !== undefined ? controlledKeys.value : innerTargetKeys.value
);

const sourceItems = computed(() => props.dataSource.filter((item) => !currentTargetKeys.value.includes(item.key)));
const targetItems = computed(() => props.dataSource.filter((item) => currentTargetKeys.value.includes(item.key)));

const filteredSource = computed(() =>
  sourceItems.value.filter((item) => String(item.title ?? "").toLowerCase().includes(leftSearch.value.toLowerCase()))
);
const filteredTarget = computed(() =>
  targetItems.value.filter((item) => String(item.title ?? "").toLowerCase().includes(rightSearch.value.toLowerCase()))
);

function commit(nextTargetKeys, direction, movedKeys) {
  if (controlledKeys.value === undefined) innerTargetKeys.value = nextTargetKeys;
  emit("update:targetKeys", nextTargetKeys);
  emit("update:modelValue", nextTargetKeys);
  emit("change", nextTargetKeys, direction, movedKeys);
}

function toggleLeft(key) {
  const index = leftSelected.value.indexOf(key);
  if (index >= 0) leftSelected.value.splice(index, 1);
  else leftSelected.value.push(key);
}

function toggleRight(key) {
  const index = rightSelected.value.indexOf(key);
  if (index >= 0) rightSelected.value.splice(index, 1);
  else rightSelected.value.push(key);
}

function onRowClick(event, item, side) {
  if (event.target instanceof HTMLInputElement) return;
  if (item.disabled || props.disabled) return;
  if (side === "left") toggleLeft(item.key);
  else toggleRight(item.key);
}

function handleMoveRight() {
  const moved = leftSelected.value.filter((key) => !currentTargetKeys.value.includes(key));
  if (!moved.length) return;
  commit([...currentTargetKeys.value, ...moved], "right", moved);
  leftSelected.value = [];
}

function handleMoveLeft() {
  const moved = rightSelected.value.filter((key) => currentTargetKeys.value.includes(key));
  if (!moved.length) return;
  commit(currentTargetKeys.value.filter((key) => !moved.includes(key)), "left", moved);
  rightSelected.value = [];
}
</script>
