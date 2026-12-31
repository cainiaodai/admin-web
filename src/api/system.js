import http from "./http";

/**
 * 接口路径： /api/v1/system/globalSetting/query
 * 请求方法： GET
 * 描述    ： 查询全局设置（全局唯一一条）
 */
export const getGlobalSetting = async () => {
  return await http.post('/api/v1/system/globalSetting/query')
}

/**
 * 接口路径： /api/v1/system/globalSetting/update
 * 请求方法： PUT
 * 描述    ： 保存全局设置（有则更新，无则新建），JSON 格式
 */
export const setGlobalSetting = async (data) => {
  return await http.post('/api/v1/system/globalSetting/update', data)
}


/**
 * 接口路径： /api/v1/system/userPermission/query
 * 请求方法： PUT
 * 描述    ： 保存全局设置（有则更新，无则新建），JSON 格式
 */
export const getBriefUserList = async () => {
  return await http.post('/api/v1/user/briefList')
}

/**
 * 接口路径： /api/v1/permission/query
 * 请求方法： POST
 * 描述    ： 查询所有权限列表，JSON 格式
 */
export const getPermissionList = async () => {
  return await http.post('/api/v1/permission/list')
}



/**
 * 接口路径： /api/v1/system/userPermission/query
 * 请求方法： PUT
 * 描述    ： 保存全局设置（有则更新，无则新建），JSON 格式
 */
export const getUserPermission = async (id) => {
  return await http.post('/api/v1/user/permission/query', { 
    id:id })
}

/**
 * 接口路径： /api/v1/user/permission/update
 * 请求方法： POST
 * 描述    ： 保存指定用户的权限，JSON 格式
 * 请求体  ： { id: 用户id, permissionIds: [权限ID数组] }
 */
export const setUserPermission = async (id, permissionIds) => {
  return await http.post('/api/v1/user/permission/update', {
    id: id,
    permissionIds: permissionIds
  })
}

/**
 * 接口路径： /api/v1/system/userPermission/query
 * 请求方法： PUT
 * 描述    ： 保存全局设置（有则更新，无则新建），JSON 格式
 */
export const getGroupPermission = async (id) => {
  return await http.post('/api/v1/group/permission/query', { 
    id:id })
}

/**
 * 接口路径： /api/v1/user/permission/update
 * 请求方法： POST
 * 描述    ： 保存指定用户的权限，JSON 格式
 * 请求体  ： { id: 用户id, permissionIds: [权限ID数组] }
 */
export const setGroupPermission = async (id, permissionIds) => {
  return await http.post('/api/v1/group/permission/update', {
    id: id,
    permissionIds: permissionIds
  })
}

/**
 * 接口路径： /api/v1/system/passwordPolicy/query
 * 请求方法： POST
 * 描述    ： 查询密码策略
 */
export const getPasswordPolicy = async () => {
  return await http.post('/api/v1/system/passwordPolicy/query')
} 