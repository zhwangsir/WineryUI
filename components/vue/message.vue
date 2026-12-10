<script setup>
import { onBeforeUnmount, onMounted, watch } from "vue";
import "../css/message.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  type: String,
  autoClose: { type: Number, default: 3000 },
});

const emit = defineEmits(["done"]);

let timer = null;
function arm() {
  if (timer) clearTimeout(timer);
  if (!props.autoClose) return;
  timer = setTimeout(() => emit("done"), props.autoClose);
}
onMounted(arm);
watch(() => props.autoClose, arm);
onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
});
</script>

<template>
  <div :class="['wui-message', type ? 'wui-message--' + type : '']" role="status" aria-live="polite" v-bind="$attrs">
    <slot />
  </div>
</template>
