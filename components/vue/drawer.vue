<script>
// Module-scoped body scroll lock shared by every drawer instance.
let scrollLocks = 0;
let previousOverflow = "";

function lockBodyScroll() {
  if (scrollLocks === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLocks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLocks -= 1;
    if (scrollLocks === 0) {
      document.body.style.overflow = previousOverflow;
      previousOverflow = "";
    }
  };
}
</script>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from "vue";
import "../css/drawer.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  open: Boolean,
  title: String,
  footer: { type: [String, Object, Array], default: undefined },
  placement: { type: String, default: "right" },
  width: { type: [String, Number], default: undefined },
  height: { type: [String, Number], default: undefined },
  closable: { type: Boolean, default: true },
  maskClosable: { type: Boolean, default: true },
  keyboard: { type: Boolean, default: true },
  size: { type: String, default: "default" },
  className: { type: String, default: "" },
});
const emit = defineEmits(["update:open", "close"]);

const PLACEMENTS = ["right", "left", "top", "bottom"];
const panelRef = ref(null);
const titleId = `wui-drawer-title-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
let releaseScrollLock = null;

const placement = computed(() => (PLACEMENTS.includes(props.placement) ? props.placement : "right"));

const panelClass = computed(() => [
  "wui-drawer",
  `wui-drawer--${placement.value}`,
  props.size !== "default" && `wui-drawer--${props.size}`,
  props.className,
]);

const panelStyle = computed(() => {
  const style = {};
  if (props.width !== undefined) {
    style["--wui-drawer-width"] = typeof props.width === "number" ? `${props.width}px` : props.width;
  }
  if (props.height !== undefined) {
    style["--wui-drawer-height"] = typeof props.height === "number" ? `${props.height}px` : props.height;
  }
  return style;
});

function requestClose() {
  emit("update:open", false);
  emit("close");
}

function isAvailable(element, container) {
  if (element.matches(":disabled") || element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
  for (let node = element; node; node = node.parentElement) {
    const style = node.ownerDocument.defaultView.getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse") return false;
    if (node === container) break;
  }
  return true;
}

function tabbableElements(container) {
  return Array.from(
    container.querySelectorAll(
      'button, a[href], area[href], input, select, textarea, summary, [tabindex], [contenteditable="true"], audio[controls], video[controls]'
    )
  )
    .filter((element) => element.tabIndex >= 0 && isAvailable(element, container))
    .sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity));
}

watch(
  () => props.open,
  (open, _previous, onCleanup) => {
    if (!open) return;
    const previouslyFocused = typeof document === "undefined" ? null : document.activeElement;
    const releaseScroll = lockBodyScroll();
    releaseScrollLock = releaseScroll;
    let cancelled = false;
    let stopListeners = null;
    onCleanup(() => {
      cancelled = true;
      stopListeners?.();
      stopListeners = null;
      releaseScroll();
    });
    nextTick(() => {
      const panel = panelRef.value;
      if (cancelled || !props.open || !panel?.isConnected) return;
      const doc = panel.ownerDocument;
      const focusables = () => tabbableElements(panel);
      const focusFirst = () => (focusables()[0] || panel).focus();
      if (!panel.contains(doc.activeElement)) focusFirst();

      const onKeydown = (event) => {
        if (event.defaultPrevented) return;
        if (event.key === "Escape" && props.keyboard) {
          event.preventDefault();
          event.stopPropagation();
          requestClose();
        } else if (event.key === "Tab") {
          const items = focusables();
          const first = items[0];
          const last = items[items.length - 1];
          const active = doc.activeElement;
          if (!items.length) {
            event.preventDefault();
            panel.focus();
          } else if (!items.includes(active) || (event.shiftKey ? active === first : active === last)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          }
        }
      };
      const onFocusin = (event) => {
        if (!panel.contains(event.target)) focusFirst();
      };
      doc.addEventListener("keydown", onKeydown);
      doc.addEventListener("focusin", onFocusin);
      stopListeners = () => {
        doc.removeEventListener("keydown", onKeydown);
        doc.removeEventListener("focusin", onFocusin);
        if (
          (panel.contains(doc.activeElement) || doc.activeElement === doc.body) &&
          previouslyFocused?.isConnected &&
          !panel.contains(previouslyFocused) &&
          typeof previouslyFocused.focus === "function" &&
          isAvailable(previouslyFocused, panel)
        ) {
          previouslyFocused.focus();
        }
      };
    });
  },
  { immediate: true, flush: "post" }
);

onBeforeUnmount(() => {
  releaseScrollLock?.();
  releaseScrollLock = null;
});
</script>

<template>
  <Transition name="wui-drawer-overlay">
    <div
      v-if="open"
      class="wui-drawer__overlay"
      aria-hidden="true"
      @click="maskClosable && requestClose()"
    />
  </Transition>
  <Transition :name="`wui-drawer-${placement}`">
    <div
      v-if="open"
      v-bind="$attrs"
      ref="panelRef"
      :class="panelClass"
      :style="panelStyle"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="title ? titleId : undefined"
      :aria-label="title ? undefined : '抽屉'"
      tabindex="-1"
    >
      <div class="wui-drawer__header">
        <span v-if="title" :id="titleId" class="wui-drawer__title">{{ title }}</span>
        <button
          v-if="closable"
          type="button"
          class="wui-drawer__close"
          aria-label="关闭"
          @click="requestClose()"
        >
          ×
        </button>
      </div>
      <div class="wui-drawer__body">
        <slot />
      </div>
      <div v-if="footer || $slots.footer" class="wui-drawer__footer">
        <slot name="footer">{{ footer }}</slot>
      </div>
    </div>
  </Transition>
</template>
