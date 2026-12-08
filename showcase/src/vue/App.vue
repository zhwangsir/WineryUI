<script setup>
import WuiSectionLabel from "../../../components/vue/section-label.vue";
import WuiButton from "../../../components/vue/button.vue";
import WuiBadge from "../../../components/vue/badge.vue";
import WuiTextField from "../../../components/vue/text-field.vue";
import WuiTextarea from "../../../components/vue/textarea.vue";
import WuiCheckbox from "../../../components/vue/checkbox.vue";
import WuiSwitch from "../../../components/vue/switch.vue";
import WuiPullQuote from "../../../components/vue/pull-quote.vue";
import WuiDivider from "../../../components/vue/divider.vue";
</script>

<template>
  <div class="showcase showcase--vue">
    <header class="showcase__header">
      <WuiSectionLabel>Vue 移植层 · 同一份 CSS</WuiSectionLabel>
      <h1 class="showcase__display">Vue，同一套配方</h1>
      <p class="showcase__lede">
        下方每个控件都是 Vue 3 SFC，样式与 React 版共享 components/css/ 同一份文件——
        换生态不换设计。原生属性经 attrs 透传（type / placeholder / defaultChecked 等）。
      </p>
    </header>

    <section class="showcase__section">
      <WuiSectionLabel>Vue Controls</WuiSectionLabel>
      <div class="showcase__row">
        <WuiButton>Read Story</WuiButton>
        <WuiButton variant="outline">Subscribe</WuiButton>
        <WuiBadge>New</WuiBadge>
        <WuiBadge accent>Vue 3</WuiBadge>
      </div>
    </section>

    <section class="showcase__section">
      <WuiSectionLabel>Form · Vue</WuiSectionLabel>
      <div class="showcase__form">
        <WuiTextField label="Email" placeholder="vue@example.com" hint="attrs 透传 placeholder" />
        <WuiTextarea label="Message" placeholder="Vue 版多行输入" rows={3} />
        <div class="showcase__row">
          <WuiCheckbox defaultChecked label="订阅周刊" />
          <WuiSwitch defaultChecked label="通知" />
        </div>
      </div>
    </section>

    <WuiDivider />

    <WuiPullQuote cite="WineryUI Rules">同一份 CSS，四个生态。</WuiPullQuote>
  </div>
</template>
