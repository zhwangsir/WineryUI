<script setup>
import { ref } from 'vue';
import WuiButton from '../../../../components/vue/button.vue';

const message = ref('只有提交按钮会提交表单');
function submit() {
  message.value = '本地表单已提交；未发送网络请求';
}
</script>

<template>
  <form class="core-demo-stack" @submit.prevent="submit">
    <div class="core-demo-row">
      <WuiButton variant="outline" @click="message = '普通按钮：未提交表单'">普通按钮</WuiButton>
      <WuiButton type="submit">提交表单</WuiButton>
    </div>
    <output aria-live="polite">{{ message }}</output>
  </form>
</template>
