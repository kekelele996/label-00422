<template>
  <el-config-provider :locale="zhCn">
    <router-view />
  </el-config-provider>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import { useAppStore } from "@/stores/app";

const appStore = useAppStore();

// 生命周期：挂载时检测设备类型
onMounted(() => {
  checkDevice();
  window.addEventListener("resize", checkDevice);
});

// 生命周期：卸载时移除事件监听
onUnmounted(() => {
  window.removeEventListener("resize", checkDevice);
});

// 方法：检测设备类型
function checkDevice() {
  appStore.setIsMobile(window.innerWidth < 768);
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  width: 100%;
  height: 100%;
  font-family:
    -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue",
    Arial, "PingFang SC", "Microsoft YaHei", sans-serif;
}

#app {
  width: 100%;
  min-height: 100vh;
}
</style>
