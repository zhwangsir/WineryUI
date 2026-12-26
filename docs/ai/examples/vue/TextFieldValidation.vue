<script setup>
import { computed, ref } from 'vue';
import WuiButton from '../../../../components/vue/button.vue';
import WuiTextField from '../../../../components/vue/text-field.vue';

const value = ref('');
const submitted = ref(false);
const invalid = computed(() => submitted.value && !value.value.trim());
function edit(event) {
  value.value = event.target.value;
}
</script>

<template>
  <form class="core-demo-stack" novalidate @submit.prevent="submitted = true">
    <WuiTextField label="署名" :value="value" @input="edit" required
      hint="请填写公开署名" :error="invalid ? '署名不能为空' : undefined" />
    <WuiButton type="submit">检查署名</WuiButton>
    <output aria-live="polite">{{ submitted && !invalid ? '署名检查通过' : '' }}</output>
  </form>
</template>
