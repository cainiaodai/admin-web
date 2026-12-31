import http from "./http";

/**
 * 查询当前在线用户列表
 * 接口路径： /api/v1/onlineUsers/query
 * 请求方法： POST
 * 响应格式： {"code":200,"message":"操作成功","datas":[{...}]}
 */
export const getOnlineUsers = async () => {
  return await http.post('/api/v1/onlineUsers/query')
}

/**
 * 强退指定在线用户
 * @param {string} sessionId 会话标识
 */
export const kickOnlineUser = async (sessionId) => {
  return await http.post('/api/v1/onlineUsers/kick', {
    username: sessionId
  });
}