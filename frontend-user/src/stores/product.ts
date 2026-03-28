import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { Product } from "@/types";
import { storage, generateId, getCurrentTime } from "@/utils/storage";

const STORAGE_KEY = "products";

// 初始化示例数据
const initialProducts: Product[] = [
  {
    id: generateId(),
    name: "有机全麦面包",
    category: "烘焙食品",
    specification: "500g/袋",
    unit: "袋",
    price: 15.8,
    stock: 200,
    minStock: 50,
    status: "active",
    description: "采用有机全麦粉制作，无添加剂",
    createdAt: getCurrentTime(),
    updatedAt: getCurrentTime(),
  },
  {
    id: generateId(),
    name: "鲜榨橙汁",
    category: "饮料",
    specification: "1L/瓶",
    unit: "瓶",
    price: 28.0,
    stock: 150,
    minStock: 30,
    status: "active",
    description: "100%鲜榨橙汁，不含防腐剂",
    createdAt: getCurrentTime(),
    updatedAt: getCurrentTime(),
  },
  {
    id: generateId(),
    name: "原味酸奶",
    category: "乳制品",
    specification: "200ml/杯",
    unit: "杯",
    price: 6.5,
    stock: 20,
    minStock: 100,
    status: "active",
    description: "新鲜牛奶发酵，富含益生菌",
    createdAt: getCurrentTime(),
    updatedAt: getCurrentTime(),
  },
];

export const useProductStore = defineStore(
  "product",
  () => {
    // 状态
    const products = ref<Product[]>(storage.get(STORAGE_KEY, initialProducts));
    const loading = ref(false);
    const searchKeyword = ref("");

    // 计算属性：过滤后的产品列表
    const filteredProducts = computed(() => {
      if (!searchKeyword.value) return products.value;
      const keyword = searchKeyword.value.toLowerCase();
      return products.value.filter(
        (p) =>
          p.name.toLowerCase().includes(keyword) ||
          p.category.toLowerCase().includes(keyword),
      );
    });

    // 计算属性：产品总数
    const totalCount = computed(() => products.value.length);

    // 计算属性：低库存产品数
    const lowStockCount = computed(
      () => products.value.filter((p) => p.stock < p.minStock).length,
    );

    // 计算属性：活跃产品数
    const activeCount = computed(
      () => products.value.filter((p) => p.status === "active").length,
    );

    // 保存到本地存储
    function saveToStorage() {
      storage.set(STORAGE_KEY, products.value);
    }

    // 获取单个产品
    function getProductById(id: string): Product | undefined {
      return products.value.find((p) => p.id === id);
    }

    // 新增产品
    function addProduct(
      product: Omit<Product, "id" | "createdAt" | "updatedAt">,
    ) {
      const newProduct: Product = {
        ...product,
        id: generateId(),
        createdAt: getCurrentTime(),
        updatedAt: getCurrentTime(),
      };
      products.value.unshift(newProduct);
      saveToStorage();
      return newProduct;
    }

    // 更新产品
    function updateProduct(id: string, data: Partial<Product>) {
      const index = products.value.findIndex((p) => p.id === id);
      if (index > -1) {
        products.value[index] = {
          ...products.value[index],
          ...data,
          updatedAt: getCurrentTime(),
        };
        saveToStorage();
        return products.value[index];
      }
      return null;
    }

    // 删除产品
    function deleteProduct(id: string) {
      const index = products.value.findIndex((p) => p.id === id);
      if (index > -1) {
        products.value.splice(index, 1);
        saveToStorage();
        return true;
      }
      return false;
    }

    // 批量删除
    function batchDelete(ids: string[]) {
      products.value = products.value.filter((p) => !ids.includes(p.id));
      saveToStorage();
    }

    // 设置搜索关键词
    function setSearchKeyword(keyword: string) {
      searchKeyword.value = keyword;
    }

    return {
      products,
      loading,
      searchKeyword,
      filteredProducts,
      totalCount,
      lowStockCount,
      activeCount,
      getProductById,
      addProduct,
      updateProduct,
      deleteProduct,
      batchDelete,
      setSearchKeyword,
    };
  },
  {
    persist: false, // 使用自定义存储逻辑
  },
);
