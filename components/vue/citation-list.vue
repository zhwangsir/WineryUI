<script setup>
import { computed, ref } from "vue";
import "../css/citation-list.css";

defineOptions({ inheritAttrs: false });

/**
 * WineryUI · CitationList — Agent 引用/来源面板。
 * activeIndex 由外部持有（受控高亮）；maxVisible 控制默认展示条数，超出时由内部“显示更多”按钮展开。
 * 无障碍：每个来源是真实 button；高亮片段拆成文本节点渲染，不使用 v-html。
 */
const props = defineProps({
  citations: { type: Array, default: () => [] },
  activeIndex: { type: Number, default: undefined },
  highlightText: { type: String, default: "" },
  maxVisible: { type: Number, default: 3 },
  className: { type: String, default: "" },
});
const emit = defineEmits(["select"]);

const REGEXP_SPECIALS = "\\^$.*+?()[]{}|";

function escapeRegExp(value) {
  return value
    .split("")
    .map((char) => (REGEXP_SPECIALS.includes(char) ? "\\" + char : char))
    .join("");
}

function highlightParts(text, query) {
  const needle = (query || "").trim();
  if (!needle || !text) return [{ text, highlight: false }];
  const re = new RegExp(escapeRegExp(needle), "gi");
  const parts = [];
  let last = 0;
  let match = re.exec(text);
  while (match !== null) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index), highlight: false });
    parts.push({ text: match[0], highlight: true });
    last = match.index + match[0].length;
    if (match[0].length === 0) re.lastIndex += 1;
    match = re.exec(text);
  }
  if (last < text.length) parts.push({ text: text.slice(last), highlight: false });
  return parts.length ? parts : [{ text, highlight: false }];
}

const showAll = ref(false);
const limit = computed(() =>
  Number.isFinite(props.maxVisible) && props.maxVisible > 0 ? props.maxVisible : props.citations.length
);
const visible = computed(() => (showAll.value ? props.citations : props.citations.slice(0, limit.value)));
const hidden = computed(() => props.citations.length - visible.value.length);

function select(citation, index) {
  emit("select", citation, index);
}
</script>

<template>
  <div :class="['wui-citation-list', className]" v-bind="$attrs">
    <p v-if="citations.length === 0" class="wui-citation-list__empty">暂无引用来源</p>
    <ol v-else class="wui-citation-list__items">
      <li
        v-for="(citation, index) in visible"
        :key="citation.index ?? index"
        :class="[
          'wui-citation-list__item',
          activeIndex !== undefined && activeIndex === index && 'wui-citation-list__item--active',
        ]"
      >
        <button
          type="button"
          class="wui-citation-list__button"
          :aria-current="activeIndex !== undefined && activeIndex === index ? 'true' : undefined"
          @click="select(citation, index)"
        >
          <span class="wui-citation-list__index">{{ citation.index ?? index + 1 }}</span>
          <span class="wui-citation-list__body">
            <span class="wui-citation-list__title">
              <template v-for="(part, partIndex) in highlightParts(citation.title ?? '', highlightText)" :key="partIndex">
                <mark v-if="part.highlight" class="wui-citation-list__highlight">{{ part.text }}</mark>
                <span v-else>{{ part.text }}</span>
              </template>
            </span>
            <span v-if="citation.snippet" class="wui-citation-list__snippet">
              <template v-for="(part, partIndex) in highlightParts(citation.snippet, highlightText)" :key="partIndex">
                <mark v-if="part.highlight" class="wui-citation-list__highlight">{{ part.text }}</mark>
                <span v-else>{{ part.text }}</span>
              </template>
            </span>
            <span class="wui-citation-list__meta">
              <span v-if="citation.url" class="wui-citation-list__url">{{ citation.url }}</span>
              <span v-if="citation.source" class="wui-citation-list__source">{{ citation.source }}</span>
            </span>
          </span>
        </button>
      </li>
    </ol>
    <button
      v-if="hidden > 0"
      type="button"
      class="wui-citation-list__more"
      @click="showAll = true"
    >
      `显示全部 ${citations.length} 条来源`
    </button>
  </div>
</template>
