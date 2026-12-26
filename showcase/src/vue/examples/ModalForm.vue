<script setup>
import { ref } from 'vue';
import WuiButton from '../../../../components/vue/button.vue';
import WuiTextField from '../../../../components/vue/text-field.vue';
import WuiModal from '../../../../components/vue/modal.vue';

const open = ref(false);
const name = ref('');
function edit(event) {
  name.value = event.target.value;
}
</script>

<template>
  <div class="core-demo-stack">
    <WuiButton variant="outline" @click="open = true">打开编辑对话框</WuiButton>
    <WuiModal :open="open" title="编辑署名" @dismiss="open = false">
      <WuiTextField label="对话框内的署名" :value="name" @input="edit" hint="Tab 在对话框内移动；Escape 关闭" />
      <template #footer>
        <WuiButton @click="open = false">完成</WuiButton>
      </template>
    </WuiModal>
    <output>当前署名：{{ name || '未填写' }}</output>
  </div>
</template>
