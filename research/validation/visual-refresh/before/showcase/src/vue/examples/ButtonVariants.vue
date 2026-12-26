<script setup>
import { ref } from 'vue';
import WuiButton from '../../../../components/vue/button.vue';

const choice = ref('尚未选择');
</script>

<template>
  <div class="core-demo-stack">
    <div class="core-demo-row">
      <WuiButton @click="choice = '主要操作'">主要操作</WuiButton>
      <WuiButton variant="outline" @click="choice = '次要操作'">次要操作</WuiButton>
      <WuiButton disabled>不可用</WuiButton>
    </div>
    <output aria-live="polite">{{ choice }}</output>
  </div>
</template>
