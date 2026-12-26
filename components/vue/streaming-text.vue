<script setup>
import { computed, defineComponent, h, watch } from "vue";
import CodeBlock from "./code-block.vue";
import "../css/streaming-text.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · StreamingText — 流式文本渲染 + 最小 Markdown 子集（Vue 版）。
 * 不引入 Markdown 依赖、不使用 v-html：全部由 Vue 元素生成。
 * 支持：#~###### 标题、无序/有序列表、粗体/斜体/行内代码、围栏代码块、链接、段落与换行。
 * `complete` 事件在 `streaming` 由 true 变 false 时触发一次，参数为最终文本。
 */
const props = defineProps({
  content: { type: String, default: "" },
  streaming: { type: Boolean, default: false },
  markdown: { type: Boolean, default: true }
});

const emit = defineEmits(["complete"]);

const INLINE_PATTERN = /(`[^`\n]+`)|(\[[^\]\n]+\]\([^)\s]+\))|(\*\*[^*\n]+\*\*)|(__[^_\n]+__)|(\*[^*\n]+\*)|(_[^_\n]+_)/g;
const FENCE_PATTERN = /^\s*```\s*([\w+-]*)\s*$/;
const FENCE_END_PATTERN = /^\s*```\s*$/;
const HEADING_PATTERN = /^(#{1,6})\s+(.*)$/;
const UNORDERED_PATTERN = /^\s*[-*+]\s+/;
const ORDERED_PATTERN = /^\s*\d+[.)]\s+/;

function isSafeHref(href) {
  return /^(https?:\/\/|mailto:|\/|#)/i.test(href);
}

function parseInline(text) {
  const tokens = [];
  const pattern = new RegExp(INLINE_PATTERN.source, "g");
  let last = 0;
  let match = pattern.exec(text);
  while (match !== null) {
    if (match.index > last) tokens.push({ type: "text", value: text.slice(last, match.index) });
    const raw = match[0];
    if (match[1]) {
      tokens.push({ type: "code", value: raw.slice(1, -1) });
    } else if (match[2]) {
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(raw);
      if (link && isSafeHref(link[2])) {
        tokens.push({ type: "link", value: link[1], href: link[2] });
      } else {
        tokens.push({ type: "text", value: raw });
      }
    } else if (match[3] || match[4]) {
      tokens.push({ type: "strong", children: parseInline(raw.slice(2, -2)) });
    } else {
      tokens.push({ type: "em", children: parseInline(raw.slice(1, -1)) });
    }
    last = match.index + raw.length;
    match = pattern.exec(text);
  }
  if (last < text.length) tokens.push({ type: "text", value: text.slice(last) });
  return tokens;
}

function parseInlineLines(text) {
  const lines = String(text).split("\n");
  const tokens = [];
  lines.forEach((line, index) => {
    if (index > 0) tokens.push({ type: "break" });
    parseInline(line).forEach((token) => tokens.push(token));
  });
  return tokens;
}

function parseBlocks(content) {
  const lines = String(content).replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    const fence = FENCE_PATTERN.exec(line);
    if (fence) {
      const codeLines = [];
      index += 1;
      while (index < lines.length && !FENCE_END_PATTERN.test(lines[index])) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      blocks.push({ type: "code", language: fence[1] || "", code: codeLines.join("\n") });
      continue;
    }
    const heading = HEADING_PATTERN.exec(line);
    if (heading) {
      const level = heading[1].length;
      blocks.push({
        type: "heading",
        level,
        tag: `h${Math.min(level, 6)}`,
        tokens: parseInline(heading[2])
      });
      index += 1;
      continue;
    }
    if (UNORDERED_PATTERN.test(line)) {
      const items = [];
      while (index < lines.length && UNORDERED_PATTERN.test(lines[index])) {
        items.push(parseInline(lines[index].replace(UNORDERED_PATTERN, "")));
        index += 1;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }
    if (ORDERED_PATTERN.test(line)) {
      const items = [];
      while (index < lines.length && ORDERED_PATTERN.test(lines[index])) {
        items.push(parseInline(lines[index].replace(ORDERED_PATTERN, "")));
        index += 1;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }
    const paragraph = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      !FENCE_PATTERN.test(lines[index]) &&
      !HEADING_PATTERN.test(lines[index]) &&
      !UNORDERED_PATTERN.test(lines[index]) &&
      !ORDERED_PATTERN.test(lines[index])
    ) {
      paragraph.push(lines[index]);
      index += 1;
    }
    blocks.push({ type: "paragraph", tokens: parseInlineLines(paragraph.join("\n")) });
  }
  return blocks;
}

const InlineTokens = defineComponent({
  name: "WuiInlineTokens",
  props: { tokens: { type: Array, default: () => [] } },
  setup(componentProps) {
    return () =>
      componentProps.tokens.map((token, index) => {
        const key = `token-${index}`;
        if (token.type === "text") return token.value;
        if (token.type === "break") return h("br", { key });
        if (token.type === "code") {
          return h("code", { key, class: "wui-streaming-text__inline-code" }, token.value);
        }
        if (token.type === "link") {
          return h(
            "a",
            {
              key,
              class: "wui-streaming-text__link",
              href: token.href,
              target: "_blank",
              rel: "noreferrer noopener"
            },
            token.value
          );
        }
        if (token.type === "strong") {
          return h("strong", { key }, [h(InlineTokens, { tokens: token.children })]);
        }
        return h("em", { key }, [h(InlineTokens, { tokens: token.children })]);
      });
  }
});

const blocks = computed(() =>
  props.markdown ? parseBlocks(props.content) : [{ type: "paragraph", tokens: parseInlineLines(props.content) }]
);

watch(
  () => props.streaming,
  (next, previous) => {
    if (previous && !next) emit("complete", props.content);
  }
);
</script>

<template>
  <div
    class="wui-streaming-text"
    :aria-live="streaming ? 'polite' : undefined"
    :aria-busy="streaming || undefined"
    v-bind="$attrs"
  >
    <template v-for="(block, index) in blocks" :key="index">
      <p v-if="block.type === 'paragraph'" class="wui-streaming-text__paragraph">
        <InlineTokens :tokens="block.tokens" />
      </p>
      <component
        v-else-if="block.type === 'heading'"
        :is="block.tag"
        class="wui-streaming-text__heading"
        :class="'wui-streaming-text__heading--' + block.level"
      >
        <InlineTokens :tokens="block.tokens" />
      </component>
      <ul
        v-else-if="block.type === 'list' && !block.ordered"
        class="wui-streaming-text__list wui-streaming-text__list--unordered"
      >
        <li
          v-for="(item, itemIndex) in block.items"
          :key="itemIndex"
          class="wui-streaming-text__list-item"
        >
          <InlineTokens :tokens="item" />
        </li>
      </ul>
      <ol
        v-else-if="block.type === 'list'"
        class="wui-streaming-text__list wui-streaming-text__list--ordered"
      >
        <li
          v-for="(item, itemIndex) in block.items"
          :key="itemIndex"
          class="wui-streaming-text__list-item"
        >
          <InlineTokens :tokens="item" />
        </li>
      </ol>
      <CodeBlock v-else-if="block.type === 'code'" :code="block.code" :language="block.language" />
    </template>
    <span v-if="streaming" class="wui-streaming-text__cursor" aria-hidden="true" />
  </div>
</template>
