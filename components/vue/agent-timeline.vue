<script setup>
import { computed, ref, useId } from "vue";
import "../css/agent-timeline.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · AgentTimeline — Agent 步骤时间线。
 * steps 由外部持有；activeId 高亮当前步骤（受控）；step-click 事件只在提供时绑定到标题按钮。
 * collapsible 为真时，每个步骤的 detail 由内部展开状态控制。
 * 无障碍：列表使用 ol/li 语义，当前项 aria-current="step"；详情折叠用真实 button + aria-expanded/aria-controls。
 */
const props = defineProps({
  steps: { type: Array, default: () => [] },
  activeId: { type: [String, Number], default: undefined },
  collapsible: { type: Boolean, default: false },
  className: { type: String, default: "" },
});
const emit = defineEmits(["step-click"]);

const STATUS_LABELS = {
  pending: "待执行",
  running: "执行中",
  done: "已完成",
  failed: "失败",
  skipped: "已跳过",
};

const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const expandedIds = ref([]);

function statusOf(step) {
  return Object.prototype.hasOwnProperty.call(STATUS_LABELS, step.status) ? step.status : "pending";
}

function formatDuration(ms) {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms < 0) return "";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function isOpen(key) {
  return expandedIds.value.includes(key);
}

function toggleStep(key) {
  expandedIds.value = isOpen(key)
    ? expandedIds.value.filter((item) => item !== key)
    : [...expandedIds.value, key];
}

function stepClick(step, index) {
  emit("step-click", step, index);
}

const detailId = (index) => `${baseId}-detail-${index}`;
const isActive = (step) => props.activeId !== undefined && String(props.activeId) === String(step.id);
</script>

<template>
  <ol :class="['wui-agent-timeline', className]" v-bind="$attrs">
    <li
      v-for="(step, index) in steps"
      :key="String(step.id)"
      :class="[
        'wui-agent-timeline__step',
        `wui-agent-timeline__step--${statusOf(step)}`,
        isActive(step) && 'wui-agent-timeline__step--active',
      ]"
      :aria-current="isActive(step) ? 'step' : undefined"
    >
      <span
        :class="['wui-agent-timeline__marker', `wui-agent-timeline__marker--${statusOf(step)}`]"
        aria-hidden="true"
      />
      <div class="wui-agent-timeline__body">
        <div class="wui-agent-timeline__head">
          <button
            type="button"
            class="wui-agent-timeline__title"
            @click="stepClick(step, index)"
          >
            {{ step.title }}
          </button>
          <span class="wui-agent-timeline__status">{{ STATUS_LABELS[statusOf(step)] }}</span>
          <span v-if="formatDuration(step.duration)" class="wui-agent-timeline__duration">
            {{ formatDuration(step.duration) }}
          </span>
        </div>
        <template v-if="collapsible && step.detail">
          <button
            type="button"
            class="wui-agent-timeline__toggle"
            :aria-expanded="isOpen(String(step.id))"
            :aria-controls="detailId(index)"
            @click="toggleStep(String(step.id))"
          >
            {{ isOpen(String(step.id)) ? "收起详情" : "展开详情" }}
          </button>
          <div
            :id="detailId(index)"
            class="wui-agent-timeline__detail"
            :hidden="!isOpen(String(step.id))"
          >
            {{ step.detail }}
          </div>
        </template>
        <div v-else-if="step.detail" class="wui-agent-timeline__detail">{{ step.detail }}</div>
      </div>
    </li>
  </ol>
</template>
