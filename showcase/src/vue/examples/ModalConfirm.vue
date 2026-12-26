<script setup>
import { ref } from 'vue';
import WuiButton from '../../../../components/vue/button.vue';
import WuiModal from '../../../../components/vue/modal.vue';

const open = ref(false);
const result = ref('尚未确认');
function confirm() {
  result.value = '已确认此演示；未写入外部数据';
  open.value = false;
}
</script>

<template>
  <div class="core-demo-stack">
    <WuiButton variant="outline" @click="open = true">打开确认对话框</WuiButton>
    <output aria-live="polite">{{ result }}</output>
    <WuiModal :open="open" title="保存当前草稿？" @dismiss="open = false">
      <p>此处演示焦点约束和确认反馈。不会发布内容，也不会发出网络请求。</p>
      <template #footer>
        <WuiButton variant="outline" @click="open = false">取消</WuiButton>
        <WuiButton @click="confirm">确认保存</WuiButton>
      </template>
    </WuiModal>
  </div>
</template>
