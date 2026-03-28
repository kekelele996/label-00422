import { createRouter, createWebHistory, RouteRecordRaw } from "vue-router";
import { useUserStore } from "@/stores/user";

const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/Login.vue"),
    meta: { title: "登录", public: true },
  },
  {
    path: "/",
    component: () => import("@/layouts/MainLayout.vue"),
    redirect: "/dashboard",
    children: [
      {
        path: "dashboard",
        name: "Dashboard",
        component: () => import("@/views/Dashboard.vue"),
        meta: { title: "数据概览", keepAlive: true },
      },
      {
        path: "products",
        name: "Products",
        component: () => import("@/views/products/ProductList.vue"),
        meta: { title: "产品管理", keepAlive: true },
      },
      {
        path: "batches",
        name: "Batches",
        component: () => import("@/views/batches/BatchList.vue"),
        meta: { title: "生产批次", keepAlive: true },
      },
      {
        path: "materials",
        name: "Materials",
        component: () => import("@/views/materials/MaterialList.vue"),
        meta: { title: "原料管理", keepAlive: true },
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    name: "NotFound",
    component: () => import("@/views/NotFound.vue"),
    meta: { title: "页面不存在", public: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition || { top: 0 };
  },
});

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || "食品生产管理系统"} - 食品生产管理系统`;

  const userStore = useUserStore();

  if (to.meta.public) {
    if (to.path === "/login" && userStore.isLoggedIn) {
      next("/");
      return;
    }
    next();
    return;
  }

  if (!userStore.isLoggedIn) {
    next("/login");
    return;
  }

  next();
});

export default router;
