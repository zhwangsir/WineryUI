<script setup>
import { ref } from 'vue';
import WuiTextField from '../../../../components/vue/text-field.vue';

const title = ref('留白与秩序');
function edit(event) {
  title.value = event.target.value;
}
</script>

<template>
  <div class="core-demo-stack">
    <WuiTextField label="文章标题" :value="title" @input="edit" hint="输入会立即同步到下方预览" />
    <output>预览：{{ title || '未命名' }}</output>
  </div>
</template>
