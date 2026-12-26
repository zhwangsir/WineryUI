<script setup>
import "../css/hairline-card.css";

defineProps({
  image: String,
  imageAlt: { type: String, default: "" },
  title: String,
  meta: String,
  size: { type: String, default: "default" },
  elevated: Boolean,
  bordered: Boolean,
  className: { type: String, default: "" },
});
</script>

<template>
  <article
    :class="[
      'wui-hairline-card',
      size !== 'default' && `wui-hairline-card--${size}`,
      elevated && 'wui-hairline-card--elevated',
      bordered && 'wui-hairline-card--bordered',
      className,
    ]"
  >
    <div v-if="image" class="wui-hairline-card__media">
      <img :src="image" :alt="imageAlt" loading="lazy" />
    </div>
    <div>
      <h3 v-if="title" class="wui-hairline-card__title">{{ title }}</h3>
      <slot />
      <p v-if="meta" class="wui-hairline-card__meta">{{ meta }}</p>
    </div>
  </article>
</template>
