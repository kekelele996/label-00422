<template>
  <div class="search-bar">
    <el-input
      v-model="searchValue"
      :placeholder="placeholder"
      :prefix-icon="Search"
      clearable
      @input="handleInput"
      @clear="handleClear"
    />
    <slot name="extra"></slot>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { Search } from "@element-plus/icons-vue";

interface Props {
  modelValue: string;
  placeholder?: string;
  debounce?: number;
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: "请输入搜索关键词",
  debounce: 300,
});

const emit = defineEmits<{
  "update:modelValue": [value: string];
  search: [value: string];
}>();

const searchValue = ref(props.modelValue);
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

// 侦听器：同步外部值
watch(
  () => props.modelValue,
  (val) => {
    searchValue.value = val;
  },
);

// 处理输入
function handleInput(value: string) {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = setTimeout(() => {
    emit("update:modelValue", value);
    emit("search", value);
  }, props.debounce);
}

// 处理清空
function handleClear() {
  emit("update:modelValue", "");
  emit("search", "");
}
</script>

<style scoped>
.search-bar {
  display: flex;
  gap: 10px;
  align-items: center;
}

.search-bar .el-input {
  width: 300px;
}

@media (max-width: 768px) {
  .search-bar .el-input {
    width: 100%;
  }
}
</style>
