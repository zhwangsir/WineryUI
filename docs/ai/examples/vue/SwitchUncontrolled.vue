<script setup>
import { ref } from 'vue';
import WuiSwitch from '../../../../components/vue/switch.vue';

const last = ref('开启');
function record(event) {
  last.value = event.target.checked ? '开启' : '关闭';
}
</script>

<template>
  <div class="core-demo-stack">
    <WuiSwitch label="自动保存草稿" defaultChecked @change="record" />
    <output aria-live="polite">当前：{{ last }}</output>
  </div>
</template>
