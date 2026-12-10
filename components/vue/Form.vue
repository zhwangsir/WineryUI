<template>
  <form :class="['wui-form', 'wui-form--' + layout]" @submit.prevent="handleSubmit">
    <slot></slot>
    <div class="wui-form__actions">
      <button type="submit" class="wui-form__submit">提交</button>
    </div>
  </form>
</template>

<script setup>
import { ref, provide, reactive } from 'vue'

const props = defineProps({
  layout: { type: String, default: 'vertical' }
})

const emit = defineEmits(['submit', 'validate'])

const values = reactive({})
const errors = reactive({})
const touched = reactive({})

const handleChange = (name, value) => {
  values[name] = value
  touched[name] = true
}

const handleBlur = (name) => {
  touched[name] = true
}

const handleSubmit = () => {
  const valid = props.validate ? props.validate(values) : true
  if (valid) {
    emit('submit', values)
  }
}

provide('form', { values, errors, touched, handleChange, handleBlur })
</script>

<style scoped>
@import "../css/form.css";
</style>
