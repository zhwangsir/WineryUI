<template>
  <div class="wui-table">
    <table class="wui-table__table">
      <thead class="wui-table__head">
        <tr>
          <th v-if="selectable" class="wui-table__th wui-table__th--checkbox">
            <input 
              type="checkbox" 
              :checked="selectedRows.length === paginatedData.length && paginatedData.length > 0"
              @change="handleSelectAll"
              aria-label="全选"
            />
          </th>
          <th 
            v-for="col in columns" 
            :key="col.key"
            :class="['wui-table__th', { 'wui-table__th--sortable': col.sortable }]"
            :style="col.width ? { width: col.width } : undefined"
            @click="col.sortable && handleSort(col.key)"
          >
            {{ col.title }}
            <span v-if="col.sortable" class="wui-table__sort-icon">
              {{ sortKey === col.key ? (sortOrder === 'asc' ? '↑' : '↓') : '↕' }}
            </span>
          </th>
        </tr>
      </thead>
      <tbody class="wui-table__body">
        <tr 
          v-for="(row, rowIndex) in paginatedData" 
          :key="rowIndex"
          class="wui-table__row"
        >
          <td v-if="selectable" class="wui-table__td wui-table__td--checkbox">
            <input 
              type="checkbox" 
              :checked="selectedRows.includes(rowIndex)"
              @change="handleSelectRow(rowIndex)"
              :aria-label="'选择第 ' + (rowIndex + 1) + ' 行'"
            />
          </td>
          <td v-for="col in columns" :key="col.key" class="wui-table__td">
            {{ row[col.key] }}
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="totalPages > 1" class="wui-table__pagination">
      <button 
        class="wui-table__page-btn"
        :disabled="currentPage === 1"
        @click="currentPage--"
      >
        ← 上一页
      </button>
      <span class="wui-table__page-info">
        {{ currentPage }} / {{ totalPages }}
      </span>
      <button 
        class="wui-table__page-btn"
        :disabled="currentPage === totalPages"
        @click="currentPage++"
      >
        下一页 →
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  columns: { type: Array, default: () => [] },
  data: { type: Array, default: () => [] },
  selectable: { type: Boolean, default: false },
  pageSize: { type: Number, default: 10 }
})

const emit = defineEmits(['sort', 'filter'])

const sortKey = ref(null)
const sortOrder = ref('asc')
const currentPage = ref(1)
const selectedRows = ref([])

const sortedData = computed(() => {
  if (!sortKey.value) return props.data
  return [...props.data].sort((a, b) => {
    const aVal = a[sortKey.value]
    const bVal = b[sortKey.value]
    if (aVal < bVal) return sortOrder.value === 'asc' ? -1 : 1
    if (aVal > bVal) return sortOrder.value === 'asc' ? 1 : -1
    return 0
  })
})

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * props.pageSize
  return sortedData.value.slice(start, start + props.pageSize)
})

const totalPages = computed(() => Math.ceil(sortedData.value.length / props.pageSize))

const handleSort = (key) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
  emit('sort', { key, order: sortOrder.value })
}

const handleSelectAll = () => {
  if (selectedRows.value.length === paginatedData.value.length) {
    selectedRows.value = []
  } else {
    selectedRows.value = paginatedData.value.map((_, i) => i)
  }
}

const handleSelectRow = (index) => {
  const idx = selectedRows.value.indexOf(index)
  if (idx > -1) {
    selectedRows.value.splice(idx, 1)
  } else {
    selectedRows.value.push(index)
  }
}

watch(() => props.data, () => {
  currentPage.value = 1
  selectedRows.value = []
})
</script>

<style scoped>
@import "../css/table.css";
</style>
