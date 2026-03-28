<template>
  <div class="dashboard">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <div class="welcome-text">
        <h2>{{ greeting }}，{{ userStore.userInfo?.nickname || "管理员" }}</h2>
        <p>欢迎使用食品生产管理系统，祝您工作顺利！</p>
      </div>
      <div class="welcome-date">
        <span class="date">{{ currentDate }}</span>
        <span class="week">{{ currentWeek }}</span>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="12" :sm="12" :md="6">
        <div class="stat-card" @click="goTo('/products')">
          <div
            class="stat-icon"
            style="
              background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
            "
          >
            <el-icon :size="28"><Goods /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ productStore.totalCount }}</div>
            <div class="stat-label">产品总数</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <div class="stat-card" @click="goTo('/batches')">
          <div
            class="stat-icon"
            style="
              background: linear-gradient(135deg, #52c41a 0%, #389e0d 100%);
            "
          >
            <el-icon :size="28"><List /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ batchStore.totalCount }}</div>
            <div class="stat-label">生产批次</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <div class="stat-card" @click="goTo('/materials')">
          <div
            class="stat-icon"
            style="
              background: linear-gradient(135deg, #faad14 0%, #d48806 100%);
            "
          >
            <el-icon :size="28"><Box /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ materialStore.totalCount }}</div>
            <div class="stat-label">原料种类</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <div class="stat-card warning">
          <div
            class="stat-icon"
            style="
              background: linear-gradient(135deg, #ff4d4f 0%, #cf1322 100%);
            "
          >
            <el-icon :size="28"><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ lowStockTotal }}</div>
            <div class="stat-label">库存预警</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span class="card-title">批次状态分布</span>
            </div>
          </template>
          <div class="chart-content">
            <div
              v-for="item in batchStatusData"
              :key="item.status"
              class="status-item"
            >
              <div class="status-info">
                <span
                  class="status-dot"
                  :style="{ background: item.color }"
                ></span>
                <span class="status-label">{{ item.label }}</span>
              </div>
              <div class="status-bar-wrap">
                <div
                  class="status-bar"
                  :style="{
                    width: item.percentage + '%',
                    background: item.color,
                  }"
                ></div>
              </div>
              <span class="status-count">{{ item.count }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="12">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span class="card-title">原料库存状态</span>
            </div>
          </template>
          <div class="chart-content">
            <div
              v-for="item in materialStatusData"
              :key="item.status"
              class="status-item"
            >
              <div class="status-info">
                <span
                  class="status-dot"
                  :style="{ background: item.color }"
                ></span>
                <span class="status-label">{{ item.label }}</span>
              </div>
              <div class="status-bar-wrap">
                <div
                  class="status-bar"
                  :style="{
                    width: item.percentage + '%',
                    background: item.color,
                  }"
                ></div>
              </div>
              <span class="status-count">{{ item.count }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近数据 -->
    <el-row :gutter="16" class="table-row">
      <el-col :xs="24" :lg="12">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span class="card-title">最新产品</span>
              <el-button type="primary" link @click="goTo('/products')">
                查看全部 <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          <el-table :data="recentProducts" size="small">
            <el-table-column prop="name" label="产品名称" />
            <el-table-column prop="category" label="分类" width="100" />
            <el-table-column prop="stock" label="库存" width="80">
              <template #default="{ row }">
                <span :class="{ 'text-danger': row.stock < row.minStock }">
                  {{ row.stock }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag
                  :type="row.status === 'active' ? 'success' : 'info'"
                  size="small"
                >
                  {{ row.status === "active" ? "启用" : "停用" }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="12">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span class="card-title">进行中的批次</span>
              <el-button type="primary" link @click="goTo('/batches')">
                查看全部 <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          <el-table :data="processingBatches" size="small">
            <el-table-column prop="batchNo" label="批次号" width="150" />
            <el-table-column
              prop="productName"
              label="产品"
              show-overflow-tooltip
            />
            <el-table-column prop="quantity" label="数量" width="70" />
            <el-table-column prop="status" label="状态" width="90">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)" size="small">
                  {{ getStatusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { Goods, List, Box, Warning, ArrowRight } from "@element-plus/icons-vue";
import { useProductStore } from "@/stores/product";
import { useBatchStore } from "@/stores/batch";
import { useMaterialStore } from "@/stores/material";
import { useUserStore } from "@/stores/user";

const router = useRouter();
const productStore = useProductStore();
const batchStore = useBatchStore();
const materialStore = useMaterialStore();
const userStore = useUserStore();

// 计算属性：问候语
const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return "上午好";
  if (hour < 18) return "下午好";
  return "晚上好";
});

// 计算属性：当前日期
const currentDate = computed(() => {
  const d = new Date();
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
});

// 计算属性：星期
const currentWeek = computed(() => {
  const weeks = [
    "星期日",
    "星期一",
    "星期二",
    "星期三",
    "星期四",
    "星期五",
    "星期六",
  ];
  return weeks[new Date().getDay()];
});

// 计算属性：低库存总数
const lowStockTotal = computed(
  () => productStore.lowStockCount + materialStore.lowStockCount,
);

// 计算属性：最近产品
const recentProducts = computed(() => productStore.products.slice(0, 5));

// 计算属性：进行中的批次
const processingBatches = computed(() =>
  batchStore.batches
    .filter((b) => b.status === "processing" || b.status === "pending")
    .slice(0, 5),
);

// 计算属性：批次状态数据
const batchStatusData = computed(() => {
  const total = batchStore.totalCount || 1;
  const statuses = [
    { status: "pending", label: "待处理", color: "#8c8c8c" },
    { status: "processing", label: "进行中", color: "#1890ff" },
    { status: "completed", label: "已完成", color: "#52c41a" },
    { status: "cancelled", label: "已取消", color: "#ff4d4f" },
  ];

  return statuses.map((s) => {
    const count = batchStore.batches.filter(
      (b) => b.status === s.status,
    ).length;
    return {
      ...s,
      count,
      percentage: Math.round((count / total) * 100),
    };
  });
});

// 计算属性：原料状态数据
const materialStatusData = computed(() => {
  const total = materialStore.totalCount || 1;
  const statuses = [
    { status: "normal", label: "正常", color: "#52c41a" },
    { status: "low", label: "库存不足", color: "#faad14" },
    { status: "expired", label: "已过期", color: "#ff4d4f" },
  ];

  return statuses.map((s) => {
    const count = materialStore.materials.filter(
      (m) => m.status === s.status,
    ).length;
    return {
      ...s,
      count,
      percentage: Math.round((count / total) * 100),
    };
  });
});

// 方法：跳转
function goTo(path: string) {
  router.push(path);
}

// 方法：获取状态类型
function getStatusType(status: string) {
  const types: Record<string, "info" | "primary" | "success" | "danger"> = {
    pending: "info",
    processing: "primary",
    completed: "success",
    cancelled: "danger",
  };
  return types[status] || "info";
}

// 方法：获取状态标签
function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: "待处理",
    processing: "进行中",
    completed: "已完成",
    cancelled: "已取消",
  };
  return labels[status] || status;
}
</script>

<style scoped>
.dashboard {
  min-height: 100%;
}

.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  border-radius: 8px;
  margin-bottom: 16px;
  color: #fff;
}

.welcome-text h2 {
  font-size: 22px;
  font-weight: 500;
  margin: 0 0 8px;
}

.welcome-text p {
  font-size: 14px;
  opacity: 0.85;
  margin: 0;
}

.welcome-date {
  text-align: right;
}

.welcome-date .date {
  display: block;
  font-size: 16px;
  font-weight: 500;
}

.welcome-date .week {
  display: block;
  font-size: 14px;
  opacity: 0.85;
  margin-top: 4px;
}

.stat-row {
  margin-bottom: 16px;
}

.stat-row .el-col {
  margin-bottom: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  margin-right: 16px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #262626;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: #8c8c8c;
  margin-top: 4px;
}

.chart-row {
  margin-bottom: 16px;
}

.chart-row .el-col {
  margin-bottom: 16px;
}

.chart-card {
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 500;
  color: #262626;
}

.chart-content {
  padding: 8px 0;
}

.status-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
}

.status-item:not(:last-child) {
  border-bottom: 1px solid #f5f5f5;
}

.status-info {
  width: 90px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-label {
  font-size: 14px;
  color: #595959;
}

.status-bar-wrap {
  flex: 1;
  height: 8px;
  background: #f5f5f5;
  border-radius: 4px;
  margin: 0 16px;
  overflow: hidden;
}

.status-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s ease;
}

.status-count {
  width: 40px;
  text-align: right;
  font-size: 14px;
  font-weight: 500;
  color: #262626;
}

.table-row .el-col {
  margin-bottom: 16px;
}

.text-danger {
  color: #ff4d4f;
  font-weight: 500;
}

@media (max-width: 768px) {
  .welcome-section {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }

  .welcome-date {
    text-align: center;
  }

  .stat-card {
    padding: 16px;
  }

  .stat-icon {
    width: 48px;
    height: 48px;
    margin-right: 12px;
  }

  .stat-value {
    font-size: 24px;
  }
}
</style>
