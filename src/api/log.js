import http from "./http";

/**
 * 接口路径： /api/v1/log/resourceType/query
 * 请求方法： POST
 * 功能说明: 查询资源类型列表
 */
export const getResourceTypeList = async () => {
  return await http.post('/api/v1/log/resourceType/query')
}

/**
 * 接口路径： /api/v1/log/operationType/query
 * 请求方法： POST
 * 功能说明: 查询操作类型列表
 */
export const getOperationTypeList = async () => {
  return await http.post('/api/v1/log/operationType/query')
}

/**
 * 接口路径： /api/v1/log/query
 * 请求方法： POST
 * 功能说明: 查询日志列表
 */
export const getLogs = async (data) => {
  return await http.post('/api/v1/logs/query', data)
}
/**
 * 接口路径： /api/v1/system/userPermission/query
 * 请求方法： PUT
 * 描述    ： 保存全局设置（有则更新，无则新建），JSON 格式
 */
export const getBriefUserListAll = async () => {
  return await http.post('/api/v1/user/briefListAll')
}