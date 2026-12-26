<template>
  <li v-bind="$attrs" :class="['wui-list__item', className]">
    <div v-if="meta || $slots.meta" class="wui-list__item-meta">
      <slot name="meta" v-if="$slots.meta" />
      <template v-else>
        <div v-if="meta.avatar" class="wui-list__item-meta-avatar">
          <component :is="meta.avatar" v-if="isVNode(meta.avatar)" />
          <template v-else>{{ meta.avatar }}</template>
        </div>
        <div class="wui-list__item-meta-content">
          <div v-if="meta.title" class="wui-list__item-meta-title">
            <component :is="meta.title" v-if="isVNode(meta.title)" />
            <template v-else>{{ meta.title }}</template>
          </div>
          <div v-if="meta.description" class="wui-list__item-meta-description">
            <component :is="meta.description" v-if="isVNode(meta.description)" />
            <template v-else>{{ meta.description }}</template>
          </div>
        </div>
      </template>
    </div>
    <div class="wui-list__item-content">
      <slot />
    </div>
    <div v-if="extra || $slots.extra" class="wui-list__item-extra">
      <slot name="extra">
        <component :is="extra" v-if="isVNode(extra)" />
        <template v-else>{{ extra }}</template>
      </slot>
    </div>
    <ul v-if="(actions && actions.length) || $slots.actions" class="wui-list__item-action">
      <slot name="actions" :actions="actions">
        <li v-for="(action, i) in actions" :key="i" class="wui-list__item-action-item">
          <component :is="action" v-if="isVNode(action)" />
          <template v-else>{{ action }}</template>
        </li>
      </slot>
    </ul>
  </li>
</template>
<script setup>
import { isVNode } from "vue";

defineOptions({ inheritAttrs: false });

defineProps({
  actions: Array,
  extra: [String, Object],
  meta: Object,
  className: { type: String, default: "" },
});
</script>
