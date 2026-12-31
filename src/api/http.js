import axios from "axios";
import router from "@/router";
import { useUserStore } from "@/stores/userStore";
import { usePermissionStore } from "@/stores/permissionsStore";
import { outputLogs } from "@/utils/outputLogs";

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 5000,
  responseType: "json",

  // 跨域请求自动携带 Cookie（JSESSIONID）
  withCredentials: true,

  headers: {
    "Content-Type": "application/json"
  }
});

// 防止多个并发请求同时收到 401 时重复跳转
let isRedirectingToLogin = false;

/**
 * 处理 Session 不存在、失效或过期
 */
const handleUnauthorized = () => {
  const userStore = useUserStore();
  const permissionStore = usePermissionStore();

  // 清理前端登录状态和权限状态
  userStore.reset();
  permissionStore.reset();

  // 当前已经在登录页，不需要重复跳转
  if (router.currentRoute.value.name === "login") {
    return;
  }

  // 防止多个 401 响应同时触发跳转
  if (isRedirectingToLogin) {
    return;
  }

  isRedirectingToLogin = true;

  router
    .replace({ name: "login" })
    .catch(error => {
      outputLogs(
        "at api/http.js",
        "跳转登录页失败: " + (error?.message || error)
      );
    })
    .finally(() => {
      isRedirectingToLogin = false;
    });
};

// 请求拦截器
http.interceptors.request.use(
  config => {
    const fullUrl = (config.baseURL || "") + config.url;

    outputLogs(
      "at api/http.js",
      `请求URL: ${fullUrl}, 请求参数: ${JSON.stringify(
        config.data || {}
      )}`
    );

    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 响应拦截器
http.interceptors.response.use(
  response => {
    const res = response.data;

    // 业务成功
    if (res.code === 200) {
      return response;
    }

    // 业务失败，抛给调用方处理
    return Promise.reject(
      new Error(
        res.description ||
        res.message ||
        "业务处理失败"
      )
    );
  },
  error => {
    // HTTP 401：Session 不存在、失效或过期
    // ★ 统一在这里处理：清理状态 + 跳转登录页，并给错误打上标记，
    //   调用方只需根据标记做提示，不要再自行判断 status === 401
    if (error.response?.status === 401) {
      outputLogs(
        "at api/http.js",
        "Session 已过期或未登录，清理本地状态并跳转到登录页"
      );

      // 不在这里调用后端 logout 接口，避免 logout 也返回 401 造成循环
      handleUnauthorized();

      return Promise.reject(
        Object.assign(new Error("unauthorized"), { code: 401 })
      );
    }

    // 继续抛出错误，让调用方执行自己的 catch 逻辑
    return Promise.reject(error);
  }
);

export default http;