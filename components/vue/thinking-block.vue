<script setup>
import { computed, ref, useId } from "vue";
import "../css/thinking-block.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · ThinkingBlock — Agent 思考折叠块。
 * 受控用 expanded + expanded-change 事件，非受控用 defaultExpanded。
 * 无障碍：标题是真实 button，带 aria-expanded / aria-controls；正文区始终存在，折叠时用 hidden 隐藏。
 */
const props = defineProps({
  content: { type: String, default: "" },
  defaultExpanded: { type: Boolean, default: false },
  expanded: { type: Boolean, default: undefined },
  duration: { type: Number, default: undefined },
  title: { type: String, default: "思考过程" },
  className: { type: String, default: "" },
});
const emit = defineEmits(["expanded-change"]);

const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const innerExpanded = ref(Boolean(props.defaultExpanded));
const isControlled = computed(() => props.expanded !== undefined);
const expanded = computed(() => (isControlled.value ? props.expanded : innerExpanded.value));
const contentId = `${baseId}-content`;

const durationText = computed(() => {
  const ms = props.duration;
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms < 0) return "";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
});

function toggle() {
  const next = !expanded.value;
  if (!isControlled.value) innerExpanded.value = next;
  emit("expanded-change", next);
}
</script>

<template>
  <div
    :class="['wui-thinking-block', expanded && 'wui-thinking-block--expanded', className]"
    v-bind="$attrs"
  >
    <button
      type="button"
      class="wui-thinking-block__toggle"
      :aria-expanded="expanded"
      :aria-controls="contentId"
      @click="toggle"
    >
      <span class="wui-thinking-block__caret" aria-hidden="true" />
      <span class="wui-thinking-block__label">{{ title }}</span>
      <span v-if="durationText" class="wui-thinking-block__duration">{{ durationText }}</span>
    </button>
    <div :id="contentId" class="wui-thinking-block__content" :hidden="!expanded">
      <slot>{{ content }}</slot>
    </div>
  </div>
</template>
