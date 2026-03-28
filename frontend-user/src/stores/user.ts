import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { storage } from "@/utils/storage";

const STORAGE_KEY = "user_info";

export interface UserInfo {
  username: string;
  nickname: string;
  avatar: string;
  role: string;
  token: string;
}

export const useUserStore = defineStore("user", () => {
  const userInfo = ref<UserInfo | null>(storage.get(STORAGE_KEY, null));
  const isLoggedIn = computed(() => !!userInfo.value?.token);

  function login(username: string, password: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // 模拟登录验证
        if (username === "admin" && password === "123456") {
          userInfo.value = {
            username: "admin",
            nickname: "系统管理员",
            avatar: "",
            role: "admin",
            token: "mock_token_" + Date.now(),
          };
          storage.set(STORAGE_KEY, userInfo.value);
          resolve(true);
        } else {
          resolve(false);
        }
      }, 500);
    });
  }

  function logout() {
    userInfo.value = null;
    storage.remove(STORAGE_KEY);
  }

  return {
    userInfo,
    isLoggedIn,
    login,
    logout,
  };
});
