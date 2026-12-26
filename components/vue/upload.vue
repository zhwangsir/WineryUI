<script setup>
import { ref } from "vue";
import "../css/upload.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  accept: { type: String, default: "" },
  multiple: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  hint: { type: String, default: "点击或拖拽文件到此处上传" },
  className: { type: String, default: "" },
});
const emit = defineEmits(["upload", "remove"]);

const files = ref([]);
const dragging = ref(false);
const inputRef = ref(null);

const matchesAccept = (file, accept) => {
  if (!accept) return true;
  const rules = accept.split(",").map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  const name = (file.name || "").toLowerCase();
  const type = (file.type || "").toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
};

const formatFileSize = (bytes) => {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return bytes + " B";
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }
  return Math.round(value * 10) / 10 + " " + units[index];
};

const addFiles = (list) => {
  if (!list) return;
  const accepted = Array.from(list).filter((file) => matchesAccept(file, props.accept));
  if (!accepted.length) return;
  files.value = props.multiple ? [...files.value, ...accepted] : accepted;
  emit("upload", accepted);
};

const removeFile = (file) => {
  files.value = files.value.filter((item) => item !== file);
  emit("remove", file);
};

const openPicker = () => {
  if (props.disabled) return;
  if (inputRef.value) inputRef.value.click();
};

const onDrop = (event) => {
  dragging.value = false;
  if (props.disabled) return;
  addFiles(event.dataTransfer?.files);
};

const onChange = (event) => {
  if (props.disabled) return;
  addFiles(event.target.files);
  event.target.value = "";
};

const onKeyDown = (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  openPicker();
};
</script>

<template>
  <div
    v-bind="$attrs"
    :class="[
      'wui-upload',
      dragging ? 'wui-upload--dragging' : '',
      disabled ? 'wui-upload--disabled' : '',
      className
    ]"
  >
    <div
      class="wui-upload__dropzone"
      role="button"
      :tabindex="disabled ? -1 : 0"
      :aria-disabled="disabled || undefined"
      @dragover.prevent="!disabled && (dragging = true)"
      @dragleave="dragging = false"
      @drop.prevent="onDrop"
      @click="openPicker"
      @keydown="onKeyDown"
    >
      <slot>{{ hint }}</slot>
    </div>
    <input
      ref="inputRef"
      type="file"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      style="display: none"
      @change="onChange"
    />
    <ul v-if="files.length" class="wui-upload__list">
      <li v-for="(file, index) in files" :key="file.name + '-' + index" class="wui-upload__file">
        <span class="wui-upload__file-name">{{ file.name }}</span>
        <span v-if="file.size !== undefined && file.size !== null" class="wui-upload__file-size">
          {{ formatFileSize(file.size) }}
        </span>
        <button
          type="button"
          class="wui-upload__remove"
          :aria-label="'移除 ' + file.name"
          @click="removeFile(file)"
        >
          ×
        </button>
      </li>
    </ul>
  </div>
</template>
