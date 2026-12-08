<script setup>
import "../css/modal.css";

defineOptions({ inheritAttrs: false });

defineProps({
  open: Boolean,
  title: String,
  footer: { type: [String, Object, Array], default: undefined },
});

const emit = defineEmits(["dismiss"]);
</script>

<template>
  <div v-if="open" class="wui-modal" @click="emit('dismiss')" v-bind="$attrs">
    <div class="wui-modal__dialog" role="dialog" aria-modal="true" :aria-label="title" @click.stop>
      <div class="wui-modal__head">
        <span class="wui-modal__title">{{ title }}</span>
        <button type="button" class="wui-modal__close" aria-label="关闭" @click="emit('dismiss')">×</button>
      </div>
      <div v-if="$slots.default" class="wui-modal__body"><slot /></div>
      <div v-if="footer" class="wui-modal__foot">{{ footer }}</div>
      <div v-else-if="$slots.footer" class="wui-modal__foot"><slot name="footer" /></div>
    </div>
  </div>
</template>
