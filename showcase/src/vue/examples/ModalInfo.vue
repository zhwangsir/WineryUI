<script setup>
import { ref } from 'vue';
import WuiButton from '../../../../components/vue/button.vue';
import WuiModal from '../../../../components/vue/modal.vue';

const open = ref(false);
</script>

<template>
  <div>
    <WuiButton variant="outline" @click="open = true">打开说明对话框</WuiButton>
    <WuiModal :open="open" title="键盘操作" @dismiss="open = false">
      <p>打开后焦点进入对话框。Tab / Shift+Tab 在可用控件间循环；Escape 关闭并恢复到触发按钮。</p>
      <p>此示例无 footer，仍可使用关闭按钮和 Escape。</p>
    </WuiModal>
  </div>
</template>
