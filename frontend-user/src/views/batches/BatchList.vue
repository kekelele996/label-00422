<template>
  <div class="batch-list">
    <el-card shadow="never">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索批次号或产品"
            :prefix-icon="Search"
            clearable
            class="search-input"
          />
          <el-select
            v-model="statusFilter"
            placeholder="状态"
            clearable
            class="filter-select"
          >
            <el-option label="待处理" value="pending" />
            <el-option label="进行中" value="processing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </div>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          <span class="btn-text">新增</span>
        </el-button>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-table v-loading="loading" :data="displayBatches">
        <el-table-column prop="batchNo" label="批次号" width="150">
          <template #default="{ row }">
            <span class="link-text" @click="handleView(row)">{{
              row.batchNo
            }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="productName"
          label="产品"
          min-width="120"
          show-overflow-tooltip
        />
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column prop="plannedDate" label="计划日期" width="110" />
        <el-table-column prop="operator" label="操作员" width="90" />
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">{{
              getStatusLabel(row.status)
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              link
              size="small"
              @click="handleStart(row)"
              >开始</el-button
            >
            <el-button
              v-if="row.status === 'processing'"
              type="success"
              link
              size="small"
              @click="handleComplete(row)"
              >完成</el-button
            >
            <el-button type="primary" link size="small" @click="handleEdit(row)"
              >编辑</el-button
            >
            <el-button
              v-if="row.status !== 'completed'"
              type="warning"
              link
              size="small"
              @click="handleCancel(row)"
              >取消</el-button
            >
            <el-button
              type="danger"
              link
              size="small"
              @click="handleDelete(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="filteredBatches.length"
          :layout="paginationLayout"
          background
          small
        />
      </div>
    </el-card>

    <el-drawer v-model="drawerVisible" title="批次详情" :size="drawerSize">
      <el-descriptions v-if="currentBatch" :column="1" border size="small">
        <el-descriptions-item label="批次号">{{
          currentBatch.batchNo
        }}</el-descriptions-item>
        <el-descriptions-item label="产品">{{
          currentBatch.productName
        }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{
          currentBatch.quantity
        }}</el-descriptions-item>
        <el-descriptions-item label="计划日期">{{
          currentBatch.plannedDate
        }}</el-descriptions-item>
        <el-descriptions-item label="完成日期">{{
          currentBatch.completedDate || "未完成"
        }}</el-descriptions-item>
        <el-descriptions-item label="操作员">{{
          currentBatch.operator
        }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentBatch.status)" size="small">{{
            getStatusLabel(currentBatch.status)
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">{{
          currentBatch.remark || "无"
        }}</el-descriptions-item>
      </el-descriptions>
    </el-drawer>

    <el-dialog
      v-model="formDialogVisible"
      :title="isEdit ? '编辑批次' : '新增批次'"
      :width="dialogWidth"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        :label-width="isMobile ? '80px' : '100px'"
        :label-position="isMobile ? 'top' : 'right'"
      >
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12">
            <el-form-item label="产品" prop="productId">
              <el-select
                v-model="formData.productId"
                placeholder="请选择"
                filterable
                style="width: 100%"
                @change="handleProductChange"
              >
                <el-option
                  v-for="p in products"
                  :key="p.id"
                  :label="p.name"
                  :value="p.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="数量" prop="quantity">
              <el-input-number
                v-model="formData.quantity"
                :min="1"
                :step="10"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="计划日期" prop="plannedDate">
              <el-date-picker
                v-model="formData.plannedDate"
                type="date"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="操作员" prop="operator">
              <el-input v-model="formData.operator" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="formData.status" style="width: 100%">
                <el-option label="待处理" value="pending" />
                <el-option label="进行中" value="processing" />
                <el-option label="已完成" value="completed" />
                <el-option label="已取消" value="cancelled" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="formData.remark" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="formDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit"
          >确定</el-button
        >
      </template>
    </el-dialog>

    <el-dialog v-model="deleteDialogVisible" title="删除确认" width="400px">
      <div class="delete-confirm">
        <el-icon class="warning-icon" :size="48"><WarningFilled /></el-icon>
        <p>确定要删除该批次吗？</p>
      </div>
      <template #footer>
        <el-button @click="deleteDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmDelete">删除</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from "vue";
import { ElMessage, type FormInstance, type FormRules } from "element-plus";
import { Plus, Search, WarningFilled } from "@element-plus/icons-vue";
import { useBatchStore } from "@/stores/batch";
import { useProductStore } from "@/stores/product";
import { useAppStore } from "@/stores/app";
import type { ProductionBatch } from "@/types";
import { formatDate } from "@/utils/storage";

const batchStore = useBatchStore();
const productStore = useProductStore();
const appStore = useAppStore();

const isMobile = computed(() => appStore.isMobile);
const dialogWidth = computed(() => (isMobile.value ? "95%" : "650px"));
const drawerSize = computed(() => (isMobile.value ? "100%" : "400px"));
const paginationLayout = computed(() =>
  isMobile.value
    ? "total, prev, pager, next"
    : "total, sizes, prev, pager, next, jumper",
);
const products = computed(() =>
  productStore.products.filter((p) => p.status === "active"),
);

const loading = ref(false);
const searchKeyword = ref("");
const statusFilter = ref("");
const currentPage = ref(1);
const pageSize = ref(10);
const drawerVisible = ref(false);
const currentBatch = ref<ProductionBatch | null>(null);
const deleteDialogVisible = ref(false);
const deleteTargetId = ref("");
const formDialogVisible = ref(false);
const formRef = ref<FormInstance>();
const submitting = ref(false);
const isEdit = ref(false);
const editId = ref("");

const formData = reactive({
  productId: "",
  productName: "",
  quantity: 100,
  plannedDate: formatDate(new Date(), "YYYY-MM-DD"),
  completedDate: null as string | null,
  status: "pending" as "pending" | "processing" | "completed" | "cancelled",
  operator: "",
  remark: "",
});

const rules: FormRules = {
  productId: [{ required: true, message: "请选择产品", trigger: "change" }],
  quantity: [{ required: true, message: "请输入数量", trigger: "blur" }],
  plannedDate: [{ required: true, message: "请选择日期", trigger: "change" }],
  operator: [{ required: true, message: "请输入操作员", trigger: "blur" }],
};

const filteredBatches = computed(() => {
  let result = batchStore.batches;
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

const displayBatches = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredBatches.value.slice(start, start + pageSize.value);
});

watch([searchKeyword, statusFilter], () => {
  currentPage.value = 1;
});

function getStatusType(
  status: string,
): "info" | "primary" | "success" | "danger" {
  const map: Record<string, "info" | "primary" | "success" | "danger"> = {
    pending: "info",
    processing: "primary",
    completed: "success",
    cancelled: "danger",
  };
  return map[status] || "info";
}

function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    pending: "待处理",
    processing: "进行中",
    completed: "已完成",
    cancelled: "已取消",
  };
  return map[status] || status;
}

function resetForm() {
  Object.assign(formData, {
    productId: "",
    productName: "",
    quantity: 100,
    plannedDate: formatDate(new Date(), "YYYY-MM-DD"),
    completedDate: null,
    status: "pending",
    operator: "",
    remark: "",
  });
}

function handleProductChange(id: string) {
  const product = products.value.find((p) => p.id === id);
  if (product) formData.productName = product.name;
}

function handleAdd() {
  isEdit.value = false;
  editId.value = "";
  resetForm();
  formDialogVisible.value = true;
}
function handleEdit(row: ProductionBatch) {
  isEdit.value = true;
  editId.value = row.id;
  Object.assign(formData, row);
  formDialogVisible.value = true;
}
function handleView(row: ProductionBatch) {
  currentBatch.value = row;
  drawerVisible.value = true;
}
function handleStart(row: ProductionBatch) {
  batchStore.updateBatchStatus(row.id, "processing");
  ElMessage.success("已开始生产");
}
function handleComplete(row: ProductionBatch) {
  batchStore.updateBatchStatus(row.id, "completed");
  ElMessage.success("已完成");
}
function handleCancel(row: ProductionBatch) {
  batchStore.updateBatchStatus(row.id, "cancelled");
  ElMessage.warning("已取消");
}
function handleDelete(row: ProductionBatch) {
  deleteTargetId.value = row.id;
  deleteDialogVisible.value = true;
}
function confirmDelete() {
  batchStore.deleteBatch(deleteTargetId.value);
  ElMessage.success("删除成功");
  deleteDialogVisible.value = false;
}

async function handleSubmit() {
  if (!formRef.value) return;
  await formRef.value.validate((valid) => {
    if (valid) {
      submitting.value = true;
      try {
        if (isEdit.value) {
          batchStore.updateBatch(editId.value, formData);
          ElMessage.success("更新成功");
        } else {
          batchStore.addBatch(formData);
          ElMessage.success("创建成功");
        }
        formDialogVisible.value = false;
      } finally {
        submitting.value = false;
      }
    }
  });
}
</script>

<style scoped>
.batch-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.toolbar-left {
  display: flex;
  gap: 12px;
  flex: 1;
}
.search-input {
  width: 200px;
}
.filter-select {
  width: 100px;
}
.link-text {
  color: #1890ff;
  cursor: pointer;
}
.link-text:hover {
  text-decoration: underline;
}
.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
.delete-confirm {
  text-align: center;
  padding: 20px 0;
}
.warning-icon {
  color: #faad14;
  margin-bottom: 16px;
}
.delete-confirm p {
  font-size: 16px;
  color: #595959;
  margin: 0;
}
@media (max-width: 768px) {
  .toolbar {
    flex-direction: row;
    flex-wrap: wrap;
  }
  .toolbar-left {
    flex: 1;
    min-width: 0;
  }
  .search-input {
    flex: 1;
    width: auto;
    min-width: 100px;
  }
  .filter-select {
    width: 80px;
  }
}
</style>
