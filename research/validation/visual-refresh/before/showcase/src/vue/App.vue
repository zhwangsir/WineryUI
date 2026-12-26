<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import WuiButton from '../../../components/vue/button.vue';
import WuiSectionLabel from '../../../components/vue/section-label.vue';
import WuiTextField from '../../../components/vue/text-field.vue';
import SourceExample from './SourceExample.vue';
import LegacyExamples from './LegacyExamples.vue';
import { CORE_GROUPS } from './core-catalog.js';
import '../core-docs.css';
import './vue-docs.css';

// main-vue.js initializes the root theme. This standalone page owns one live state.
const theme = ref(document.documentElement.getAttribute('data-winery-theme') === 'dark-console' ? 'dark-console' : 'editorial');
watch(theme, (value) => {
  document.documentElement.setAttribute('data-winery-theme', value);
  try { localStorage.setItem('winery-theme', value); } catch { /* This session remains usable. */ }
});
const query = ref('');
const legacyOpen = ref(false);
const activeHash = ref(window.location.hash);
const normalizedQuery = computed(() => query.value.trim().toLowerCase());
const visibleGroups = computed(() => CORE_GROUPS.filter((group) => {
  const terms = [group.name, group.title, group.summary, group.contract,
    ...group.examples.flatMap((example) => [example.id, example.title, example.events])];
  return terms.some((value) => value.toLowerCase().includes(normalizedQuery.value));
}));
const knownAnchors = new Set(CORE_GROUPS.flatMap((group) => [`doc-${group.name}`, ...group.examples.map((example) => `example-${example.id}`)]));
let disposed = false;
async function reveal(id) {
  if (!knownAnchors.has(id)) return;
  query.value = '';
  await nextTick();
  if (disposed) return;
  const target = document.getElementById(id);
  target?.scrollIntoView?.({ block: 'start', behavior: 'auto' });
  target?.focus({ preventScroll: true });
}
function onHashChange() {
  activeHash.value = window.location.hash;
  let id;
  try { id = decodeURIComponent(window.location.hash.slice(1)); } catch { return; }
  reveal(id);
}
function clearSearch() {
  query.value = '';
  document.getElementById('vue-core-search')?.focus();
}
onMounted(() => {
  window.addEventListener('hashchange', onHashChange);
  onHashChange();
});
onBeforeUnmount(() => {
  disposed = true;
  window.removeEventListener('hashchange', onHashChange);
});
</script>

<template>
  <div class="vue-docs">
    <header class="vue-docs__header">
      <div class="vue-docs__top">
        <WuiSectionLabel>WineryUI / Vue 3 同状态对照</WuiSectionLabel>
        <div class="vue-docs__theme" role="group" aria-label="主题切换">
          <WuiButton variant="outline" :aria-pressed="theme === 'editorial'" aria-label="浅色主题" @click="theme = 'editorial'">浅色</WuiButton>
          <WuiButton variant="outline" :aria-pressed="theme === 'dark-console'" aria-label="暗色主题" @click="theme = 'dark-console'">暗色</WuiButton>
        </div>
      </div>
      <h1>五个核心组件，同一套状态。</h1>
      <p class="vue-docs__intro">对照 React 手册的 15 组示例，直接操作 Vue 状态、焦点与键盘行为。预览与复制读取同一个真实 SFC 文件，不提供伪代码替换。</p>
      <nav class="vue-docs__links" aria-label="Vue 对照导航">
        <a href="/index.html">返回 React 首页</a>
        <a href="/docs.html">React 组件文档</a>
        <a href="#vue-legacy">旧版待复核展示</a>
      </nav>
    </header>

    <nav class="vue-docs__quick-nav" aria-label="Vue 核心组件">
      <a v-for="group in CORE_GROUPS" :key="group.name" :href="`#doc-${group.name}`"
        :aria-current="activeHash === `#doc-${group.name}` ? 'location' : undefined" @click="reveal(`doc-${group.name}`)">{{ group.title }}</a>
    </nav>
    <form class="vue-docs__search" role="search" aria-label="筛选 Vue 核心示例" @submit.prevent>
      <WuiTextField id="vue-core-search" label="筛选核心示例" type="search" placeholder="组件、状态或事件签名…"
        :value="query" @input="query = $event.target.value" @keydown.esc="clearSearch"
        aria-describedby="vue-search-status" aria-controls="vue-core-results" />
      <WuiButton variant="outline" :disabled="!query" @click="clearSearch">清空筛选</WuiButton>
    </form>
    <p id="vue-search-status" class="vue-docs__search-status" role="status" aria-live="polite" aria-atomic="true">显示 {{ visibleGroups.length }} / {{ CORE_GROUPS.length }} 个核心组件，{{ visibleGroups.length * 3 }} 组示例。</p>
    <div v-if="!visibleGroups.length" class="vue-docs__empty">
      <p>没有匹配的核心示例。可尝试组件名称、受控、禁用或事件签名。</p>
      <WuiButton variant="outline" @click="clearSearch">恢复全部示例</WuiButton>
    </div>

    <div id="vue-core-results">
      <section v-for="group in CORE_GROUPS" v-show="visibleGroups.includes(group)" :key="group.name"
        :id="`doc-${group.name}`" class="vue-core-section" :aria-labelledby="`vue-title-${group.name}`" tabindex="-1">
        <h2 :id="`vue-title-${group.name}`">{{ group.title }}</h2>
        <p>{{ group.summary }}</p>
        <div class="core-docs__contract">
          <strong>键盘与状态契约</strong>
          <p>{{ group.keyboard }}</p>
          <p>{{ group.contract }}</p>
        </div>
        <p class="core-docs__source-note">以下预览直接编译 showcase/src/vue/examples/ 中的独立 SFC。复制包含该文件完整的 imports、script 与 template；每个示例下方列出实际事件签名。</p>
        <p><a :href="`/docs.html#doc-${group.name}`">对照 React {{ group.title }} →</a></p>
        <SourceExample v-for="example in group.examples" :key="example.id" :example="example" />
      </section>
    </div>

    <details id="vue-legacy" class="vue-docs__legacy" @toggle="legacyOpen = $event.target.open">
      <summary>旧版待复核展示 · 保留非核心组件与原有示例</summary>
      <p class="vue-docs__legacy-note">此区域保留原有 Vue 展示，不属于本轮五核心同状态验收。未据此宣称全部组件已完成复核。展开后才挂载旧示例；消息与对话框仍需手动触发。</p>
      <LegacyExamples v-if="legacyOpen" />
    </details>
    <footer class="vue-docs__footer">WineryUI · 本页聚焦五核心组件的 Vue 对照；其余组件在旧版区域保留待复核。</footer>
  </div>
</template>
