<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import WuiButton from '../../../components/vue/button.vue';
import WuiTextField from '../../../components/vue/text-field.vue';
import SourceExample from './SourceExample.vue';
import LegacyExamples from './LegacyExamples.vue';
import { CORE_GROUPS } from './core-catalog.js';
import vueContract from '../../../docs/ai/contracts/vue-core.json';
import '../core-docs.css';
import './vue-docs.css';

// main-vue.js initializes the root theme. This standalone page owns one live state.
const theme = ref(document.documentElement.getAttribute('data-winery-theme') === 'dark-console' ? 'dark-console' : 'editorial');
watch(theme, (value) => {
  document.documentElement.setAttribute('data-winery-theme', value);
  try { localStorage.setItem('winery-theme', value); } catch { /* This session remains usable. */ }
});
const apiByName = Object.fromEntries(vueContract.entries.map(entry => [entry.id.replace('component.', ''), entry]));
const formatDefault = value => value === undefined ? '—' : typeof value === 'string' ? value : JSON.stringify(value);
const query = ref('');
const legacyOpen = ref(false);
const directoryOpen = ref(false);
const activeHash = ref(window.location.hash);
const activeGroup = computed(() => CORE_GROUPS.find((group) =>
  activeHash.value === `#doc-${group.name}` || group.examples.some((example) => activeHash.value === `#example-${example.id}`)));
const frameworkHash = computed(() => activeGroup.value ? `#doc-${activeGroup.value.name}` : '');
const exampleCount = CORE_GROUPS.reduce((count, group) => count + group.examples.length, 0);
const normalizedQuery = computed(() => query.value.trim().toLowerCase());
const visibleGroups = computed(() => CORE_GROUPS.filter((group) => {
  const terms = [group.name, group.title, group.summary, group.contract,
    ...group.examples.flatMap((example) => [example.id, example.title, example.events])];
  return terms.some((value) => value.toLowerCase().includes(normalizedQuery.value));
}));
const visibleExampleCount = computed(() => visibleGroups.value.reduce((count, group) => count + group.examples.length, 0));
const knownAnchors = new Set(CORE_GROUPS.flatMap((group) => [`doc-${group.name}`, ...group.examples.map((example) => `example-${example.id}`)]));
let disposed = false;
async function reveal(id) {
  if (!knownAnchors.has(id)) return;
  query.value = '';
  directoryOpen.value = false;
  await nextTick();
  if (disposed) return;
  const target = document.getElementById(id);
  target?.scrollIntoView?.({ block: 'start', behavior: 'auto' });
  target?.focus({ preventScroll: true });
}
function selectGroup(id) {
  activeHash.value = `#${id}`;
  reveal(id);
}
function onHashChange() {
  activeHash.value = window.location.hash;
  let id;
  try { id = decodeURIComponent(window.location.hash.slice(1)); } catch { return; }
  if (knownAnchors.has(id)) activeHash.value = `#${id}`;
  reveal(id);
}
function clearSearch() {
  query.value = '';
  document.getElementById('vue-core-search')?.focus();
}
function onSearchEscape(event) {
  if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
  clearSearch();
}
function onDirectoryKeydown(event) {
  if (event.key !== 'Escape' || event.defaultPrevented || !directoryOpen.value ||
      !window.matchMedia('(max-width: 820px)').matches) return;
  event.preventDefault();
  directoryOpen.value = false;
  event.currentTarget.querySelector('[aria-controls="vue-component-navigation"]')?.focus();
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
    <a class="vue-docs__skip" href="#vue-docs-main">跳到文档内容</a>
    <header class="vue-docs__topbar">
      <div class="vue-docs__bar-inner">
        <a class="vue-docs__brand" href="/index.html" aria-label="返回 React 首页">
          <span class="vue-docs__brand-mark" aria-hidden="true">W</span>
          <span><strong>WineryUI</strong><small>组件工作台</small></span>
        </a>
        <nav class="vue-docs__frameworks" aria-label="框架切换">
          <a :href="`/docs.html${frameworkHash}`" aria-label="React 组件文档">React</a>
          <a :href="`/vue.html${frameworkHash}`" aria-label="Vue 组件文档" aria-current="page">Vue <span>3</span></a>
        </nav>
        <div class="vue-docs__theme" role="group" aria-label="主题切换">
          <WuiButton variant="outline" :aria-pressed="theme === 'editorial'" aria-label="浅色主题" @click="theme = 'editorial'">浅色</WuiButton>
          <WuiButton variant="outline" :aria-pressed="theme === 'dark-console'" aria-label="暗色主题" @click="theme = 'dark-console'">暗色</WuiButton>
        </div>
      </div>
    </header>

    <div class="vue-docs__workspace">
      <aside class="vue-docs__sidebar" aria-label="文档目录" @keydown="onDirectoryKeydown">
        <WuiButton class="vue-docs__toc-toggle" variant="outline" aria-label="切换组件目录"
          :aria-expanded="directoryOpen" aria-controls="vue-component-navigation" @click="directoryOpen = !directoryOpen">
          <span>组件目录<span v-if="activeGroup" class="vue-docs__current"> / {{ activeGroup.title }}</span></span>
          <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
        </WuiButton>
        <div id="vue-component-navigation" class="vue-docs__toc" :data-expanded="directoryOpen">
          <div class="vue-docs__toc-heading">核心组件 <span>{{ CORE_GROUPS.length }}</span></div>
          <nav class="vue-docs__quick-nav" aria-label="Vue 核心组件">
            <a v-for="group in CORE_GROUPS" :key="group.name" :href="`#doc-${group.name}`"
              :aria-current="activeGroup === group ? 'location' : undefined" @click="selectGroup(`doc-${group.name}`)">
              <span>{{ group.title }}</span><span aria-hidden="true">{{ group.examples.length }} 组</span>
            </a>
          </nav>
          <nav class="vue-docs__resources" aria-label="Vue 对照导航">
            <span>更多展示</span>
            <a href="#vue-legacy" @click="directoryOpen = false">旧版待复核展示 <span aria-hidden="true">↗</span></a>
          </nav>
          <p class="vue-docs__sidebar-note">预览与复制来自同一份 SFC。切换框架，可对照当前组件的状态与事件。</p>
        </div>
      </aside>

      <main id="vue-docs-main" class="vue-docs__main" aria-labelledby="vue-docs-title" tabindex="-1">
        <header class="vue-docs__header">
          <div class="vue-docs__breadcrumb">组件文档 <span aria-hidden="true">/</span> Vue 3</div>
          <h1 id="vue-docs-title">Vue 组件文档</h1>
          <p class="vue-docs__intro">先操作，再读代码。五个核心组件与 React 保持同状态对照，每个预览都有完整、可复制的真实 SFC。</p>
          <div class="vue-docs__facts"><span>{{ CORE_GROUPS.length }} 个核心组件</span><span>{{ exampleCount }} 组可交互示例</span><span>完整 SFC 源码</span></div>
        </header>

        <div class="vue-docs__filter-panel">
          <form class="vue-docs__search" role="search" aria-label="筛选 Vue 核心示例" @submit.prevent>
            <WuiTextField id="vue-core-search" label="筛选核心示例" type="search" placeholder="搜索组件、状态或事件…"
              :value="query" @input="query = $event.target.value" @keydown.esc="onSearchEscape"
              aria-describedby="vue-search-status" aria-controls="vue-core-results" />
            <WuiButton variant="outline" :disabled="!query" @click="clearSearch">清空筛选</WuiButton>
          </form>
          <p id="vue-search-status" class="vue-docs__search-status" role="status" aria-live="polite" aria-atomic="true">显示 {{ visibleGroups.length }} / {{ CORE_GROUPS.length }} 个核心组件，{{ visibleExampleCount }} 组示例。</p>
        </div>
        <div v-if="!visibleGroups.length" class="vue-docs__empty">
          <strong>没有匹配的核心示例。</strong>
          <p>可尝试组件名称、受控、禁用或事件签名。</p>
          <WuiButton variant="outline" @click="clearSearch">恢复全部示例</WuiButton>
        </div>

        <div id="vue-core-results">
          <section v-for="group in CORE_GROUPS" v-show="visibleGroups.includes(group)" :key="group.name"
            :id="`doc-${group.name}`" class="vue-core-section" :aria-labelledby="`vue-title-${group.name}`" tabindex="-1">
            <header class="vue-core-section__header">
              <div><h2 :id="`vue-title-${group.name}`">{{ group.title }}</h2><p>{{ group.summary }}</p></div>
              <a class="vue-core-section__framework" :href="`/docs.html#doc-${group.name}`">对照 React {{ group.title }} →</a>
            </header>
            <dl class="vue-core-section__contract">
              <div><dt>键盘与交互</dt><dd>{{ group.keyboard }}</dd></div>
              <div><dt>API 与状态</dt><dd>{{ group.contract }}</dd></div>
            </dl>
            <div class="vue-core-section__examples-heading"><h3>状态示例</h3><span>{{ group.examples.length }} 组 · Vue SFC</span></div>
            <SourceExample v-for="example in group.examples" :key="example.id" :example="example" />
            <section class="vue-core-api" :aria-labelledby="`vue-api-${group.name}`">
              <div class="vue-core-api__heading"><h3 :id="`vue-api-${group.name}`">API 参考</h3><a :href="`/ai/vue-core.md#component-${group.name}`">完整 Vue 契约 →</a></div>
              <p class="vue-core-api__note">属性、默认值和事件直接读取本项目 Vue 契约，不套用 React 的参数或事件签名。窄屏表格可横向滚动。</p>
              <div class="vue-core-api__table" tabindex="0" :aria-label="`${group.title} 属性表，可横向滚动`">
                <table :aria-label="`${group.title} 属性`"><thead><tr><th scope="col">属性</th><th scope="col">类型</th><th scope="col">默认值</th><th scope="col">说明</th></tr></thead>
                  <tbody><tr v-for="prop in apiByName[group.name].props" :key="prop.name"><th scope="row"><code>{{ prop.name }}</code></th><td><code>{{ prop.type }}</code></td><td><code>{{ formatDefault(prop.default) }}</code></td><td>{{ prop.notes }}</td></tr></tbody>
                </table>
              </div>
              <div class="vue-core-api__table" tabindex="0" :aria-label="`${group.title} 事件表，可横向滚动`">
                <table :aria-label="`${group.title} 事件`"><thead><tr><th scope="col">事件</th><th scope="col">参数签名</th><th scope="col">说明</th></tr></thead>
                  <tbody><tr v-for="event in apiByName[group.name].events" :key="event.name"><th scope="row"><code>{{ event.name }}</code></th><td><code>{{ event.signature }}</code></td><td>{{ event.notes }}</td></tr></tbody>
                </table>
              </div>
              <div v-if="apiByName[group.name].slots?.length" class="vue-core-api__table" tabindex="0" :aria-label="`${group.title} 插槽表，可横向滚动`">
                <table :aria-label="`${group.title} 插槽`"><thead><tr><th scope="col">插槽</th><th scope="col">作用域</th><th scope="col">说明</th></tr></thead>
                  <tbody><tr v-for="slot in apiByName[group.name].slots" :key="slot.name"><th scope="row"><code>{{ slot.name }}</code></th><td>{{ slot.scope }}</td><td>{{ slot.notes }}</td></tr></tbody>
                </table>
              </div>
            </section>
          </section>
        </div>

        <details id="vue-legacy" class="vue-docs__legacy" @toggle="legacyOpen = $event.target.open">
          <summary>旧版待复核展示 · 保留非核心组件与原有示例</summary>
          <p class="vue-docs__legacy-note">此区域保留原有 Vue 展示，不属于本轮五核心同状态验收。未据此宣称全部组件已完成复核。展开后才挂载旧示例；消息与对话框仍需手动触发。</p>
          <LegacyExamples v-if="legacyOpen" />
        </details>
        <footer class="vue-docs__footer"><strong>WineryUI / Vue</strong><span>本页聚焦五核心组件；其余组件保留在旧版待复核区域。</span></footer>
      </main>
    </div>
  </div>
</template>
