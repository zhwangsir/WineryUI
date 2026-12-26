<script setup>
import { ref, watch, onBeforeUnmount, nextTick, useId } from "vue";
import "../css/modal.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  open: Boolean,
  title: String,
  footer: { type: [String, Object, Array], default: undefined },
});
const emit = defineEmits(["dismiss"]);
const dialogRef = ref(null);
const titleId = `wui-modal-title-${useId()}`;
let stopFocus = null;

function isAvailable(element, dialog) {
  if (element.matches(":disabled") || element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
  for (let node = element; node; node = node.parentElement) {
    const style = node.ownerDocument.defaultView.getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse") return false;
    if (node === dialog) break;
  }
  return true;
}

function tabbableElements(dialog) {
  return Array.from(dialog.querySelectorAll('button, a[href], area[href], input, select, textarea, summary, [tabindex], [contenteditable="true"], audio[controls], video[controls]'))
    .filter((element) => element.tabIndex >= 0 && isAvailable(element, dialog))
    .sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity));
}

watch(() => props.open, (open, _previous, onCleanup) => {
  if (!open) return;
  const previouslyFocused = typeof document === "undefined" ? null : document.activeElement;
  let cancelled = false;
  onCleanup(() => {
    cancelled = true;
    stopFocus?.();
    stopFocus = null;
  });
  nextTick(() => {
    const dialog = dialogRef.value;
    if (cancelled || !props.open || !dialog?.isConnected) return;
    const doc = dialog.ownerDocument;
    const isTopDialog = () => {
      const dialogs = doc.querySelectorAll('[data-wui-modal-open="true"]');
      return dialogs[dialogs.length - 1] === dialog;
    };
    const focusFirst = () => (tabbableElements(dialog)[0] || dialog).focus();
    if (isTopDialog() && !dialog.contains(doc.activeElement)) focusFirst();

    const onKeydown = (event) => {
      if (event.defaultPrevented || !isTopDialog()) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        emit("dismiss");
      } else if (event.key === "Tab") {
        const items = tabbableElements(dialog);
        const first = items[0];
        const last = items[items.length - 1];
        const current = doc.activeElement;
        if (!items.length) {
          event.preventDefault();
          dialog.focus();
        } else if (!items.includes(current) || (event.shiftKey ? current === first : current === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    };
    const onFocusIn = (event) => {
      if (isTopDialog() && !dialog.contains(event.target)) focusFirst();
    };
    doc.addEventListener("keydown", onKeydown);
    doc.addEventListener("focusin", onFocusIn);
    stopFocus = () => {
      doc.removeEventListener("keydown", onKeydown);
      doc.removeEventListener("focusin", onFocusIn);
      if ((dialog.contains(doc.activeElement) || doc.activeElement === doc.body) &&
          previouslyFocused?.isConnected && !dialog.contains(previouslyFocused) &&
          typeof previouslyFocused.focus === "function" && isAvailable(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  });
}, { immediate: true, flush: "post" });

onBeforeUnmount(() => {
  stopFocus?.();
  stopFocus = null;
});
</script>

<template>
  <div v-if="open" class="wui-modal" @click="emit('dismiss')" v-bind="$attrs">
    <div
      ref="dialogRef"
      class="wui-modal__dialog"
      data-wui-modal-open="true"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="title ? titleId : undefined"
      :aria-label="title ? undefined : '对话框'"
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
