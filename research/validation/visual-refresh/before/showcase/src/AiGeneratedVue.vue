<script setup>
// New composition from the frozen public AI handbook/contracts; uses no hypothetical panel slot.
import { nextTick, ref } from 'vue';
import WuiButton from '../../components/vue/button.vue';
import WuiTextField from '../../components/vue/text-field.vue';
import WuiSwitch from '../../components/vue/switch.vue';
import WuiModal from '../../components/vue/modal.vue';
import WuiTabs from '../../components/vue/tabs.vue';
import '../../components/css/link.css';

const title = ref('');
const marks = ref(true);
const tab = ref('edit');
const error = ref('');
const pending = ref(null);
const result = ref('还没有确认任何草稿。');
const count = ref(0);
const theme = ref(document.documentElement.getAttribute('data-winery-theme') || 'editorial');
const tabs = [
  { value: 'edit', label: '编辑', panel: '为草稿命名，然后检查确认内容。' },
  { value: 'future', label: '团队同步（未启用）', panel: '没有远端服务。', disabled: true },
  { value: 'preview', label: '预览', panel: '这里只预览当前草稿，不提交网络请求。' },
];
function chooseTheme(value) { theme.value = value; document.documentElement.setAttribute('data-winery-theme', value); }
function edit(event) { title.value = event.target.value; error.value = ''; }
function dismiss() { pending.value = null; result.value = '已取消，草稿仍保留。'; }
function requestSave(event) {
  const form = event.currentTarget;
  if (!title.value.trim()) {
    error.value = '请填写草稿标题，不能只有空格。';
    nextTick(() => form.elements.namedItem('title')?.focus());
    return;
  }
  error.value = '';
  form.querySelector('button[type="submit"]')?.focus();
  pending.value = { title: title.value.trim(), marks: marks.value };
}
function confirm() {
  if (!pending.value) return;
  result.value = `本页已记录：${pending.value.title}。刷新后会清除，未发送网络请求。`;
  count.value += 1;
  pending.value = null;
}
</script>

<template>
  <main id="main" class="ai-case" tabindex="-1">
    <a class="wui-link" href="/ai.html">返回 AI 契约目录</a>
    <p>公开资料消费用例 / Vue</p>
    <h1>设置草稿</h1>
    <p>一份可编辑、可预览、可取消的本地草稿。演示只在当前页面保留结果。</p>
    <div class="ai-case__actions" role="group" aria-label="演示主题">
      <WuiButton variant="outline" :aria-pressed="theme === 'editorial'" @click="chooseTheme('editorial')">浅色</WuiButton>
      <WuiButton variant="outline" :aria-pressed="theme === 'dark-console'" @click="chooseTheme('dark-console')">深色</WuiButton>
    </div>
    <WuiTabs :tabs="tabs" :value="tab" @change="tab = $event" />
    <form v-if="tab === 'edit'" class="ai-case__form" novalidate @submit.prevent="requestSave">
      <h2>草稿内容</h2>
      <WuiTextField label="草稿标题" name="title" required :maxlength="40" :value="title" @input="edit" :error="error"
        :hint="marks ? `校对标记：${title.length}/40 字；确认时去除前后空格。` : '校对标记已关闭，确认时仍会检查必填。'" />
      <WuiSwitch v-model="marks" label="显示校对标记" />
      <WuiButton type="submit">检查并确认</WuiButton>
    </form>
    <section v-else class="ai-case__form" aria-labelledby="draft-preview-vue">
      <h2 id="draft-preview-vue">当前预览</h2><p class="ai-case__summary">{{ title.trim() || '尚未命名' }}</p>
      <p>校对标记：{{ marks ? '开启' : '关闭' }}</p><WuiButton variant="outline" @click="tab = 'edit'">返回编辑</WuiButton>
    </section>
    <p role="status">{{ result }}</p><p>本页确认次数：{{ count }}</p>
    <WuiModal :open="pending !== null" title="确认这份草稿" @dismiss="dismiss">
      <p>标题：{{ pending?.title }}</p><p>确认只更新当前页面；不代表服务器保存成功。</p>
      <template #footer>
        <WuiButton variant="outline" @click="dismiss">取消</WuiButton><WuiButton @click="confirm">确认本地记录</WuiButton>
      </template>
    </WuiModal>
  </main>
</template>
