<script setup>
import WuiTextField from '../../../../components/vue/text-field.vue';
</script>

<template>
  <div class="core-demo-stack">
    <WuiTextField label="只读编号" value="ISSUE-01" readonly hint="可以聚焦、选择和复制，不能修改" />
    <WuiTextField label="停用字段" defaultValue="暂不可编辑" disabled />
  </div>
</template>
