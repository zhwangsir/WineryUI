<script setup>
import { computed, inject, onBeforeUnmount } from "vue";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  href: { type: String, default: "" },
  separator: { type: String, default: undefined },
  className: { type: String, default: "" },
});

const rootSeparator = inject("wui-breadcrumb-separator", () => "/");
const itemsContext = inject("wui-breadcrumb-items", null);
const itemId = itemsContext ? itemsContext.registerItem() : null;
if (itemsContext) {
  onBeforeUnmount(() => itemsContext.unregisterItem(itemId));
}
const isLast = computed(() => (itemsContext ? itemsContext.isLastItem(itemId) : true));
const glyph = () => (props.separator ?? rootSeparator());
</script>

<template>
  <li v-bind="$attrs" :class="['wui-breadcrumb__item', className]">
    <a v-if="href" :href="href" class="wui-breadcrumb__link"><slot /></a>
    <span v-else class="wui-breadcrumb__current" :aria-current="isLast ? 'page' : undefined"><slot /></span>
    <span v-if="glyph()" class="wui-breadcrumb__separator" aria-hidden="true">
      <span class="wui-breadcrumb__separator-text">{{ glyph() }}</span>
    </span>
  </li>
</template>
