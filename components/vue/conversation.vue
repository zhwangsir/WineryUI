<script setup>
import { computed, nextTick, onUpdated, ref, useSlots, watch } from "vue";
import "../css/conversation.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · Conversation — 会话滚动容器（Vue 版）。
 * `messages` 仅用于「内容变化自动跟随」与空态判定；消息本体由默认插槽或 `messages` 数组渲染。
 * 滚动只用容器 scrollTop（不使用 scrollIntoView，保证 jsdom 可测）。
 */
const props = defineProps({
  messages: { type: Array, default: undefined },
  loading: { type: Boolean, default: false },
  empty: { type: String, default: "" },
  autoScroll: { type: Boolean, default: true },
  scrollToBottomLabel: { type: String, default: "回到底部" }
});

const slots = useSlots();
const viewport = ref(null);
const atBottom = ref(true);
const JUMP_THRESHOLD = 24;
let stick = true;

const hasMessages = computed(() => Array.isArray(props.messages) && props.messages.length > 0);
const hasContent = computed(() => hasMessages.value || Boolean(slots.default));

function scheduleAutoScroll() {
  if (!props.autoScroll) return;
  nextTick(() => {
    const element = viewport.value;
    if (!element || !stick) return;
    element.scrollTop = element.scrollHeight;
  });
}

function scrollToBottom() {
  const element = viewport.value;
  if (!element) return;
  element.scrollTop = element.scrollHeight;
  stick = true;
  atBottom.value = true;
}

function handleScroll() {
  const element = viewport.value;
  if (!element) return;
  const distance = element.scrollHeight - element.scrollTop - element.clientHeight;
  const next = distance <= JUMP_THRESHOLD;
  stick = next;
  atBottom.value = next;
}

watch(() => props.messages, scheduleAutoScroll);
onUpdated(scheduleAutoScroll);
</script>

<template>
  <div class="wui-conversation" v-bind="$attrs">
    <div
      ref="viewport"
      class="wui-conversation__viewport"
      role="log"
      aria-live="polite"
      :aria-busy="loading || undefined"
      @scroll="handleScroll"
    >
      <div v-if="hasContent" class="wui-conversation__messages">
        <slot v-if="slots.default" />
        <template v-else>
          <div v-for="(item, index) in messages" :key="index" class="wui-conversation__message">
            <slot name="message" :message="item" :index="index">
              <template v-if="typeof item === 'string' || typeof item === 'number'">{{ item }}</template>
            </slot>
          </div>
        </template>
      </div>
      <div v-else class="wui-conversation__empty">
        <slot name="empty">{{ empty }}</slot>
      </div>
      <div v-if="loading" class="wui-conversation__loading" role="status">加载中…</div>
    </div>
    <button v-if="!atBottom" type="button" class="wui-conversation__jump" @click="scrollToBottom">
      {{ scrollToBottomLabel }}
    </button>
  </div>
</template>
