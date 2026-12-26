<template>
  <div :class="['wui-table', className]" v-bind="$attrs">
    <table class="wui-table__table">
      <thead class="wui-table__head">
        <tr>
          <th v-if="selectable" class="wui-table__th wui-table__th--checkbox">
            <input
              ref="headerCheckboxRef"
              type="checkbox"
              :checked="allSelected"
              :indeterminate="someSelected"
              @change="handleSelectAll"
              aria-label="全选"
            />
          </th>
          <th
            v-for="col in columns"
            :key="col.key"
            :class="['wui-table__th', { 'wui-table__th--sortable': col.sortable }]"
            :style="col.width ? { width: col.width } : undefined"
            :aria-sort="col.sortable ? (sortKey === col.key ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none') : undefined"
          >
            <button v-if="col.sortable" type="button" class="wui-table__sort-btn" @click="handleSort(col.key)">
              {{ col.title }}
              <span class="wui-table__sort-icon" aria-hidden="true">
                {{ sortKey === col.key ? (sortOrder === 'asc' ? '↑' : '↓') : '↕' }}
              </span>
            </button>
            <template v-else>{{ col.title }}</template>
            <div v-if="col.filters && col.filters.length" class="wui-table__filters" role="group" :aria-label="col.title + ' 筛选'">
              <button
                v-for="filter in col.filters"
                :key="filter.value"
                type="button"
                :class="['wui-table__filter-btn', (activeFilters[col.key] || []).includes(filter.value) ? 'wui-table__filter-btn--active' : '']"
                :aria-pressed="(activeFilters[col.key] || []).includes(filter.value)"
                @click="handleFilterToggle(col.key, filter.value)"
              >
                {{ filter.text }}
              </button>
            </div>
          </th>
        </tr>
      </thead>
      <tbody class="wui-table__body">
        <tr v-for="entry in paginatedRows" :key="entry.key" class="wui-table__row">
          <td v-if="selectable" class="wui-table__td wui-table__td--checkbox">
            <input
              type="checkbox"
              :checked="selectedKeys.includes(entry.key)"
              :aria-label="'选择第 ' + (entry.index + 1) + ' 行'"
              @change="handleSelectRow(entry.key)"
            />
          </td>
          <td
            v-for="col in columns"
            :key="col.key"
            class="wui-table__td"
            :style="col.align ? { textAlign: col.align } : undefined"
          >
            {{ col.render ? col.render(entry.row[col.key], entry.row, entry.index) : entry.row[col.key] }}
          </td>
        </tr>
        <tr v-if="!paginatedRows.length" class="wui-table__row wui-table__row--empty">
          <td class="wui-table__td wui-table__td--empty" :colspan="columns.length + (selectable ? 1 : 0)">
            {{ emptyText }}
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="totalPages > 1" class="wui-table__pagination">
      <button
        type="button"
        class="wui-table__page-btn"
        :disabled="currentPage === 1"
        @click="goToPage(currentPage - 1)"
      >
        ← 上一页
      </button>
      <span class="wui-table__page-info">
        {{ currentPage }} / {{ totalPages }}
      </span>
      <button
        type="button"
        class="wui-table__page-btn"
        :disabled="currentPage === totalPages"
        @click="goToPage(currentPage + 1)"
      >
        下一页 →
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import "../css/table.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  columns: { type: Array, default: () => [] },
  data: { type: Array, default: () => [] },
  selectable: { type: Boolean, default: false },
  pageSize: { type: Number, default: 10 },
  rowKey: { type: [String, Function], default: "key" },
  emptyText: { type: String, default: "暂无数据" },
  className: { type: String, default: "" },
});

const emit = defineEmits(["sort", "filter", "selection-change", "page-change"]);

const sortKey = ref(null);
const sortOrder = ref("asc");
const currentPage = ref(1);
const selectedKeys = ref([]);
const activeFilters = ref({});
const headerCheckboxRef = ref(null);

function getRowKey(row, index) {
  if (typeof props.rowKey === "function") return props.rowKey(row, index);
  const value = row?.[props.rowKey];
  return value === undefined || value === null ? `row-${index}` : value;
}

const rows = computed(() => props.data.map((row, index) => ({ row, index, key: getRowKey(row, index) })));

const filteredRows = computed(() => {
  const active = Object.entries(activeFilters.value).filter(([, values]) => values?.length);
  if (!active.length) return rows.value;
  return rows.value.filter(({ row }) =>
    active.every(([key, values]) => {
      const column = props.columns.find((item) => item.key === key);
      const cell = row?.[key];
      if (column?.onFilter) return values.some((value) => column.onFilter(value, row));
      return values.includes(cell);
    })
  );
});

const sortedRows = computed(() => {
  if (!sortKey.value) return filteredRows.value;
  return [...filteredRows.value].sort((a, b) => {
    const aVal = a.row[sortKey.value];
    const bVal = b.row[sortKey.value];
    if (aVal === bVal) return 0;
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;
    const order = aVal < bVal ? -1 : 1;
    return sortOrder.value === "asc" ? order : -order;
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(sortedRows.value.length / props.pageSize)));

const paginatedRows = computed(() => {
  const start = (currentPage.value - 1) * props.pageSize;
  return sortedRows.value.slice(start, start + props.pageSize);
});

const pageKeys = computed(() => paginatedRows.value.map((item) => item.key));
const allSelected = computed(
  () => pageKeys.value.length > 0 && pageKeys.value.every((key) => selectedKeys.value.includes(key))
);
const someSelected = computed(
  () => pageKeys.value.some((key) => selectedKeys.value.includes(key)) && !allSelected.value
);

function commitSelection(nextKeys) {
  selectedKeys.value = nextKeys;
  const selectedRows = sortedRows.value.filter((item) => nextKeys.includes(item.key)).map((item) => item.row);
  emit("selection-change", nextKeys, selectedRows);
}

function handleSort(key) {
  const nextOrder = sortKey.value === key && sortOrder.value === "asc" ? "desc" : "asc";
  sortKey.value = key;
  sortOrder.value = nextOrder;
  emit("sort", { key, order: nextOrder });
}

function handleFilterToggle(key, value) {
  const current = activeFilters.value[key] ?? [];
  const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
  activeFilters.value = { ...activeFilters.value, [key]: next };
  currentPage.value = 1;
  emit("filter", { key, values: next });
}

function handleSelectAll() {
  if (allSelected.value) {
    commitSelection(selectedKeys.value.filter((key) => !pageKeys.value.includes(key)));
  } else {
    commitSelection([...new Set([...selectedKeys.value, ...pageKeys.value])]);
  }
}

function handleSelectRow(key) {
  commitSelection(
    selectedKeys.value.includes(key)
      ? selectedKeys.value.filter((item) => item !== key)
      : [...selectedKeys.value, key]
  );
}

function goToPage(page) {
  const next = Math.min(Math.max(1, page), totalPages.value);
  if (next === currentPage.value) return;
  currentPage.value = next;
  emit("page-change", next, props.pageSize);
}

watch(totalPages, (pages) => {
  if (currentPage.value > pages) currentPage.value = pages;
});

watch(
  () => props.data,
  () => {
    currentPage.value = 1;
    selectedKeys.value = [];
  }
);

onMounted(() => {
  if (headerCheckboxRef.value) headerCheckboxRef.value.indeterminate = someSelected.value;
});
</script>
