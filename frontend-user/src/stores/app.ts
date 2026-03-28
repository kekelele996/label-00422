import { defineStore } from "pinia";
import { ref, computed } from "vue";

export const useAppStore = defineStore(
  "app",
  () => {
    // 状态
    const isDarkMode = ref(false);
    const isMobile = ref(false);
    const isCollapsed = ref(false);
    const currentRoute = ref("/");
    const cachedViews = ref<string[]>([]);

    // 计算属性
    const sidebarWidth = computed(() => {
      if (isMobile.value) {
        // 移动端：折叠时隐藏，展开时显示完整宽度
        return isCollapsed.value ? "0px" : "220px";
      }
      return isCollapsed.value ? "64px" : "220px";
    });

    // 方法
    function toggleDarkMode() {
      isDarkMode.value = !isDarkMode.value;
    }

    function setIsMobile(value: boolean) {
      isMobile.value = value;
      if (value) {
        isCollapsed.value = true;
      }
    }

    function toggleCollapsed() {
      isCollapsed.value = !isCollapsed.value;
    }

    function setCurrentRoute(route: string) {
      currentRoute.value = route;
    }

    function addCachedView(viewName: string) {
      if (!cachedViews.value.includes(viewName)) {
        cachedViews.value.push(viewName);
      }
    }

    function removeCachedView(viewName: string) {
      const index = cachedViews.value.indexOf(viewName);
      if (index > -1) {
        cachedViews.value.splice(index, 1);
      }
    }

    function clearCachedViews() {
      cachedViews.value = [];
    }

    return {
      // 状态
      isDarkMode,
      isMobile,
      isCollapsed,
      currentRoute,
      cachedViews,
      // 计算属性
      sidebarWidth,
      // 方法
      toggleDarkMode,
      setIsMobile,
      toggleCollapsed,
      setCurrentRoute,
      addCachedView,
      removeCachedView,
      clearCachedViews,
    };
  },
  {
    persist: {
      key: "app-store",
      paths: ["isDarkMode", "isCollapsed"],
    },
  },
);
