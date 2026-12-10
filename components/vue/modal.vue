<script setup>
import { ref, watch, onBeforeUnmount, nextTick } from "vue";
import "../css/modal.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  open: Boolean,
  title: String,
  footer: { type: [String, Object, Array], default: undefined },
});

const emit = defineEmits(["dismiss"]);

const dialogRef = ref(null);
let previouslyFocused = null;
let modalIdCounter = 0;
const titleId = `wui-modal-title-${++modalIdCounter}`;

function trapFocus(e) {
  if (e.key === "Tab" && dialogRef.value) {
    const focusables = dialogRef.value.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

function onKeydown(e) {
  if (e.key === "Escape") {
    emit("dismiss");
    return;
  }
  trapFocus(e);
}

watch(() => props.open, (open) => {
  if (open) {
    previouslyFocused = document.activeElement;
    nextTick(() => dialogRef.value?.focus());
    document.addEventListener("keydown", onKeydown);
  } else {
    document.removeEventListener("keydown", onKeydown);
    if (previouslyFocused && typeof previouslyFocused.focus === "function") {
      previouslyFocused.focus();
    }
  }
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <div v-if="open" class="wui-modal" @click="emit('dismiss')" v-bind="$attrs">
    <div
      ref="dialogRef"
      class="wui-modal__dialog"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      tabindex="-1"
      @click.stop
    >
      <div class="wui-modal__head">
        <span :id="titleId" class="wui-modal__title">{{ title }}</span>
        <button type="button" class="wui-modal__close" aria-label="关闭" @click="emit('dismiss')">×</button>
      </div>
      <div v-if="$slots.default" class="wui-modal__body"><slot /></div>
      <div v-if="footer" class="wui-modal__foot">{{ footer }}</div>
      <div v-else-if="$slots.footer" class="wui-modal__foot"><slot name="footer" /></div>
    </div>
  </div>
</template>
