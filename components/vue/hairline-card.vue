<script setup>
import "../css/hairline-card.css";

defineProps({
  image: String,
  imageAlt: { type: String, default: "" },
  title: String,
  meta: String,
});
</script>

<template>
  <article class="wui-hairline-card">
    <div v-if="image" class="wui-hairline-card__media">
      <img :src="image" :alt="imageAlt" loading="lazy" />
    </div>
    <div class="wui-hairline-card__body">
      <h3 v-if="title" class="wui-hairline-card__title">{{ title }}</h3>
      <slot />
      <p v-if="meta" class="wui-hairline-card__meta">{{ meta }}</p>
    </div>
  </article>
</template>
