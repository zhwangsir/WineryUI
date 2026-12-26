<script setup>
import { computed } from "vue";
import "../css/message-actions.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · MessageActions — 消息操作条（Vue 版）。
 * `actions` 可以是预设名（copy / regenerate / edit / dislike / branch）或 { name, label?, disabled? } 对象。
 * `action` 事件在点击时触发，参数为 (name, item)。
 */
const props = defineProps({
  actions: { type: Array, default: () => [] },
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  size: { type: String, default: "md" }
});

const emit = defineEmits(["action"]);

const PRESET_ACTIONS = {
  copy: "复制",
  regenerate: "重新生成",
  edit: "编辑",
  dislike: "不喜欢",
  branch: "分支"
};

const items = computed(() =>
  props.actions.map((item, index) => {
    if (typeof item === "string") {
      return { name: item, label: PRESET_ACTIONS[item] ?? item, disabled: false, index };
    }
    const name = item?.name ?? "";
    return {
      name,
      label: item?.label ?? PRESET_ACTIONS[name] ?? name,
      disabled: !!item?.disabled,
      index
    };
  })
);
</script>

<template>
  <div
    class="wui-message-actions"
    :class="`wui-message-actions--${size}`"
    role="group"
    :aria-busy="loading || undefined"
    v-bind="$attrs"
  >
    <button
      v-for="item in items"
      :key="`${item.name}-${item.index}`"
      type="button"
      class="wui-message-actions__item"
      :disabled="disabled || item.disabled"
      :aria-disabled="disabled || item.disabled || undefined"
      @click="emit('action', item.name, item)"
    >
      {{ item.label }}
    </button>
  </div>
</template>
