import { createApp } from "vue";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import { Locale } from "vant";
import zhCN from "vant/es/locale/lang/zh-CN";
import "vant/lib/index.css";

import App from "./App.vue";
import router from "./router";
import "./styles/index.css";

// 设置 Vant 语言
Locale.use("zh-CN", zhCN);

const app = createApp(App);

// 注册 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 创建 Pinia 实例并使用持久化插件
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

app.use(pinia);
app.use(router);
app.use(ElementPlus);

// 全局错误处理
app.config.errorHandler = (err, _vm, info) => {
  console.error("全局错误:", err);
  console.error("错误信息:", info);
};

app.mount("#app");
