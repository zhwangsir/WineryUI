<script setup>
import { computed, ref, watch, useId, useAttrs } from "vue";
import "../css/tabs.css";

defineOptions({ inheritAttrs: false });
const props = defineProps({
  tabs: { type: Array, default: () => [] },
  value: [String, Number],
  defaultValue: [String, Number],
});
const emit = defineEmits(["change"]);
const attrs = useAttrs();
const inner = ref(props.defaultValue ?? props.tabs.find((tab) => !tab.disabled)?.value);
watch(() => props.value, (value) => {
  if (value !== undefined) inner.value = value;
});
const current = computed(() => {
  const requested = props.value !== undefined ? props.value : inner.value;
  return props.tabs.find((tab) => tab.value === requested && !tab.disabled) ??
    (props.value === undefined ? props.tabs.find((tab) => !tab.disabled) : undefined);
});
const entry = computed(() => current.value ?? props.tabs.find((tab) => !tab.disabled));
const panelTabs = computed(() => props.tabs.filter((tab) => tab.panel !== undefined));
const tabsId = `wui-tabs-${useId()}`;
const tabRefs = ref([]);
const itemId = (tab) => `${tabsId}-${typeof tab.value}-${encodeURIComponent(String(tab.value))}`;

function pick(tab) {
  if (tab.disabled) return;
  inner.value = tab.value;
  emit("change", tab.value);
}
function handleKeyDown(event, index) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const enabled = props.tabs.map((tab, i) => !tab.disabled ? i : -1).filter((i) => i !== -1);
  if (!enabled.length || props.tabs[index].disabled) return;
  const position = enabled.indexOf(index);
  let next;
  if (event.key === "ArrowRight") next = enabled[(position + 1) % enabled.length];
  else if (event.key === "ArrowLeft") next = enabled[(position - 1 + enabled.length) % enabled.length];
  else if (event.key === "Home") next = enabled[0];
  else if (event.key === "End") next = enabled[enabled.length - 1];
  else return;
  event.preventDefault();
  tabRefs.value[next]?.focus();
  pick(props.tabs[next]);
}
</script>

<template>
  <div class="wui-tabs" v-bind="$attrs">
    <div class="wui-tabs__list" role="tablist" aria-orientation="horizontal"
      :aria-label="attrs['aria-labelledby'] ? undefined : (attrs['aria-label'] ?? '标签页')"
      :aria-labelledby="attrs['aria-labelledby']">
      <button
        v-for="(tab, index) in tabs"
        :key="typeof tab.value + '-' + String(tab.value)"
        :ref="(element) => (tabRefs[index] = element)"
        type="button"
        role="tab"
        :id="itemId(tab) + '-tab'"
        :aria-selected="tab === current"
        :aria-controls="tab.panel !== undefined ? itemId(tab) + '-panel' : undefined"
        :disabled="tab.disabled"
        :aria-disabled="tab.disabled || undefined"
        :tabindex="tab === entry ? 0 : -1"
        :class="['wui-tabs__tab', tab === current ? 'wui-tabs__tab--active' : '']"
        @click="pick(tab)"
        @keydown="(event) => handleKeyDown(event, index)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div
      v-for="tab in panelTabs"
      :key="typeof tab.value + '-' + String(tab.value)"
      :id="itemId(tab) + '-panel'"
      class="wui-tabs__panel"
      role="tabpanel"
      :aria-labelledby="itemId(tab) + '-tab'"
      :hidden="tab !== current"
      :tabindex="tab === current ? 0 : -1"
    >
      {{ tab === current ? tab.panel : '' }}
    </div>
  </div>
</template>
