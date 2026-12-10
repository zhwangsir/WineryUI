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
import WuiRadio from "../../../components/vue/radio.vue";
import WuiRadioGroup from "../../../components/vue/radio-group.vue";
import WuiAlert from "../../../components/vue/alert.vue";
import WuiSelect from "../../../components/vue/select.vue";
import WuiProgress from "../../../components/vue/progress.vue";
import WuiSkeleton from "../../../components/vue/skeleton.vue";
import WuiTooltip from "../../../components/vue/tooltip.vue";
import WuiModal from "../../../components/vue/modal.vue";
import WuiMessage from "../../../components/vue/message.vue";
import WuiTabs from "../../../components/vue/tabs.vue";
import WuiEmpty from "../../../components/vue/empty.vue";
import { ref } from "vue";

const THEMES = [
  { slug: "editorial", name: "编辑杂志风" },
  { slug: "dark-console", name: "暗色控制台" },
];

const stored = localStorage.getItem("winery-theme");
const slug = ref(stored || document.documentElement.getAttribute("data-winery-theme") || "editorial");
const modalOpen = ref(false);

function setTheme(s) {
  slug.value = s;
  localStorage.setItem("winery-theme", s);
  document.documentElement.setAttribute("data-winery-theme", s);
}

setTheme(slug.value);
</script>

<template>
  <div class="showcase showcase--vue">
    <header class="showcase__header">
      <div class="showcase__header-top">
        <WuiSectionLabel>Vue 移植层 · 同一份 CSS</WuiSectionLabel>
        <div class="showcase__theme-switch" role="group" aria-label="主题切换">
          <button
            v-for="t in THEMES"
            :key="t.slug"
            type="button"
            class="showcase__theme-btn"
            :class="{ 'showcase__theme-btn--active': t.slug === slug }"
            :aria-pressed="t.slug === slug"
            @click="setTheme(t.slug)"
          >
            {{ t.name }}
          </button>
        </div>
      </div>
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
        <WuiTextarea label="Message" placeholder="Vue 版多行输入" :rows="3" />
        <div class="showcase__row">
          <WuiCheckbox defaultChecked label="订阅周刊" />
          <WuiSwitch defaultChecked label="通知" />
        </div>
      </div>
    </section>

    <section class="showcase__section">
      <WuiSectionLabel>Radio · Vue</WuiSectionLabel>
      <div class="showcase__form">
        <WuiRadioGroup name="tier">
          <WuiRadio value="daily" label="每日" />
          <WuiRadio value="weekly" label="每周" checked />
          <WuiRadio value="monthly" label="每月" />
        </WuiRadioGroup>
      </div>
    </section>

    <section class="showcase__section">
      <WuiSectionLabel>Alert · Vue</WuiSectionLabel>
      <div class="showcase__form">
        <WuiAlert title="Heads Up">Vue 版：同一份 wui-alert CSS，variant 走 props。</WuiAlert>
        <WuiAlert variant="success" title="Success" description="slot 与 description 属性二选一。" />
      </div>
    </section>

    <section class="showcase__section">
      <WuiSectionLabel>Select · Vue</WuiSectionLabel>
      <div class="showcase__form">
        <WuiSelect
          label="栏目"
          placeholder="选择栏目"
          defaultValue="design"
          :options="[
            { value: 'design', label: '设计' },
            { value: 'code', label: '工程' },
            { value: 'ops', label: '运营' },
          ]"
        />
      </div>
    </section>

    <section class="showcase__section">
      <WuiSectionLabel>Progress · Vue</WuiSectionLabel>
      <div class="showcase__form">
        <WuiProgress label="Vue 进度" :value="6" :max="10" showValue />
        <WuiSkeleton variant="title" />
        <WuiSkeleton />
      </div>
    </section>

    <section class="showcase__section">
      <WuiSectionLabel>Tooltip · Tabs · Vue</WuiSectionLabel>
      <div class="showcase__form">
        <WuiTooltip content="发丝描边浮层，hover 浮现">
          <WuiButton variant="outline">悬停看 Tooltip</WuiButton>
        </WuiTooltip>
        <WuiTabs
          :tabs="[
            { value: 'design', label: '设计', panel: '编辑纪律：四色板、零圆角、零阴影。' },
            { value: 'code', label: '工程', panel: '令牌单一真源；组件零字面值。' },
          ]"
          default-value="design"
        />
      </div>
    </section>

    <section class="showcase__section">
      <WuiSectionLabel>Modal · Message · Empty · Vue</WuiSectionLabel>
      <div class="showcase__form">
        <WuiButton variant="outline" @click="modalOpen = true">打开 Modal</WuiButton>
      </div>
      <WuiEmpty description="暂无数据">
        <WuiButton>新建条目</WuiButton>
      </WuiEmpty>
      <WuiMessage type="success" :auto-close="0">已发布 · progress=72 落 db.json</WuiMessage>
    </section>

    <WuiModal :open="modalOpen" title="确认发布" @dismiss="modalOpen = false">
      <template #footer>
        <WuiButton variant="outline" @click="modalOpen = false">取消</WuiButton>
        <WuiButton @click="modalOpen = false">确认</WuiButton>
      </template>
      发布后，风格包写入 db.json，Showcase 同步刷新。
    </WuiModal>

    <WuiDivider />

    <WuiPullQuote cite="WineryUI Rules">同一份 CSS，四个生态。</WuiPullQuote>
  </div>
</template>
