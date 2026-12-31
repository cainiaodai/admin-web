import http from "./http";

/**
 * 接口路径： /api/v1/group/create
 * 请求方法： POST
 * 功能说明： 创建用户组
 * @param {string} name 用户组名称
 * @param {string} description 用户组描述
 */
export const createGroup = async (name, description) => {
  return await http.post('/api/v1/group/create', {
    name: name,
    description: description
  });
}


/**
 * 接口路径： /api/v1/group/update
 * 请求方法： POST
 * 功能说明: 更新用户组名称和描述
 * 请求参数：
 * @param {string} id 用户组ID
 * @param {string} name 用户组名称
 * @param {string} description 用户组描述
 */
export const updateGroup = async ( id,name, description ) => {
  return await http.post('/api/v1/group/update', {
    id:id,
    name: name,
    description: description
  });
}

/**
 * 接口路径： /api/v1/group/delete
 * 请求方法： POST
 * 功能说明: 删除用户组
 * 请求参数：
 * @param {string} id 用户组ID
 */
export const deleteGroup = async (id) => {
  return await http.post('/api/v1/group/delete', {
    id: id
  });
}

/**
 * 接口路径： /api/v1/group/list
 * 请求方法： POST
 * 功能说明: 获取用户组列表
*/
export const getGroupList = async () => {
  return await http.post('/api/v1/group/list');
}
/**
 * 接口路径: /api/v1/group/member/add
 * 请求方法: POST
 * 功能说明: 向用户组中添加成员
 * @param {string} groupId 用户组ID
 * @param {Array} userIds 用户ID数组
 */
export const addGroupMembers = async (groupId,userIds) => {
  return await http.post('/api/v1/group/member/add', {
    groupId: groupId,
    userIds: userIds
  });
}

/**
 * 接口路径: /api/v1/group/member/remove
 * 请求方法: POST
 * 功能说明: 从用户组中移除成员
 * @param {string} groupId 用户组ID
 * @param {Array} userIds 用户ID数组
 */
export const removeGroupMembers = async (groupId, userIds) => {
  return await http.post('/api/v1/group/member/remove', {
    groupId: groupId,
    userIds: userIds
  });
}

/**
 * 接口路径: /api/v1/group/member/list
 * 请求方法: POST
 * 功能说明: 获取所有用户组成员列表
 */
export const getGroupMembers = async () => {
  return await http.post('/api/v1/group/member/insideList');
}

/**
 * 接口路径: /api/v1/group/member/outsideList
 * 请求方法: POST
 * 功能说明: 获取所有未加入用户组的成员列表
 */
export const getOutsideGroupMembers = async () => {
  return await http.post('/api/v1/group/member/outsideList');
}

