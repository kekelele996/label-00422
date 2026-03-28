// 本地存储工具类
const STORAGE_PREFIX = "food_production_";

export const storage = {
  // 设置存储
  set<T>(key: string, value: T): void {
    try {
      const data = JSON.stringify(value);
      localStorage.setItem(STORAGE_PREFIX + key, data);
    } catch (error) {
      console.error("存储数据失败:", error);
    }
  },

  // 获取存储
  get<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(STORAGE_PREFIX + key);
      if (data) {
        return JSON.parse(data) as T;
      }
      return defaultValue;
    } catch (error) {
      console.error("读取数据失败:", error);
      return defaultValue;
    }
  },

  // 移除存储
  remove(key: string): void {
    localStorage.removeItem(STORAGE_PREFIX + key);
  },

  // 清空所有存储
  clear(): void {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
  },
};

// 生成唯一ID
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// 格式化日期
export function formatDate(
  date: string | Date,
  format = "YYYY-MM-DD HH:mm:ss",
): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");

  return format
    .replace("YYYY", String(year))
    .replace("MM", month)
    .replace("DD", day)
    .replace("HH", hours)
    .replace("mm", minutes)
    .replace("ss", seconds);
}

// 获取当前时间字符串
export function getCurrentTime(): string {
  return formatDate(new Date());
}
