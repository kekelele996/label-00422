<template>
  <el-breadcrumb separator="/">
    <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
    <el-breadcrumb-item
      v-for="item in breadcrumbs"
      :key="item.path"
      :to="item.path"
    >
      {{ item.title }}
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import { computed, watch } from "vue";
import { useRoute } from "vue-router";

interface BreadcrumbItem {
  path: string;
  title: string;
}

const route = useRoute();

// 计算属性：面包屑数据
const breadcrumbs = computed<BreadcrumbItem[]>(() => {
  const matched = route.matched.filter((item) => item.meta && item.meta.title);
  const items: BreadcrumbItem[] = [];

  matched.forEach((item) => {
    if (item.meta.title && item.path !== "/") {
      items.push({
        path: item.path,
        title: item.meta.title as string,
      });
    }
  });

  return items;
});

// 侦听器：监听路由变化
watch(
  () => route.path,
  () => {
    // 可以在这里添加面包屑变化时的逻辑
  },
);
</script>

<style scoped>
.el-breadcrumb {
  font-size: 14px;
}
</style>
