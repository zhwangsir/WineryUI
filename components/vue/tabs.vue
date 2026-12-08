<script setup>
import { computed, ref, watch } from "vue";
import "../css/tabs.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  tabs: { type: Array, default: () => [] },
  value: [String, Number],
  defaultValue: [String, Number],
});

const emit = defineEmits(["change"]);

const inner = ref(props.defaultValue ?? props.tabs[0]?.value);
watch(
  () => props.value,
  (v) => {
    if (v !== undefined) inner.value = v;
  }
);

const active = computed(() => (props.value !== undefined ? props.value : inner.value));
const current = computed(() => props.tabs.find((t) => t.value === active.value));

function pick(t) {
  inner.value = t.value;
  emit("change", t.value);
}
</script>

<template>
  <div class="wui-tabs" v-bind="$attrs">
    <div class="wui-tabs__list" role="tablist">
      <button
        v-for="t in tabs"
        :key="String(t.value)"
        type="button"
        role="tab"
        :aria-selected="t.value === active"
        :class="['wui-tabs__tab', t.value === active ? 'wui-tabs__tab--active' : '']"
        @click="pick(t)"
      >
        {{ t.label }}
      </button>
    </div>
    <div v-if="current && current.panel !== undefined" class="wui-tabs__panel" role="tabpanel">{{ current.panel }}</div>
  </div>
</template>
