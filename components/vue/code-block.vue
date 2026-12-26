<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import "../css/code-block.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · CodeBlock — 代码块（Vue 版）。
 * `copy` 事件在复制动作后触发，参数为 (code, ok)，`ok` 表示剪贴板写入是否成功。
 */
const props = defineProps({
  code: { type: String, default: "" },
  language: { type: String, default: "" },
  showLineNumbers: { type: Boolean, default: false },
  copyable: { type: Boolean, default: true },
  wrap: { type: Boolean, default: false },
  maxHeight: { type: [Number, String], default: undefined },
  downloadable: { type: Boolean, default: false },
  filename: { type: String, default: "snippet.txt" },
  copyLabel: { type: String, default: "复制" },
  copiedLabel: { type: String, default: "已复制" },
  downloadLabel: { type: String, default: "下载" }
});

const emit = defineEmits(["copy"]);

const copied = ref(false);
let timer = null;

const gutterText = computed(() =>
  String(props.code)
    .split("\n")
    .map((_, index) => index + 1)
    .join("\n")
);

const rootStyle = computed(() =>
  props.maxHeight === undefined
    ? undefined
    : { "--wui-code-block-max-height": typeof props.maxHeight === "number" ? props.maxHeight + "px" : props.maxHeight }
);

async function handleCopy() {
  const text = String(props.code);
  let ok = false;
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      ok = true;
    } else if (typeof document !== "undefined" && typeof document.execCommand === "function") {
      ok = document.execCommand("copy");
    }
  } catch {
    ok = false;
  }
  copied.value = ok;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    copied.value = false;
  }, 1500);
  emit("copy", text, ok);
}

function handleDownload() {
  try {
    const blob = new Blob([String(props.code)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = props.filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  } catch {
    // 下载是尽力而为的能力；不支持的环境保持代码可读，不抛错。
  }
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
});
</script>

<template>
  <div
    class="wui-code-block"
    :class="{ 'wui-code-block--wrap': wrap }"
    :style="rootStyle"
    v-bind="$attrs"
  >
    <div class="wui-code-block__header">
      <span class="wui-code-block__language">{{ language }}</span>
      <div class="wui-code-block__actions">
        <button
          v-if="copyable"
          type="button"
          class="wui-code-block__button"
          :aria-label="copied ? copiedLabel : copyLabel"
          @click="handleCopy"
        >
          {{ copied ? copiedLabel : copyLabel }}
        </button>
        <button
          v-if="downloadable"
          type="button"
          class="wui-code-block__button"
          :aria-label="downloadLabel"
          @click="handleDownload"
        >
          {{ downloadLabel }}
        </button>
      </div>
    </div>
    <div class="wui-code-block__body">
      <pre v-if="showLineNumbers" class="wui-code-block__gutter" aria-hidden="true">{{ gutterText }}</pre>
      <pre class="wui-code-block__code"><code>{{ code }}</code></pre>
    </div>
  </div>
</template>
