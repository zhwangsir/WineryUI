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

let tabsIdCounter = 0;
const tabsId = `wui-tabs-${++tabsIdCounter}`;
const tabRefs = ref([]);

function pick(t) {
  inner.value = t.value;
  emit("change", t.value);
}

function handleKeyDown(e, index) {
  let newIndex = index;
  if (e.key === "ArrowRight") newIndex = (index + 1) % props.tabs.length;
  else if (e.key === "ArrowLeft") newIndex = (index - 1 + props.tabs.length) % props.tabs.length;
  else if (e.key === "Home") newIndex = 0;
  else if (e.key === "End") newIndex = props.tabs.length - 1;
  else return;
  e.preventDefault();
  tabRefs.value[newIndex]?.focus();
  pick(props.tabs[newIndex]);
}
</script>

<template>
  <div class="wui-tabs" v-bind="$attrs">
    <div class="wui-tabs__list" role="tablist">
      <button
        v-for="(t, i) in tabs"
        :key="String(t.value)"
        :ref="(el) => (tabRefs[i] = el)"
        type="button"
        role="tab"
        :id="tabsId + '-tab-' + i"
        :aria-selected="t.value === active"
        :aria-controls="tabsId + '-panel'"
        :tabindex="t.value === active ? 0 : -1"
        :class="['wui-tabs__tab', t.value === active ? 'wui-tabs__tab--active' : '']"
        @click="pick(t)"
        @keydown="(e) => handleKeyDown(e, i)"
      >
        {{ t.label }}
      </button>
    </div>
    <div
      v-if="current && current.panel !== undefined"
      :id="tabsId + '-panel'"
      class="wui-tabs__panel"
      role="tabpanel"
      :aria-labelledby="tabsId + '-tab-' + tabs.findIndex((t) => t.value === active)"
      tabindex="0"
    >
      {{ current.panel }}
    </div>
  </div>
</template>
