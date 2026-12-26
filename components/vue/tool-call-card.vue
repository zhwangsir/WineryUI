<script setup>
import { computed, ref, useId } from "vue";
import "../css/tool-call-card.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · ToolCallCard — Agent 工具调用卡。
 * 受控用 expanded + toggle 事件，非受控用 defaultExpanded；toggle 只在用户操作时触发。
 * 无障碍：头部是真实 button（aria-expanded / aria-controls），正文区折叠时用 hidden 隐藏。
 * 安全：参数与结果序列化为文本节点渲染，不使用 v-html。
 */
const props = defineProps({
  name: { type: String, default: "" },
  args: { type: [Object, String], default: undefined },
  status: { type: String, default: "pending" },
  result: { type: null, default: undefined },
  error: { type: [String, Error], default: undefined },
  defaultExpanded: { type: Boolean, default: false },
  expanded: { type: Boolean, default: undefined },
  className: { type: String, default: "" },
});
const emit = defineEmits(["toggle"]);

const STATUS_LABELS = {
  pending: "待执行",
  running: "执行中",
  success: "成功",
  error: "失败",
};

const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const innerExpanded = ref(Boolean(props.defaultExpanded));
const isControlled = computed(() => props.expanded !== undefined);
const expanded = computed(() => (isControlled.value ? props.expanded : innerExpanded.value));
const bodyId = `${baseId}-body`;

const resolvedStatus = computed(() =>
  Object.prototype.hasOwnProperty.call(STATUS_LABELS, props.status) ? props.status : "pending"
);
const statusLabel = computed(() => STATUS_LABELS[resolvedStatus.value]);

function toJsonText(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

const argsText = computed(() => toJsonText(props.args));
const resultText = computed(() => toJsonText(props.result));
const errorText = computed(() => {
  if (props.error === undefined || props.error === null) return "";
  return typeof props.error === "string" ? props.error : String(props.error);
});

function toggle() {
  const next = !expanded.value;
  if (!isControlled.value) innerExpanded.value = next;
  emit("toggle", next);
}
</script>

<template>
  <div
    :class="[
      'wui-tool-call-card',
      `wui-tool-call-card--${resolvedStatus}`,
      expanded && 'wui-tool-call-card--expanded',
      className,
    ]"
    v-bind="$attrs"
  >
    <button
      type="button"
      class="wui-tool-call-card__toggle"
      :aria-expanded="expanded"
      :aria-controls="bodyId"
      @click="toggle"
    >
      <span class="wui-tool-call-card__name">{{ name }}</span>
      <span class="wui-tool-call-card__status">
        <span class="wui-tool-call-card__dot" aria-hidden="true" />
        {{ statusLabel }}
      </span>
      <span class="wui-tool-call-card__caret" aria-hidden="true" />
    </button>
    <div :id="bodyId" class="wui-tool-call-card__body" :hidden="!expanded">
      <div v-if="argsText" class="wui-tool-call-card__section">
        <span class="wui-tool-call-card__section-label">参数</span>
        <pre class="wui-tool-call-card__code">{{ argsText }}</pre>
      </div>
      <div v-if="resultText" class="wui-tool-call-card__section">
        <span class="wui-tool-call-card__section-label">结果</span>
        <pre class="wui-tool-call-card__code">{{ resultText }}</pre>
      </div>
      <div v-if="errorText" class="wui-tool-call-card__section">
        <span class="wui-tool-call-card__section-label">错误</span>
        <p class="wui-tool-call-card__error">{{ errorText }}</p>
      </div>
    </div>
  </div>
</template>
