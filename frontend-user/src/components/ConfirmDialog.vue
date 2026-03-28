<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="width"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="confirm-content">
      <el-icon :size="48" :class="`icon-${type}`">
        <component :is="iconComponent" />
      </el-icon>
      <div class="confirm-message">
        <slot>{{ message }}</slot>
      </div>
    </div>

    <template #footer>
      <el-button @click="handleCancel">{{ cancelText }}</el-button>
      <el-button :type="confirmType" :loading="loading" @click="handleConfirm">
        {{ confirmText }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import {
  WarningFilled,
  CircleCheckFilled,
  CircleCloseFilled,
  InfoFilled,
} from "@element-plus/icons-vue";

interface Props {
  modelValue: boolean;
  title?: string;
  message?: string;
  type?: "warning" | "success" | "error" | "info";
  width?: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  title: "确认操作",
  message: "确定要执行此操作吗？",
  type: "warning",
  width: "400px",
  confirmText: "确定",
  cancelText: "取消",
  loading: false,
});

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  confirm: [];
  cancel: [];
}>();

const visible = ref(props.modelValue);

// 计算属性：图标组件
const iconComponent = computed(() => {
  const icons = {
    warning: WarningFilled,
    success: CircleCheckFilled,
    error: CircleCloseFilled,
    info: InfoFilled,
  };
  return icons[props.type];
});

// 计算属性：确认按钮类型
const confirmType = computed(() => {
  const types: Record<string, "primary" | "success" | "danger" | "info"> = {
    warning: "primary",
    success: "success",
    error: "danger",
    info: "info",
  };
  return types[props.type];
});

// 侦听器
watch(
  () => props.modelValue,
  (val) => {
    visible.value = val;
  },
);

watch(visible, (val) => {
  emit("update:modelValue", val);
});

// 方法
function handleConfirm() {
  emit("confirm");
}

function handleCancel() {
  visible.value = false;
  emit("cancel");
}

function handleClose() {
  emit("cancel");
}
</script>

<style scoped>
.confirm-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
}

.confirm-message {
  margin-top: 16px;
  font-size: 16px;
  color: #606266;
  text-align: center;
}

.icon-warning {
  color: #e6a23c;
}

.icon-success {
  color: #67c23a;
}

.icon-error {
  color: #f56c6c;
}

.icon-info {
  color: #909399;
}
</style>
