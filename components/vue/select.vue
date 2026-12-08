<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import "../css/select.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  options: { type: Array, default: () => [] },
  value: [String, Number],
  defaultValue: [String, Number],
  placeholder: String,
  label: String,
});

const emit = defineEmits(["change"]);

const open = ref(false);
const inner = ref(props.defaultValue);
const selected = computed(() => (props.value !== undefined ? props.value : inner.value));
const current = computed(() => props.options.find((o) => o.value === selected.value));
const root = ref(null);

function onDoc(e) {
  if (root.value && !root.value.contains(e.target)) open.value = false;
}
function onKey(e) {
  if (e.key === "Escape") open.value = false;
}
onMounted(() => {
  document.addEventListener("mousedown", onDoc);
  document.addEventListener("keydown", onKey);
});
onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDoc);
  document.removeEventListener("keydown", onKey);
});

function pick(o) {
  inner.value = o.value;
  emit("change", o.value);
  open.value = false;
}
</script>

<template>
  <div class="wui-select" ref="root" v-bind="$attrs">
    <span v-if="label" class="wui-select__label">{{ label }}</span>
    <button
      type="button"
      class="wui-select__trigger"
      aria-haspopup="listbox"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span :class="current ? 'wui-select__value' : 'wui-select__placeholder'">
        {{ current ? current.label : placeholder }}
      </span>
      <span class="wui-select__caret" aria-hidden="true"></span>
    </button>
    <ul v-if="open" class="wui-select__menu" role="listbox">
      <li v-for="o in options" :key="String(o.value)">
        <button
          type="button"
          role="option"
          :aria-selected="o.value === selected"
          :class="['wui-select__option', o.value === selected ? 'wui-select__option--selected' : '']"
          @click="pick(o)"
        >
          {{ o.label }}
        </button>
      </li>
    </ul>
  </div>
</template>
