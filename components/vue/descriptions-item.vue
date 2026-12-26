<template>
  <td v-if="vertical" v-bind="$attrs" :colspan="cappedSpan" class="wui-descriptions__cell">
    <div class="wui-descriptions__label">
      <component :is="label" v-if="isVNode(label)" />
      <template v-else>{{ label }}</template>
    </div>
    <div class="wui-descriptions__content"><slot /></div>
  </td>
  <template v-else>
    <th v-bind="$attrs" scope="row" class="wui-descriptions__label">
      <component :is="label" v-if="isVNode(label)" />
      <template v-else>{{ label }}</template>
    </th>
    <td class="wui-descriptions__content"><slot /></td>
  </template>
</template>
<script setup>
import { inject, computed, isVNode } from "vue";
import "../css/descriptions.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  label: [String, Object],
  span: { type: Number, default: 1 },
});

const ctx = inject("wui-descriptions", { vertical: computed(() => false), cols: computed(() => 3) });
const vertical = computed(() => ctx.vertical.value);
const cappedSpan = computed(() => Math.min(props.span, ctx.cols.value));
</script>
