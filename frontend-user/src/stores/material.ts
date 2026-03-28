import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { Material } from "@/types";
import {
  storage,
  generateId,
  getCurrentTime,
  formatDate,
} from "@/utils/storage";

const STORAGE_KEY = "materials";

// 初始化示例数据
const initialMaterials: Material[] = [
  {
    id: generateId(),
    name: "有机全麦粉",
    category: "面粉类",
    supplier: "绿色农场有限公司",
    unit: "kg",
    stock: 500,
    minStock: 100,
    price: 8.5,
    expiryDate: formatDate(new Date(Date.now() + 90 * 86400000), "YYYY-MM-DD"),
    status: "normal",
    createdAt: getCurrentTime(),
    updatedAt: getCurrentTime(),
  },
  {
    id: generateId(),
    name: "新鲜橙子",
    category: "水果类",
    supplier: "阳光果园",
    unit: "kg",
    stock: 50,
    minStock: 100,
    price: 12.0,
    expiryDate: formatDate(new Date(Date.now() + 7 * 86400000), "YYYY-MM-DD"),
    status: "low",
    createdAt: getCurrentTime(),
    updatedAt: getCurrentTime(),
  },
  {
    id: generateId(),
    name: "鲜牛奶",
    category: "乳制品",
    supplier: "优质牧场",
    unit: "L",
    stock: 200,
    minStock: 50,
    price: 6.0,
    expiryDate: formatDate(new Date(Date.now() + 3 * 86400000), "YYYY-MM-DD"),
    status: "normal",
    createdAt: getCurrentTime(),
    updatedAt: getCurrentTime(),
  },
];

export const useMaterialStore = defineStore("material", () => {
  // 状态
  const materials = ref<Material[]>(storage.get(STORAGE_KEY, initialMaterials));
  const loading = ref(false);
  const searchKeyword = ref("");
  const categoryFilter = ref<string>("");

  // 计算属性：过滤后的原料列表
  const filteredMaterials = computed(() => {
    let result = materials.value;

    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase();
      result = result.filter(
        (m) =>
          m.name.toLowerCase().includes(keyword) ||
          m.supplier.toLowerCase().includes(keyword),
      );
    }

    if (categoryFilter.value) {
      result = result.filter((m) => m.category === categoryFilter.value);
    }

    return result;
  });

  // 计算属性：原料总数
  const totalCount = computed(() => materials.value.length);

  // 计算属性：低库存原料数
  const lowStockCount = computed(
    () => materials.value.filter((m) => m.stock < m.minStock).length,
  );

  // 计算属性：所有分类
  const categories = computed(() => {
    const cats = new Set(materials.value.map((m) => m.category));
    return Array.from(cats);
  });

  // 保存到本地存储
  function saveToStorage() {
    storage.set(STORAGE_KEY, materials.value);
  }

  // 检查并更新原料状态
  function checkMaterialStatus(material: Material): Material["status"] {
    const today = new Date();
    const expiryDate = new Date(material.expiryDate);

    if (expiryDate < today) {
      return "expired";
    }
    if (material.stock < material.minStock) {
      return "low";
    }
    return "normal";
  }

  // 获取单个原料
  function getMaterialById(id: string): Material | undefined {
    return materials.value.find((m) => m.id === id);
  }

  // 新增原料
  function addMaterial(
    material: Omit<Material, "id" | "status" | "createdAt" | "updatedAt">,
  ) {
    const newMaterial: Material = {
      ...material,
      id: generateId(),
      status: "normal",
      createdAt: getCurrentTime(),
      updatedAt: getCurrentTime(),
    };
    newMaterial.status = checkMaterialStatus(newMaterial);
    materials.value.unshift(newMaterial);
    saveToStorage();
    return newMaterial;
  }

  // 更新原料
  function updateMaterial(id: string, data: Partial<Material>) {
    const index = materials.value.findIndex((m) => m.id === id);
    if (index > -1) {
      materials.value[index] = {
        ...materials.value[index],
        ...data,
        updatedAt: getCurrentTime(),
      };
      materials.value[index].status = checkMaterialStatus(
        materials.value[index],
      );
      saveToStorage();
      return materials.value[index];
    }
    return null;
  }

  // 删除原料
  function deleteMaterial(id: string) {
    const index = materials.value.findIndex((m) => m.id === id);
    if (index > -1) {
      materials.value.splice(index, 1);
      saveToStorage();
      return true;
    }
    return false;
  }

  // 更新库存
  function updateStock(id: string, quantity: number) {
    const material = materials.value.find((m) => m.id === id);
    if (material) {
      material.stock = Math.max(0, material.stock + quantity);
      material.status = checkMaterialStatus(material);
      material.updatedAt = getCurrentTime();
      saveToStorage();
      return material;
    }
    return null;
  }

  // 设置搜索关键词
  function setSearchKeyword(keyword: string) {
    searchKeyword.value = keyword;
  }

  // 设置分类过滤
  function setCategoryFilter(category: string) {
    categoryFilter.value = category;
  }

  return {
    materials,
    loading,
    searchKeyword,
    categoryFilter,
    filteredMaterials,
    totalCount,
    lowStockCount,
    categories,
    getMaterialById,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    updateStock,
    setSearchKeyword,
    setCategoryFilter,
  };
});
