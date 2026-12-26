<script setup>
import { computed, ref } from "vue";
import "../css/pagination.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  total: { type: Number, default: 0 },
  pageSize: { type: Number, default: undefined },
  defaultPageSize: { type: Number, default: 10 },
  modelValue: { type: Number, default: undefined },
  defaultValue: { type: Number, default: 1 },
  showSizeChanger: Boolean,
  pageSizeOptions: { type: Array, default: () => [10, 20, 50, 100] },
  showTotal: Boolean,
  disabled: Boolean,
  size: { type: String, default: "default" },
  centered: Boolean,
  className: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue", "update:pageSize", "change"]);

const innerCurrent = ref(props.defaultValue);
const innerPageSize = ref(props.defaultPageSize);

const pageSize = computed(() => Math.max(1, props.pageSize ?? innerPageSize.value));
const totalPages = computed(() => Math.max(1, Math.ceil(props.total / pageSize.value)));
const current = computed(() => {
  const raw = props.modelValue !== undefined ? props.modelValue : innerCurrent.value;
  return Math.min(Math.max(raw, 1), totalPages.value);
});

const pages = computed(() => {
  const last = totalPages.value;
  const active = current.value;
  const pagerCount = 7;
  if (last <= pagerCount) return Array.from({ length: last }, (_, index) => index + 1);
  const list = [];
  const half = (pagerCount - 1) / 2;
  if (active <= half) {
    for (let index = 1; index <= pagerCount - 1; index++) list.push(index);
    list.push(null, last);
  } else if (active > last - half) {
    list.push(1, null);
    for (let index = last - pagerCount + 2; index <= last; index++) list.push(index);
  } else {
    const offset = Math.floor(pagerCount / 2) - 1;
    for (let index = active - offset; index <= active + offset; index++) list.push(index);
    if (active - offset > 2) list.unshift(null, 1);
    else if (active - offset === 2) list.unshift(1);
    if (active + offset < last - 1) list.push(null, last);
    else if (active + offset === last - 1) list.push(last);
  }
  return list;
});

function goTo(page) {
  if (props.disabled) return;
  const next = Math.min(Math.max(page, 1), totalPages.value);
  if (next === current.value) return;
  if (props.modelValue === undefined) innerCurrent.value = next;
  emit("update:modelValue", next);
  emit("change", next, pageSize.value);
}

function changePageSize(nextSize) {
  if (props.disabled) return;
  const next = Math.max(1, nextSize);
  const nextTotalPages = Math.max(1, Math.ceil(props.total / next));
  const nextPage = Math.min(current.value, nextTotalPages);
  if (next === pageSize.value && nextPage === current.value) return;
  if (props.pageSize === undefined) innerPageSize.value = next;
  if (props.modelValue === undefined) innerCurrent.value = nextPage;
  emit("update:pageSize", next);
  emit("update:modelValue", nextPage);
  emit("change", nextPage, next);
}
</script>

<template>
  <nav
    :class="[
      'wui-pagination',
      size !== 'default' && `wui-pagination--${size}`,
      centered && 'wui-pagination--centered',
      className,
    ]"
    aria-label="分页"
    v-bind="$attrs"
  >
    <button
      type="button"
      class="wui-pagination__prev"
      aria-label="上一页"
      :disabled="disabled || current <= 1"
      @click="goTo(current - 1)"
    >
      ‹
    </button>
    <ul class="wui-pagination__items">
      <template v-for="(page, index) in pages" :key="page === null ? `ellipsis-${index}` : page">
        <li v-if="page === null" class="wui-pagination__ellipsis-item">
          <span class="wui-pagination__ellipsis" aria-hidden="true">…</span>
        </li>
        <li v-else>
          <button
            type="button"
            :class="['wui-pagination__item', page === current && 'wui-pagination__current']"
            :aria-label="`第 ${page} 页`"
            :aria-current="page === current ? 'page' : undefined"
            :disabled="disabled"
            @click="goTo(page)"
          >
            {{ page }}
          </button>
        </li>
      </template>
    </ul>
    <button
      type="button"
      class="wui-pagination__next"
      aria-label="下一页"
      :disabled="disabled || current >= totalPages"
      @click="goTo(current + 1)"
    >
      ›
    </button>
    <span v-if="showSizeChanger" class="wui-pagination__size">
      <span class="wui-pagination__size-label" aria-hidden="true">每页</span>
      <select
        class="wui-pagination__size-select"
        aria-label="每页条数"
        :value="pageSize"
        :disabled="disabled"
        @change="changePageSize(Number($event.target.value))"
      >
        <option v-for="option in pageSizeOptions" :key="option" :value="option">
          {{ option }} 条
        </option>
      </select>
    </span>
    <span v-if="showTotal" class="wui-pagination__total">共 {{ total }} 条</span>
  </nav>
</template>
