<script setup>
import { ref } from 'vue';
import WuiButton from '../../../../components/vue/button.vue';
import WuiTabs from '../../../../components/vue/tabs.vue';

const value = ref('draft');
const tabs = [
  { value: 'draft', label: '草稿', panel: '当前为草稿内容。' },
  { value: 'archive', label: '归档', panel: '当前为归档内容。' },
];
function pick(nextValue) {
  value.value = nextValue;
}
function toggle() {
  value.value = value.value === 'draft' ? 'archive' : 'draft';
}
</script>

<template>
  <div class="core-demo-stack">
    <WuiTabs :tabs="tabs" :value="value" @change="pick" />
    <WuiButton variant="outline" @click="toggle">从外部切换</WuiButton>
    <output aria-live="polite">当前：{{ value }}</output>
  </div>
</template>
