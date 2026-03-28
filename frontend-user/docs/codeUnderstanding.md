# Pinia 状态管理与本地持久化协作机制分析

## 一、各 Store 持久化配置表

| Store 名 | localStorage Key | 初始化数据来源 | 触发持久化的时机 |
|---------|----------------|-------------|----------------|
| useProductStore | `food_production_products` | 模块加载时生成的 `initialProducts` 示例数据 | `addProduct()`、`updateProduct()`、`deleteProduct()`、`batchDelete()` 调用时手动调用 `saveToStorage()` |
| useBatchStore | `food_production_batches` | 模块加载时生成的 `initialBatches` 示例数据 | `addBatch()`、`updateBatch()`、`deleteBatch()`、`updateBatchStatus()` 调用时手动调用 `saveToStorage()` |
| useMaterialStore | `food_production_materials` | 模块加载时生成的 `initialMaterials` 示例数据 | `addMaterial()`、`updateMaterial()`、`deleteMaterial()`、`updateStock()` 调用时手动调用 `saveToStorage()` |
| useUserStore | `food_production_user_info` | `null`（无示例数据） | `login()` 成功时调用 `storage.set()`、`logout()` 时调用 `storage.remove()` |

## 二、懒初始化机制数据流

1. **模块加载阶段**：各 Store 模块被导入时，立即执行 `generateId()` 和 `getCurrentTime()` 创建示例数据数组（`initialProducts`/`initialBatches`/`initialMaterials`）
2. **Store 初始化阶段**：调用 `defineStore()` 时，在 Setup 函数中执行 `storage.get(STORAGE_KEY, initialXxx)`
3. **懒初始化判断**：
   - 若 `localStorage` 中存在对应 Key 的数据，解析 JSON 并返回
   - 若不存在或解析失败，直接返回模块加载时创建的示例数据
4. **首次持久化时机**：首次数据变更（增删改操作）时调用 `saveToStorage()`，才真正将数据写入 `localStorage`

## 三、潜在风险点

1. **示例数据 ID 冲突风险**：模块加载时 `generateId()` 基于 `Date.now()`，多 Store 并发初始化可能生成相同 ID 前缀
2. **首次访问数据未持久化**：`storage.get()` 仅读取不写入，示例数据在首次修改前不会保存到 localStorage
3. **手动持久化遗漏风险**：依赖 `saveToStorage()` 手动调用，新增操作可能忘记调用导致数据不一致
4. **ID 生成唯一性不足**：`Date.now()` 精度为毫秒，高并发下 `generateId()` 可能产生重复 ID
5. **无数据版本控制**：示例数据结构变更时，已存储的旧格式数据无迁移机制
6. **批量操作无事务保障**：多 Store 联动更新时，部分失败会导致数据不一致
7. **内存状态与存储不同步**：直接修改 `ref` 内部对象属性而不调用 `saveToStorage()` 会导致数据丢失

## 四、总结

该设计采用手动持久化策略，`persist: false` 配合 `saveToStorage()` 实现精确控制，避免自动持久化的性能开销，各 Key 命名空间隔离良好。但存在 ID 生成安全性不足、手动持久化易遗漏、首次访问数据未及时持久化等问题，需优化 ID 生成算法并考虑版本控制机制。
