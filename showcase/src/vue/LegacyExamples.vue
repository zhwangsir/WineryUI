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

// The Vue documentation page owns the root theme; this retained legacy block does not write it.
const modalOpen = ref(false);
const messageOpen = ref(false);
</script>

<template>
  <div class="showcase showcase--vue">
    <header class="showcase__header">
      <div class="showcase__header-top">
        <WuiSectionLabel>Vue 旧版展示 · 待复核</WuiSectionLabel>
        <span class="showcase__hint">跟随页面主题</span>
      </div>
      <h2 class="showcase__display">保留的旧版示例</h2>
      <p class="showcase__lede">
        此处原有控件与交互均予保留，样式仍读取 components/css/。
        非核心组件尚未纳入本轮同状态详情核验，请勿将此区域视为全库验收结论。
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
      <WuiButton variant="outline" @click="messageOpen = !messageOpen">{{ messageOpen ? '关闭提示' : '显示 Vue 提示' }}</WuiButton>
      <WuiMessage v-if="messageOpen" type="success" :auto-close="3000" @done="messageOpen = false">操作成功示例 · 未执行数据写入</WuiMessage>
    </section>

    <WuiModal :open="modalOpen" title="确认发布" @dismiss="modalOpen = false">
      <template #footer>
        <WuiButton variant="outline" @click="modalOpen = false">取消</WuiButton>
        <WuiButton @click="modalOpen = false">确认</WuiButton>
      </template>
      这是对话框交互示例。确认或取消仅关闭对话框，不会发布或写入任何数据。
    </WuiModal>

    <WuiDivider />

    <WuiPullQuote cite="WineryUI Rules">同一份 CSS，四个生态。</WuiPullQuote>
  </div>
</template>
