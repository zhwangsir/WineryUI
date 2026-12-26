<script setup>
import { ref } from 'vue';
import WuiButton from '../../../../components/vue/button.vue';

const count = ref(0);
function record() {
  count.value += 1;
}
</script>

<template>
  <div class="core-demo-stack">
    <WuiButton @click="record">记录一次操作</WuiButton>
    <output aria-live="polite">已记录 {{ count }} 次操作</output>
  </div>
</template>
