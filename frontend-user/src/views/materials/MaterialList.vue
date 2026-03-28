<template>
  <div class="material-list">
    <el-card shadow="never">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索原料"
            :prefix-icon="Search"
            clearable
            class="search-input"
          />
          <el-select
            v-model="categoryFilter"
            placeholder="分类"
            clearable
            class="filter-select"
          >
            <el-option
              v-for="cat in categories"
              :key="cat"
              :label="cat"
              :value="cat"
            />
          </el-select>
        </div>
        <el-button type="primary" @click="handleAdd"
          ><el-icon><Plus /></el-icon
          ><span class="btn-text">新增</span></el-button
        >
      </div>
    </el-card>
    <el-card shadow="never">
      <el-table v-loading="loading" :data="displayMaterials">
        <el-table-column prop="name" label="原料名称" min-width="120">
          <template #default="{ row }"
            ><span class="link-text" @click="handleView(row)">{{
              row.name
            }}</span></template
          >
        </el-table-column>
        <el-table-column prop="category" label="分类" width="90" />
        <el-table-column
          prop="supplier"
          label="供应商"
          width="120"
          show-overflow-tooltip
        />
        <el-table-column prop="stock" label="库存" width="90">
          <template #default="{ row }"
            ><span :class="getStockClass(row)"
              >{{ row.stock }} {{ row.unit }}</span
            ></template
          >
        </el-table-column>
        <el-table-column prop="price" label="单价" width="90">
          <template #default="{ row }"
            ><span class="price">{{ row.price.toFixed(2) }}</span></template
          >
        </el-table-column>
        <el-table-column prop="expiryDate" label="保质期至" width="110" />
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }"
            ><el-tag :type="getStatusType(row.status)" size="small">{{
              getStatusLabel(row.status)
            }}</el-tag></template
          >
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              type="success"
              link
              size="small"
              @click="handleStock(row, 'in')"
              >入库</el-button
            >
            <el-button
              type="warning"
              link
              size="small"
              @click="handleStock(row, 'out')"
              >出库</el-button
            >
            <el-button type="primary" link size="small" @click="handleEdit(row)"
              >编辑</el-button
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
          :total="filteredMaterials.length"
          :layout="paginationLayout"
          background
          small
        />
      </div>
    </el-card>
    <el-drawer v-model="drawerVisible" title="原料详情" :size="drawerSize">
      <el-descriptions v-if="currentMaterial" :column="1" border size="small">
        <el-descriptions-item label="原料名称">{{
          currentMaterial.name
        }}</el-descriptions-item>
        <el-descriptions-item label="分类">{{
          currentMaterial.category
        }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{
          currentMaterial.supplier
        }}</el-descriptions-item>
        <el-descriptions-item label="库存"
          ><span :class="getStockClass(currentMaterial)"
            >{{ currentMaterial.stock }} {{ currentMaterial.unit }}</span
          ></el-descriptions-item
        >
        <el-descriptions-item label="单价">{{
          currentMaterial.price.toFixed(2)
        }}</el-descriptions-item>
        <el-descriptions-item label="保质期至">{{
          currentMaterial.expiryDate
        }}</el-descriptions-item>
        <el-descriptions-item label="状态"
          ><el-tag :type="getStatusType(currentMaterial.status)" size="small">{{
            getStatusLabel(currentMaterial.status)
          }}</el-tag></el-descriptions-item
        >
      </el-descriptions>
    </el-drawer>
    <el-dialog
      v-model="formDialogVisible"
      :title="isEdit ? '编辑原料' : '新增原料'"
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
          <el-col :xs="24" :sm="12"
            ><el-form-item label="原料名称" prop="name"
              ><el-input
                v-model="formData.name"
                placeholder="请输入" /></el-form-item
          ></el-col>
          <el-col :xs="24" :sm="12"
            ><el-form-item label="分类" prop="category"
              ><el-select
                v-model="formData.category"
                placeholder="请选择"
                filterable
                allow-create
                style="width: 100%"
                ><el-option
                  v-for="c in categoryOptions"
                  :key="c"
                  :label="c"
                  :value="c" /></el-select></el-form-item
          ></el-col>
          <el-col :xs="24" :sm="12"
            ><el-form-item label="供应商" prop="supplier"
              ><el-input
                v-model="formData.supplier"
                placeholder="请输入" /></el-form-item
          ></el-col>
          <el-col :xs="24" :sm="12"
            ><el-form-item label="单位" prop="unit"
              ><el-select v-model="formData.unit" style="width: 100%"
                ><el-option label="kg" value="kg" /><el-option
                  label="g"
                  value="g" /><el-option label="L" value="L" /><el-option
                  label="个"
                  value="个" /></el-select></el-form-item
          ></el-col>
          <el-col :xs="24" :sm="12"
            ><el-form-item label="库存" prop="stock"
              ><el-input-number
                v-model="formData.stock"
                :min="0"
                style="width: 100%" /></el-form-item
          ></el-col>
          <el-col :xs="24" :sm="12"
            ><el-form-item label="最低库存" prop="minStock"
              ><el-input-number
                v-model="formData.minStock"
                :min="0"
                style="width: 100%" /></el-form-item
          ></el-col>
          <el-col :xs="24" :sm="12"
            ><el-form-item label="单价" prop="price"
              ><el-input-number
                v-model="formData.price"
                :min="0"
                :precision="2"
                style="width: 100%" /></el-form-item
          ></el-col>
          <el-col :xs="24" :sm="12"
            ><el-form-item label="保质期至" prop="expiryDate"
              ><el-date-picker
                v-model="formData.expiryDate"
                type="date"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%" /></el-form-item
          ></el-col>
        </el-row>
      </el-form>
      <template #footer
        ><el-button @click="formDialogVisible = false">取消</el-button
        ><el-button type="primary" :loading="submitting" @click="handleSubmit"
          >确定</el-button
        ></template
      >
    </el-dialog>
    <el-dialog
      v-model="stockDialogVisible"
      :title="stockType === 'in' ? '入库' : '出库'"
      width="400px"
    >
      <el-form label-width="80px">
        <el-form-item label="原料">{{ stockMaterial?.name }}</el-form-item>
        <el-form-item label="当前库存"
          >{{ stockMaterial?.stock }} {{ stockMaterial?.unit }}</el-form-item
        >
        <el-form-item label="数量"
          ><el-input-number
            v-model="stockForm.quantity"
            :min="1"
            :max="stockType === 'out' ? stockMaterial?.stock : 99999"
            style="width: 100%"
        /></el-form-item>
      </el-form>
      <template #footer
        ><el-button @click="stockDialogVisible = false">取消</el-button
        ><el-button type="primary" @click="confirmStock"
          >确定</el-button
        ></template
      >
    </el-dialog>
    <el-dialog v-model="deleteDialogVisible" title="删除确认" width="400px">
      <div class="delete-confirm">
        <el-icon class="warning-icon" :size="48"><WarningFilled /></el-icon>
        <p>确定要删除该原料吗？</p>
      </div>
      <template #footer
        ><el-button @click="deleteDialogVisible = false">取消</el-button
        ><el-button type="danger" @click="confirmDelete"
          >删除</el-button
        ></template
      >
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, computed, watch } from "vue";
import { ElMessage, type FormInstance, type FormRules } from "element-plus";
import { Plus, Search, WarningFilled } from "@element-plus/icons-vue";
import { useMaterialStore } from "@/stores/material";
import { useAppStore } from "@/stores/app";
import type { Material } from "@/types";
const materialStore = useMaterialStore();
const appStore = useAppStore();
const isMobile = computed(() => appStore.isMobile);
const dialogWidth = computed(() => (isMobile.value ? "95%" : "650px"));
const drawerSize = computed(() => (isMobile.value ? "100%" : "400px"));
const paginationLayout = computed(() =>
  isMobile.value
    ? "total, prev, pager, next"
    : "total, sizes, prev, pager, next, jumper",
);
const loading = ref(false);
const searchKeyword = ref("");
const categoryFilter = ref("");
const currentPage = ref(1);
const pageSize = ref(10);
const drawerVisible = ref(false);
const currentMaterial = ref<Material | null>(null);
const deleteDialogVisible = ref(false);
const deleteTargetId = ref("");
const formDialogVisible = ref(false);
const formRef = ref<FormInstance>();
const submitting = ref(false);
const isEdit = ref(false);
const editId = ref("");
const stockDialogVisible = ref(false);
const stockType = ref<"in" | "out">("in");
const stockMaterial = ref<Material | null>(null);
const stockForm = reactive({ quantity: 1 });
const categoryOptions = [
  "面粉",
  "糖类",
  "油脂",
  "乳制品",
  "调味料",
  "添加剂",
  "包装材料",
  "其他",
];
const formData = reactive({
  name: "",
  category: "",
  supplier: "",
  unit: "kg",
  stock: 0,
  minStock: 0,
  price: 0,
  expiryDate: "",
  status: "normal" as "normal" | "low" | "expired",
});
const rules: FormRules = {
  name: [{ required: true, message: "请输入原料名称", trigger: "blur" }],
  category: [{ required: true, message: "请选择分类", trigger: "change" }],
  supplier: [{ required: true, message: "请输入供应商", trigger: "blur" }],
  unit: [{ required: true, message: "请选择单位", trigger: "change" }],
  price: [{ required: true, message: "请输入单价", trigger: "blur" }],
};
const categories = computed(() =>
  Array.from(new Set(materialStore.materials.map((m) => m.category))),
);
const filteredMaterials = computed(() => {
  let result = materialStore.materials;
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase();
    result = result.filter(
      (m) =>
        m.name.toLowerCase().includes(keyword) ||
        m.supplier.toLowerCase().includes(keyword),
    );
  }
  if (categoryFilter.value)
    result = result.filter((m) => m.category === categoryFilter.value);
  return result;
});
const displayMaterials = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredMaterials.value.slice(start, start + pageSize.value);
});
watch([searchKeyword, categoryFilter], () => {
  currentPage.value = 1;
});
function getStatusType(status: string): "success" | "warning" | "danger" {
  const map: Record<string, "success" | "warning" | "danger"> = {
    normal: "success",
    low: "warning",
    expired: "danger",
  };
  return map[status] || "success";
}
function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    normal: "正常",
    low: "库存不足",
    expired: "已过期",
  };
  return map[status] || status;
}
function getStockClass(row: Material) {
  return row.stock <= row.minStock ? "text-warning" : "";
}
function resetForm() {
  Object.assign(formData, {
    name: "",
    category: "",
    supplier: "",
    unit: "kg",
    stock: 0,
    minStock: 0,
    price: 0,
    expiryDate: "",
    status: "normal",
  });
}
function handleAdd() {
  isEdit.value = false;
  editId.value = "";
  resetForm();
  formDialogVisible.value = true;
}
function handleEdit(row: Material) {
  isEdit.value = true;
  editId.value = row.id;
  Object.assign(formData, row);
  formDialogVisible.value = true;
}
function handleView(row: Material) {
  currentMaterial.value = row;
  drawerVisible.value = true;
}
function handleDelete(row: Material) {
  deleteTargetId.value = row.id;
  deleteDialogVisible.value = true;
}
function confirmDelete() {
  materialStore.deleteMaterial(deleteTargetId.value);
  ElMessage.success("删除成功");
  deleteDialogVisible.value = false;
}
function handleStock(row: Material, type: "in" | "out") {
  stockMaterial.value = row;
  stockType.value = type;
  stockForm.quantity = 1;
  stockDialogVisible.value = true;
}
function confirmStock() {
  if (!stockMaterial.value) return;
  const newStock =
    stockType.value === "in"
      ? stockMaterial.value.stock + stockForm.quantity
      : stockMaterial.value.stock - stockForm.quantity;
  materialStore.updateMaterial(stockMaterial.value.id, { stock: newStock });
  ElMessage.success(stockType.value === "in" ? "入库成功" : "出库成功");
  stockDialogVisible.value = false;
}
async function handleSubmit() {
  if (!formRef.value) return;
  await formRef.value.validate((valid) => {
    if (valid) {
      submitting.value = true;
      try {
        if (isEdit.value) {
          materialStore.updateMaterial(editId.value, formData);
          ElMessage.success("更新成功");
        } else {
          materialStore.addMaterial(formData);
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
.material-list {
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
.price {
  color: #ff4d4f;
  font-weight: 500;
}
.text-warning {
  color: #faad14;
  font-weight: 500;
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
