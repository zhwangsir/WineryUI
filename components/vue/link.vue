<script setup>
import "../css/link.css";

const props = defineProps({
  accent: Boolean,
  size: { type: String, default: "default" },
  underline: Boolean,
  disabled: Boolean,
  href: String,
  ariaLabel: String,
  className: { type: String, default: "" },
});
const emit = defineEmits(["click"]);

function handleClick(event) {
  if (props.disabled) {
    event.preventDefault();
    return;
  }
  emit("click", event);
}
</script>

<template>
  <a
    :class="[
      'wui-link',
      accent && 'wui-link--accent',
      size !== 'default' && `wui-link--${size}`,
      underline && 'wui-link--underline',
      disabled && 'wui-link--disabled',
      className,
    ]"
    :href="disabled ? undefined : href"
    :aria-label="ariaLabel"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : undefined"
    @click="handleClick"
  >
    <slot />
  </a>
</template>
