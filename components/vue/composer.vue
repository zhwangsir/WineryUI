<script setup>
import { computed, onMounted, ref, useSlots, watch } from "vue";
import "../css/composer.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · Composer — 提示词输入区（Vue 版）。
 * 受控：传 `value` 时由父级持有内容，组件发出 `update:modelValue` 与 `change`（字符串）。
 * 不传 `value` 时组件自持（`defaultValue` 初始化）。
 * Enter 发送，Shift+Enter 换行；`loading` 时把发送按钮换成停止按钮。
 */
const props = defineProps({
  value: { type: String, default: undefined },
  defaultValue: { type: String, default: "" },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  maxLength: { type: Number, default: undefined },
  placeholder: { type: String, default: "输入消息…" },
  rows: { type: Number, default: 1 },
  sendLabel: { type: String, default: "发送" },
  stopLabel: { type: String, default: "停止" },
  ariaLabel: { type: String, default: "消息输入框" }
});

const emit = defineEmits(["update:modelValue", "change", "send", "stop"]);

const slots = useSlots();
const input = ref(null);
const inner = ref(props.defaultValue);
const controlled = computed(() => props.value !== undefined);
const text = computed(() => (controlled.value ? props.value : inner.value));

function resize() {
  const element = input.value;
  if (!element) return;
  element.style.height = "auto";
  element.style.height = element.scrollHeight + "px";
}

watch(text, resize);
onMounted(resize);

function applyValue(next) {
  if (!controlled.value) inner.value = next;
  emit("update:modelValue", next);
  emit("change", next);
}

function submit() {
  if (props.disabled || props.loading) return;
  const trimmed = String(text.value ?? "").trim();
  if (!trimmed) return;
  emit("send", trimmed);
  applyValue("");
}

function handleInput(event) {
  applyValue(event.target.value);
}

function handleKeyDown(event) {
  if (event.key !== "Enter") return;
  if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  submit();
}
</script>

<template>
  <div class="wui-composer" :class="{ 'wui-composer--disabled': disabled }" v-bind="$attrs">
    <div v-if="slots.attachments" class="wui-composer__attachments">
      <slot name="attachments" />
    </div>
    <textarea
      ref="input"
      class="wui-composer__input"
      :rows="rows"
      :value="text ?? ''"
      :placeholder="placeholder"
      :disabled="disabled"
      :maxlength="maxLength"
      :aria-label="ariaLabel"
      @input="handleInput"
      @keydown="handleKeyDown"
    />
    <div class="wui-composer__footer">
      <div class="wui-composer__hint"><slot name="footer" /></div>
      <div class="wui-composer__actions">
        <button v-if="loading" type="button" class="wui-composer__stop" @click="emit('stop')">
          {{ stopLabel }}
        </button>
        <button v-else type="button" class="wui-composer__send" :disabled="disabled" @click="submit">
          {{ sendLabel }}
        </button>
      </div>
    </div>
  </div>
</template>
