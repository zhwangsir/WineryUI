<script setup>
import { ref } from 'vue';
import WuiSwitch from '../../../../components/vue/switch.vue';

const enabled = ref(false);
</script>

<template>
  <div class="core-demo-stack">
    <WuiSwitch label="接收编辑周报" v-model="enabled" />
    <output aria-live="polite">周报：{{ enabled ? '已开启' : '已关闭' }}</output>
  </div>
</template>
