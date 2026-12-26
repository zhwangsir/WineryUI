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
    <h3 :id="`title-${example.id}`"><a :href="`#example-${example.id}`">{{ example.title }}</a></h3>
    <p class="vue-example__events"><strong>事件签名：</strong>{{ example.events }}</p>
    <div class="core-example__preview"><component :is="example.component" /></div>
    <div class="core-example__toolbar">
      <WuiButton variant="outline" :aria-expanded="showCode" :aria-controls="`code-${example.id}`" @click="showCode = !showCode">{{ showCode ? '收起代码' : '查看代码' }}</WuiButton>
      <WuiButton variant="outline" :disabled="pending" :aria-busy="pending" :aria-label="`复制${example.title}代码`" @click="copy">{{ pending ? '复制中…' : '复制代码' }}</WuiButton>
      <WuiButton v-if="showCode" variant="outline" @click="selectSource" :aria-label="`选择${example.title}全部源码`">选择全部源码</WuiButton>
    </div>
    <p class="core-example__copy-status" role="status" :aria-label="`${example.title}复制状态`" aria-live="polite" aria-atomic="true">{{ status }}</p>
    <div v-if="showCode" :id="`code-${example.id}`" class="vue-example__source">
      <p>真实文件：showcase/src/vue/examples/{{ example.file }}。导入路径相对于此目录；复制到其他目录时请按项目位置调整路径。</p>
      <textarea ref="sourceField" readonly spellcheck="false" :value="example.source" :aria-label="`${example.title}完整SFC源代码`" rows="16" />
    </div>
  </section>
</template>
