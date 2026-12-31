import http from "./http";
import { outputLogs } from '@/utils/outputLogs';
/**
 * 日期:2026年9月18日
 * 描述: 该文件的作用是提供认证与会话的相关API接口函数,用户通过该文件的接口函数与服务端进行交互
 * 认证方式: Session + Cookie（JSESSIONID 由浏览器自动携带，前端无需处理）
 * API接口函数列表:
 *  用户登录     : /api/v1/auth/login
 *  用户登出     : /api/v1/auth/logout
 *  IDP用户认证  : /api/v1/auth/idp/authenticate
 *  绑定MFA      : /api/v1/auth/mfa/bind
 *  解绑MFA      : /api/v1/auth/mfa/unbind
 *  启用/禁用MFA方式 : /api/v1/auth/mfa/toggle
 *  验证MFA      : /api/v1/auth/mfa/verify
 *  查询在线会话列表 : /api/v1/user/session/list
 *  强制下线/踢人 : /api/v1/user/session/kick
 */

/**
 * 接口路径： /api/v1/auth/login
 * 请求方法： POST
 * 权限要求： PUBLIC
 * 功能说明： 用户登录。登录成功后服务端创建 Session，浏览器侧的 Cookie（JSESSIONID）随之生效。
 */
export const auth_login = async (userName, password) => {
  outputLogs("at api/auth.js", "发起 登录 请求");
  // ★ 修改：去掉手动拼接 VITE_API_URL（http 实例已配置 baseURL，避免重复拼接）
  return await http.post('/api/v1/auth/login', {
    "username": userName,
    "password": password
  });
}

/**
 * 接口路径： /api/v1/auth/logout
 * 请求方法： POST
 * 权限要求： 已登录
 * 功能说明： 用户登出。服务端销毁 Session，浏览器侧的 Cookie 随之失效。
 */
export const auth_logout = async () => {
  outputLogs("at api/auth.js", "发起 登出 请求");
  return await http.post('/api/v1/auth/logout');
}

/**
 * 接口路径： /api/v1/auth/rbac
 * 请求方法： POST
 * 权限要求： 已登录（依赖 Session Cookie）
 * 功能说明： 获取当前用户的 RBAC 权限
 * 响应数据：
 *           data : RBAC权限数据，格式为数组，例如 ["org","org:manage","org:group"]
 */
export const auth_rbac = async () => {
  outputLogs("at api/auth.js", "发起 获取RBAC权限 请求");
  return await http.post('/api/v1/auth/rbac');
}
