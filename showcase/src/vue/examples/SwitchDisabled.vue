<script setup>
import WuiSwitch from '../../../../components/vue/switch.vue';
</script>

<template>
  <div class="core-demo-stack">
    <WuiSwitch label="已开启，当前不可修改" :checked="true" disabled />
    <WuiSwitch label="已关闭，当前不可修改" :checked="false" disabled />
  </div>
</template>
