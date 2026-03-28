<template>
  <el-card
    class="stat-card"
    :class="[`stat-card--${type}`, { 'stat-card--clickable': clickable }]"
    :body-style="{ padding: '20px' }"
    @click="handleClick"
  >
    <div class="stat-card__content">
      <div class="stat-card__info">
        <div class="stat-card__title">{{ title }}</div>
        <div class="stat-card__value">
          <CountUp :end-val="value" :duration="1.5" />
          <span v-if="unit" class="stat-card__unit">{{ unit }}</span>
        </div>
        <div v-if="subText" class="stat-card__sub">
          <slot name="sub">{{ subText }}</slot>
        </div>
      </div>
      <div class="stat-card__icon">
        <el-icon :size="48">
          <slot name="icon">
            <component :is="icon" />
          </slot>
        </el-icon>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from "vue";
import CountUp from "./CountUp.vue";

interface Props {
  title: string;
  value: number;
  unit?: string;
  icon?: string;
  type?: "primary" | "success" | "warning" | "danger" | "info";
  subText?: string;
  clickable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  type: "primary",
  clickable: false,
});

const emit = defineEmits<{
  click: [];
}>();

function handleClick() {
  if (props.clickable) {
    emit("click");
  }
}
</script>

<style scoped>
.stat-card {
  border-radius: 8px;
  transition: all 0.3s;
}

.stat-card--clickable {
  cursor: pointer;
}

.stat-card--clickable:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-card__content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-card__title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-card__value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
}

.stat-card__unit {
  font-size: 14px;
  font-weight: normal;
  margin-left: 4px;
}

.stat-card__sub {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

.stat-card__icon {
  opacity: 0.8;
}

.stat-card--primary .stat-card__icon {
  color: #409eff;
}

.stat-card--success .stat-card__icon {
  color: #67c23a;
}

.stat-card--warning .stat-card__icon {
  color: #e6a23c;
}

.stat-card--danger .stat-card__icon {
  color: #f56c6c;
}

.stat-card--info .stat-card__icon {
  color: #909399;
}
</style>
