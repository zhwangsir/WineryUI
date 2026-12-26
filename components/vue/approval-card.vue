<script setup>
import { computed, ref, useId } from "vue";
import "../css/approval-card.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · ApprovalCard — Agent 审批/接管卡。
 * requireReason 为真时，拒绝按钮在原因为空前禁用，点击拒绝也不会触发 reject 事件。
 * approve / reject 事件收到去除首尾空白后的原因文本；reason-change 跟随输入。
 * status 决定卡片终态（pending / approved / rejected）；终态下不再渲染输入与动作。
 */
const props = defineProps({
  title: { type: String, default: "需要你的确认" },
  description: { type: String, default: "" },
  requireReason: { type: Boolean, default: false },
  status: { type: String, default: "pending" },
  disabled: { type: Boolean, default: false },
  className: { type: String, default: "" },
});
const emit = defineEmits(["approve", "reject", "reason-change"]);

const STATUS_LABELS = {
  pending: "等待处理",
  approved: "已批准",
  rejected: "已拒绝",
};

const reasonId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const reason = ref("");
const resolvedStatus = computed(() =>
  Object.prototype.hasOwnProperty.call(STATUS_LABELS, props.status) ? props.status : "pending"
);
const isPending = computed(() => resolvedStatus.value === "pending");
const trimmed = computed(() => reason.value.trim());
const canApprove = computed(() => !props.disabled);
const canReject = computed(() => !props.disabled && (!props.requireReason || trimmed.value.length > 0));

function handleReasonChange(event) {
  const next = event.target.value;
  reason.value = next;
  emit("reason-change", next);
}

function handleApprove() {
  if (!canApprove.value) return;
  emit("approve", trimmed.value);
}

function handleReject() {
  if (!canReject.value) return;
  emit("reject", trimmed.value);
}
</script>

<template>
  <div
    :class="['wui-approval-card', `wui-approval-card--${resolvedStatus}`, className]"
    v-bind="$attrs"
  >
    <h3 class="wui-approval-card__title">{{ title }}</h3>
    <p v-if="description" class="wui-approval-card__description">{{ description }}</p>
    <template v-if="isPending">
      <div class="wui-approval-card__reason">
        <label class="wui-approval-card__reason-label" :for="reasonId">
          {{ requireReason ? "拒绝原因（必填）" : "备注（可选）" }}
        </label>
        <textarea
          :id="reasonId"
          class="wui-approval-card__textarea"
          :value="reason"
          :disabled="disabled"
          @input="handleReasonChange"
        ></textarea>
        <p v-if="requireReason && !trimmed" class="wui-approval-card__hint">拒绝前需要填写原因</p>
      </div>
      <div class="wui-approval-card__actions">
        <button
          type="button"
          class="wui-approval-card__button wui-approval-card__button--approve"
          :disabled="!canApprove"
          @click="handleApprove"
        >
          批准
        </button>
        <button
          type="button"
          class="wui-approval-card__button wui-approval-card__button--reject"
          :disabled="!canReject"
          @click="handleReject"
        >
          拒绝
        </button>
      </div>
    </template>
    <template v-else>
      <p class="wui-approval-card__status">{{ STATUS_LABELS[resolvedStatus] }}</p>
      <p v-if="trimmed" class="wui-approval-card__description">{{ trimmed }}</p>
    </template>
  </div>
</template>
