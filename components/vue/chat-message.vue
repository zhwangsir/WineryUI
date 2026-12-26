<script setup>
import { computed, useSlots } from "vue";
import "../css/chat-message.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · ChatMessage — 角色气泡（Vue 版）。
 * 无内部状态：状态由 `status` 属性呈现，操作区由 `actions` 插槽提供。
 */
const props = defineProps({
  role: { type: String, default: "assistant" },
  avatar: { type: String, default: "" },
  name: { type: String, default: "" },
  timestamp: { type: [String, Number, Date], default: "" },
  status: { type: String, default: "" },
  variant: { type: String, default: "bubble" }
});

const slots = useSlots();
const STATUS_LABEL = { sending: "发送中", sent: "已发送", error: "发送失败" };

const statusText = computed(() => (props.status ? (STATUS_LABEL[props.status] ?? props.status) : ""));

function formatTimestamp(value) {
  if (value instanceof Date) return value.toLocaleTimeString();
  return String(value);
}
</script>

<template>
  <article
    class="wui-chat-message"
    :class="[`wui-chat-message--${role}`, `wui-chat-message--${variant}`]"
    :data-role="role"
    v-bind="$attrs"
  >
    <div v-if="slots.avatar || avatar" class="wui-chat-message__avatar">
      <slot name="avatar">{{ avatar }}</slot>
    </div>
    <div class="wui-chat-message__body">
      <header v-if="name || timestamp" class="wui-chat-message__header">
        <span v-if="name" class="wui-chat-message__name">{{ name }}</span>
        <span v-if="timestamp" class="wui-chat-message__timestamp">{{ formatTimestamp(timestamp) }}</span>
      </header>
      <div class="wui-chat-message__content"><slot /></div>
      <span
        v-if="status"
        class="wui-chat-message__status"
        :class="`wui-chat-message__status--${status}`"
        role="status"
        :aria-label="statusText"
      >
        {{ statusText }}
      </span>
      <div v-if="slots.actions" class="wui-chat-message__actions">
        <slot name="actions" />
      </div>
    </div>
  </article>
</template>
