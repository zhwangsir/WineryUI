<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue';
import WuiButton from '../../../components/vue/button.vue';

const props = defineProps({ example: { type: Object, required: true } });
const showCode = ref(false);
const pending = ref(false);
const status = ref('');
const sourceField = ref(null);
let alive = true;
onBeforeUnmount(() => { alive = false; });

async function copy() {
  // This guard applies before the DOM's disabled state is flushed.
  if (pending.value) return;
  pending.value = true;
  showCode.value = true;
  status.value = '正在复制完整 SFC 源码…';
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(props.example.source);
    if (alive) status.value = '已复制当前示例的完整 SFC 源代码。';
  } catch {
    if (alive) {
      showCode.value = true;
      status.value = '未能复制。可选择下方全部源码手动复制，或重试复制按钮。';
    }
  } finally {
    if (alive) pending.value = false;
  }
}
async function selectSource() {
  await nextTick();
  sourceField.value?.focus();
  sourceField.value?.select();
}
</script>

<template>
  <section :id="`example-${example.id}`" class="core-example vue-example" :aria-labelledby="`title-${example.id}`" tabindex="-1">
    <header class="vue-example__heading">
      <h3 :id="`title-${example.id}`"><a :href="`#example-${example.id}`">{{ example.title }}</a></h3>
      <span class="vue-example__kind">Vue SFC</span>
    </header>
    <div class="core-example__preview" role="group" :aria-label="`${example.title}交互预览`">
      <span class="vue-example__preview-label" aria-hidden="true">交互预览</span>
      <component :is="example.component" />
    </div>
    <div class="vue-example__events" role="note" :aria-label="`${example.title}事件契约`">
      <strong>事件契约</strong><p>{{ example.events }}</p>
    </div>
    <div class="core-example__toolbar" role="group" :aria-label="`${example.title}源码操作`">
      <code class="vue-example__filename">{{ example.file }}</code>
      <div class="vue-example__actions">
        <WuiButton variant="outline" :aria-expanded="showCode" :aria-controls="`code-${example.id}`" @click="showCode = !showCode">{{ showCode ? '收起代码' : '查看代码' }}</WuiButton>
        <WuiButton variant="outline" :disabled="pending" :aria-busy="pending" :aria-label="`复制${example.title}代码`" @click="copy">{{ pending ? '复制中…' : '复制代码' }}</WuiButton>
      </div>
    </div>
    <p class="core-example__copy-status" role="status" :aria-label="`${example.title}复制状态`" aria-live="polite" aria-atomic="true">{{ status }}</p>
    <div v-if="showCode" :id="`code-${example.id}`" class="vue-example__source" role="region" :aria-label="`${example.title}完整源码`">
      <div class="vue-example__source-heading">
        <strong>完整 SFC 源码</strong>
        <WuiButton variant="outline" @click="selectSource" :aria-label="`选择${example.title}全部源码`">选择全部源码</WuiButton>
      </div>
      <p :id="`source-note-${example.id}`">真实文件：showcase/src/vue/examples/{{ example.file }}。导入路径相对于此目录；复制到其他目录时请按项目位置调整路径。</p>
      <textarea ref="sourceField" readonly spellcheck="false" wrap="off" :value="example.source" :aria-label="`${example.title}完整SFC源代码`" :aria-describedby="`source-note-${example.id}`" rows="16" />
    </div>
  </section>
</template>
