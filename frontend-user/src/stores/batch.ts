import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { ProductionBatch } from "@/types";
import {
  storage,
  generateId,
  getCurrentTime,
  formatDate,
} from "@/utils/storage";

const STORAGE_KEY = "batches";

// 生成批次号
function generateBatchNo(): string {
  const date = new Date();
  const dateStr = formatDate(date, "YYYYMMDD");
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");
  return `PC${dateStr}${random}`;
}

// 初始化示例数据
const initialBatches: ProductionBatch[] = [
  {
    id: generateId(),
    batchNo: generateBatchNo(),
    productId: "1",
    productName: "有机全麦面包",
    quantity: 500,
    plannedDate: formatDate(new Date(), "YYYY-MM-DD"),
    completedDate: null,
    status: "processing",
    operator: "张三",
    remark: "正常生产中",
    createdAt: getCurrentTime(),
    updatedAt: getCurrentTime(),
  },
  {
    id: generateId(),
    batchNo: generateBatchNo(),
    productId: "2",
    productName: "鲜榨橙汁",
    quantity: 300,
    plannedDate: formatDate(new Date(Date.now() - 86400000), "YYYY-MM-DD"),
    completedDate: formatDate(new Date(), "YYYY-MM-DD"),
    status: "completed",
    operator: "李四",
    remark: "已完成生产",
    createdAt: getCurrentTime(),
    updatedAt: getCurrentTime(),
  },
];

export const useBatchStore = defineStore("batch", () => {
  // 状态
  const batches = ref<ProductionBatch[]>(
    storage.get(STORAGE_KEY, initialBatches),
  );
  const loading = ref(false);
  const searchKeyword = ref("");
  const statusFilter = ref<string>("");

  // 计算属性：过滤后的批次列表
  const filteredBatches = computed(() => {
    let result = batches.value;

    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase();
      result = result.filter(
        (b) =>
          b.batchNo.toLowerCase().includes(keyword) ||
          b.productName.toLowerCase().includes(keyword),
      );
    }

    if (statusFilter.value) {
      result = result.filter((b) => b.status === statusFilter.value);
    }

    return result;
  });

  // 计算属性：批次总数
  const totalCount = computed(() => batches.value.length);

  // 计算属性：待处理批次数
  const pendingCount = computed(
    () => batches.value.filter((b) => b.status === "pending").length,
  );

  // 计算属性：进行中批次数
  const processingCount = computed(
    () => batches.value.filter((b) => b.status === "processing").length,
  );

  // 保存到本地存储
  function saveToStorage() {
    storage.set(STORAGE_KEY, batches.value);
  }

  // 获取单个批次
  function getBatchById(id: string): ProductionBatch | undefined {
    return batches.value.find((b) => b.id === id);
  }

  // 新增批次
  function addBatch(
    batch: Omit<ProductionBatch, "id" | "batchNo" | "createdAt" | "updatedAt">,
  ) {
    const newBatch: ProductionBatch = {
      ...batch,
      id: generateId(),
      batchNo: generateBatchNo(),
      createdAt: getCurrentTime(),
      updatedAt: getCurrentTime(),
    };
    batches.value.unshift(newBatch);
    saveToStorage();
    return newBatch;
  }

  // 更新批次
  function updateBatch(id: string, data: Partial<ProductionBatch>) {
    const index = batches.value.findIndex((b) => b.id === id);
    if (index > -1) {
      batches.value[index] = {
        ...batches.value[index],
        ...data,
        updatedAt: getCurrentTime(),
      };
      saveToStorage();
      return batches.value[index];
    }
    return null;
  }

  // 删除批次
  function deleteBatch(id: string) {
    const index = batches.value.findIndex((b) => b.id === id);
    if (index > -1) {
      batches.value.splice(index, 1);
      saveToStorage();
      return true;
    }
    return false;
  }

  // 更新批次状态
  function updateBatchStatus(id: string, status: ProductionBatch["status"]) {
    const batch = batches.value.find((b) => b.id === id);
    if (batch) {
      batch.status = status;
      if (status === "completed") {
        batch.completedDate = formatDate(new Date(), "YYYY-MM-DD");
      }
      batch.updatedAt = getCurrentTime();
      saveToStorage();
      return batch;
    }
    return null;
  }

  // 设置搜索关键词
  function setSearchKeyword(keyword: string) {
    searchKeyword.value = keyword;
  }

  // 设置状态过滤
  function setStatusFilter(status: string) {
    statusFilter.value = status;
  }

  return {
    batches,
    loading,
    searchKeyword,
    statusFilter,
    filteredBatches,
    totalCount,
    pendingCount,
    processingCount,
    getBatchById,
    addBatch,
    updateBatch,
    deleteBatch,
    updateBatchStatus,
    setSearchKeyword,
    setStatusFilter,
  };
});
