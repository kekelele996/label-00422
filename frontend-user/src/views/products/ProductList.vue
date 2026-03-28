<template>
  <div class="product-list">
    <!-- 工具栏 -->
    <el-card shadow="never" class="toolbar-card">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索产品名称或分类"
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
            <el-option label="启用" value="active" />
            <el-option label="停用" value="inactive" />
          </el-select>
        </div>

        <div class="toolbar-right">
          <el-button
            type="danger"
            :disabled="selectedIds.length === 0"
            @click="handleBatchDelete"
          >
            <el-icon><Delete /></el-icon>
            <span class="btn-text">批量删除</span>
          </el-button>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            <span class="btn-text">新增</span>
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 数据表格 -->
    <el-card shadow="never" class="table-card">
      <el-table
        v-loading="loading"
        :data="displayProducts"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="name" label="产品名称" min-width="120">
          <template #default="{ row }">
            <span class="link-text" @click="handleView(row)">{{
              row.name
            }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column
          prop="specification"
          label="规格"
          width="100"
          show-overflow-tooltip
        />
        <el-table-column prop="price" label="单价" width="90">
          <template #default="{ row }">
            <span class="price">¥{{ row.price.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="90">
          <template #default="{ row }">
            <span :class="{ 'text-warning': row.stock < row.minStock }">
              {{ row.stock }} {{ row.unit }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              active-value="active"
              inactive-value="inactive"
              size="small"
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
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
          :total="filteredProducts.length"
          :layout="paginationLayout"
          background
          small
        />
      </div>
    </el-card>

    <!-- 详情抽屉 -->
    <el-drawer v-model="drawerVisible" title="产品详情" :size="drawerSize">
      <template v-if="currentProduct">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="产品名称">{{
            currentProduct.name
          }}</el-descriptions-item>
          <el-descriptions-item label="分类">{{
            currentProduct.category
          }}</el-descriptions-item>
          <el-descriptions-item label="规格">{{
            currentProduct.specification
          }}</el-descriptions-item>
          <el-descriptions-item label="单位">{{
            currentProduct.unit
          }}</el-descriptions-item>
          <el-descriptions-item label="单价"
            >¥{{ currentProduct.price.toFixed(2) }}</el-descriptions-item
          >
          <el-descriptions-item label="库存">{{
            currentProduct.stock
          }}</el-descriptions-item>
          <el-descriptions-item label="最低库存">{{
            currentProduct.minStock
          }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag
              :type="currentProduct.status === 'active' ? 'success' : 'info'"
              size="small"
            >
              {{ currentProduct.status === "active" ? "启用" : "停用" }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="描述">{{
            currentProduct.description || "暂无"
          }}</el-descriptions-item>
        </el-descriptions>
      </template>
    </el-drawer>

    <!-- 编辑弹窗 -->
    <el-dialog
      v-model="formDialogVisible"
      :title="isEdit ? '编辑产品' : '新增产品'"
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
            <el-form-item label="产品名称" prop="name">
              <el-input v-model="formData.name" placeholder="请输入产品名称" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="产品分类" prop="category">
              <el-select
                v-model="formData.category"
                placeholder="请选择"
                filterable
                allow-create
                style="width: 100%"
              >
                <el-option
                  v-for="cat in categories"
                  :key="cat"
                  :label="cat"
                  :value="cat"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="规格" prop="specification">
              <el-input
                v-model="formData.specification"
                placeholder="如：500g/袋"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="单位" prop="unit">
              <el-select
                v-model="formData.unit"
                placeholder="请选择"
                style="width: 100%"
              >
                <el-option label="个" value="个" />
                <el-option label="袋" value="袋" />
                <el-option label="瓶" value="瓶" />
                <el-option label="盒" value="盒" />
                <el-option label="箱" value="箱" />
                <el-option label="kg" value="kg" />
                <el-option label="L" value="L" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="单价" prop="price">
              <el-input-number
                v-model="formData.price"
                :min="0"
                :precision="2"
                :step="0.1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="库存数量" prop="stock">
              <el-input-number
                v-model="formData.stock"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="最低库存" prop="minStock">
              <el-input-number
                v-model="formData.minStock"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="formData.status">
                <el-radio value="active">启用</el-radio>
                <el-radio value="inactive">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="产品描述" prop="description">
              <el-input
                v-model="formData.description"
                type="textarea"
                :rows="3"
                placeholder="请输入产品描述"
              />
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

    <!-- 删除确认 -->
    <el-dialog v-model="deleteDialogVisible" title="删除确认" width="400px">
      <div class="delete-confirm">
        <el-icon class="warning-icon" :size="48"><WarningFilled /></el-icon>
        <p>{{ deleteMessage }}</p>
      </div>
      <template #footer>
        <el-button @click="deleteDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmDelete">确定删除</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from "vue";
import { ElMessage, type FormInstance, type FormRules } from "element-plus";
import { Plus, Search, WarningFilled, Delete } from "@element-plus/icons-vue";
import { useProductStore } from "@/stores/product";
import { useAppStore } from "@/stores/app";
import type { Product } from "@/types";

const productStore = useProductStore();
const appStore = useAppStore();

// 响应式计算
const isMobile = computed(() => appStore.isMobile);
const dialogWidth = computed(() => (isMobile.value ? "95%" : "700px"));
const drawerSize = computed(() => (isMobile.value ? "100%" : "400px"));
const paginationLayout = computed(() =>
  isMobile.value
    ? "total, prev, pager, next"
    : "total, sizes, prev, pager, next, jumper",
);

// 状态
const loading = ref(false);
const searchKeyword = ref("");
const statusFilter = ref("");
const currentPage = ref(1);
const pageSize = ref(10);
const selectedIds = ref<string[]>([]);
const drawerVisible = ref(false);
const currentProduct = ref<Product | null>(null);
const deleteDialogVisible = ref(false);
const deleteTarget = ref<string | string[]>("");

// 表单相关
const formDialogVisible = ref(false);
const formRef = ref<FormInstance>();
const submitting = ref(false);
const isEdit = ref(false);
const editId = ref("");

const categories = [
  "烘焙食品",
  "饮料",
  "乳制品",
  "肉制品",
  "调味品",
  "休闲食品",
  "其他",
];

const formData = reactive({
  name: "",
  category: "",
  specification: "",
  unit: "个",
  price: 0,
  stock: 0,
  minStock: 0,
  status: "active" as "active" | "inactive",
  description: "",
});

const rules: FormRules = {
  name: [{ required: true, message: "请输入产品名称", trigger: "blur" }],
  category: [{ required: true, message: "请选择分类", trigger: "change" }],
  specification: [{ required: true, message: "请输入规格", trigger: "blur" }],
  unit: [{ required: true, message: "请选择单位", trigger: "change" }],
  price: [{ required: true, message: "请输入单价", trigger: "blur" }],
  stock: [{ required: true, message: "请输入库存", trigger: "blur" }],
  minStock: [{ required: true, message: "请输入最低库存", trigger: "blur" }],
};

// 计算属性
const filteredProducts = computed(() => {
  let result = productStore.products;
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(keyword) ||
        p.category.toLowerCase().includes(keyword),
    );
  }
  if (statusFilter.value) {
    result = result.filter((p) => p.status === statusFilter.value);
  }
  return result;
});

const displayProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredProducts.value.slice(start, start + pageSize.value);
});

const deleteMessage = computed(() => {
  if (Array.isArray(deleteTarget.value)) {
    return `确定要删除选中的 ${deleteTarget.value.length} 个产品吗？`;
  }
  return "确定要删除该产品吗？此操作不可恢复。";
});

watch([searchKeyword, statusFilter], () => {
  currentPage.value = 1;
});

// 方法
function resetForm() {
  Object.assign(formData, {
    name: "",
    category: "",
    specification: "",
    unit: "个",
    price: 0,
    stock: 0,
    minStock: 0,
    status: "active",
    description: "",
  });
}

function handleSelectionChange(selection: Product[]) {
  selectedIds.value = selection.map((item) => item.id);
}

function handleAdd() {
  isEdit.value = false;
  editId.value = "";
  resetForm();
  formDialogVisible.value = true;
}

function handleEdit(row: Product) {
  isEdit.value = true;
  editId.value = row.id;
  Object.assign(formData, {
    name: row.name,
    category: row.category,
    specification: row.specification,
    unit: row.unit,
    price: row.price,
    stock: row.stock,
    minStock: row.minStock,
    status: row.status,
    description: row.description,
  });
  formDialogVisible.value = true;
}

function handleView(row: Product) {
  currentProduct.value = row;
  drawerVisible.value = true;
}

function handleStatusChange(row: Product) {
  productStore.updateProduct(row.id, { status: row.status });
  ElMessage.success(`产品已${row.status === "active" ? "启用" : "停用"}`);
}

function handleDelete(row: Product) {
  deleteTarget.value = row.id;
  deleteDialogVisible.value = true;
}

function handleBatchDelete() {
  deleteTarget.value = [...selectedIds.value];
  deleteDialogVisible.value = true;
}

function confirmDelete() {
  if (Array.isArray(deleteTarget.value)) {
    productStore.batchDelete(deleteTarget.value);
    ElMessage.success("批量删除成功");
    selectedIds.value = [];
  } else {
    productStore.deleteProduct(deleteTarget.value);
    ElMessage.success("删除成功");
  }
  deleteDialogVisible.value = false;
}

async function handleSubmit() {
  if (!formRef.value) return;
  await formRef.value.validate((valid) => {
    if (valid) {
      submitting.value = true;
      try {
        if (isEdit.value) {
          productStore.updateProduct(editId.value, formData);
          ElMessage.success("产品更新成功");
        } else {
          productStore.addProduct(formData);
          ElMessage.success("产品创建成功");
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
.product-list {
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
  flex-wrap: wrap;
  flex: 1;
}

.search-input {
  width: 200px;
}

.filter-select {
  width: 100px;
}

.toolbar-right {
  display: flex;
  gap: 8px;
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

  .toolbar-right {
    flex-shrink: 0;
  }
}
</style>
