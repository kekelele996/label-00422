// 产品类型
export interface Product {
  id: string;
  name: string;
  category: string;
  specification: string;
  unit: string;
  price: number;
  stock: number;
  minStock: number;
  status: "active" | "inactive";
  description: string;
  createdAt: string;
  updatedAt: string;
}

// 生产批次类型
export interface ProductionBatch {
  id: string;
  batchNo: string;
  productId: string;
  productName: string;
  quantity: number;
  plannedDate: string;
  completedDate: string | null;
  status: "pending" | "processing" | "completed" | "cancelled";
  operator: string;
  remark: string;
  createdAt: string;
  updatedAt: string;
}

// 原料类型
export interface Material {
  id: string;
  name: string;
  category: string;
  supplier: string;
  unit: string;
  stock: number;
  minStock: number;
  price: number;
  expiryDate: string;
  status: "normal" | "low" | "expired";
  createdAt: string;
  updatedAt: string;
}

// 分页参数
export interface PageParams {
  page: number;
  pageSize: number;
  total: number;
}

// API 响应类型
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 列表响应类型
export interface ListResponse<T> {
  list: T[];
  total: number;
}

// 统计数据类型
export interface Statistics {
  totalProducts: number;
  totalBatches: number;
  totalMaterials: number;
  lowStockProducts: number;
  pendingBatches: number;
  lowStockMaterials: number;
}
