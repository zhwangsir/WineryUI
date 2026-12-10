<template>
  <div :class="['wui-input', { 'wui-input--focused': focused, 'wui-input--disabled': disabled }]">
    <span v-if="prefix" class="wui-input__prefix">{{ prefix }}</span>
    <input
      ref="inputRef"
      :type="inputType"
      class="wui-input__field"
      :placeholder="placeholder"
      :disabled="disabled"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      @focus="focused = true"
      @blur="focused = false"
    />
    <button 
      v-if="type === 'password'"
      type="button"
      class="wui-input__toggle"
      @click="showPassword = !showPassword"
      :aria-label="showPassword ? '隐藏密码' : '显示密码'"
    >
      {{ showPassword ? '👁' : '👁‍🗨' }}
    </button>
    <button 
      v-if="clearable && modelValue"
      type="button"
      class="wui-input__clear"
      @click="$emit('update:modelValue', '')"
      aria-label="清除"
    >
      ×
    </button>
    <span v-if="suffix" class="wui-input__suffix">{{ suffix }}</span>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  prefix: { type: String, default: '' },
  suffix: { type: String, default: '' },
  clearable: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  modelValue: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue'])

const focused = ref(false)
const showPassword = ref(false)
const inputRef = ref(null)

const inputType = computed(() => {
  if (props.type === 'password' && showPassword.value) return 'text'
  return props.type
})
</script>

<style scoped>
@import "../css/input.css";
</style>
