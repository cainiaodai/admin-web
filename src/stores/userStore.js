import { ref } from 'vue'
import { defineStore } from 'pinia'

/**
 * 用户状态存储（Session + Cookie 方案）
 *
 * ★ 重要变化：不再存储 token / refreshToken / expireTime。
 *   会话凭证是服务端 Session，浏览器通过 Cookie 自动携带，
 *   前端"是否已登录"只是一个界面状态，真正的鉴权由服务端判断。
 *
 * 存储内容（登录接口返回的 data）：
 *   accountName、email、lastLoginTime 等界面展示字段
 *
 * 注意：persist 持久化只保证刷新页面后界面状态不丢；
 *   如果服务端 Session 已过期，后续请求会收到 401，
 *   由 http.js 响应拦截器统一处理（应调用本 store 的 reset 并跳回登录页）。
 */
export const useUserStore = defineStore('user', () => {
    // 用户信息
    const user = ref({});

    // 批量设置用户信息
    const setUsers = (datas) => {
        user.value = datas;
    }

    // 清空用户状态（登出 / Session 过期时调用）
    const reset = () => {
        user.value = {}
    }

    const getUsers = () => {
        return user.value;
    }

    // 是否已登录（仅作界面判断依据，真实鉴权以服务端 Session 为准）
    const isLoggedIn = () => {

        return !!user.value?.username;
        
    }

    return {
        user, setUsers, reset, getUsers, isLoggedIn
    }
}, {
  persist: true // 开启持久化存储
});