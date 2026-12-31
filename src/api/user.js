import http from "./http";

/**
 * 接口路径： /api/v1/user/list
 * 请求方法： POST
 * 功能说明: 查询用户列表
 */
export const getUserList = async () => {
    return await http.post('/api/v1/user/list');
};


/**
 * 接口路径： /api/v1/user/detail/query
 * 请求方法： POST
 * 功能说明: 查询用户详情
 */
export const getUserDetail = async (id) => {
    return await http.post('/api/v1/user/detail/query',{
        id : id
    });
}

/**
 * 接口路径： /api/v1/user/create
 * 请求方法： POST
 * 功能说明: 创建用户
 */
export const createUser = async (data) => {
    return await http.post('/api/v1/user/create', data);
}

/**
 * 接口路径： /api/v1/user/detail/update
 * 请求方法： POST
 * 功能说明: 更新用户详情
 * @param {Object} data 用户详情数据对象
 */
export const updateUserDetail = async(data) =>{
    return await http.post('/api/v1/user/detail/update', data);
}

/**
 * 接口路径： /api/v1/user/disable
 * 请求方法： POST
 * 功能说明: 禁用用户
 * @param {string} id 用户ID
 */
export const disableUser = async (id) => {
    return await http.post('/api/v1/user/disable', {
        id: id,
    });
}

/**
 * 接口路径： /api/v1/user/enable
 * 请求方法： POST
 * 功能说明: 启用用户
 * @param {string} id 用户ID
 */
export const enableUser = async (id) => {
    return await http.post('/api/v1/user/enable', {
        id: id
    });
}

/**
 * 接口路径： /api/v1/user/unlock
 * 请求方法： POST
 * 功能说明: 解锁用户
 * @param {string} id 用户ID
 */
export const unlockUser = async (id) => {
    return await http.post('/api/v1/user/unlock', {
        id: id
    });
}
/**
 * API接口： /api/v1/user/password/reset
 * 请求方法： POST
 * 功能说明： 删除用户
 * @param {string} id 用户ID
 * @param {string} username 用户名
 */
export const deleteUser = async (id) => {
    return await http.post('/api/v1/user/delete', {
        id: id
    });
}
/**
 * API接口： /api/v1/user/password/reset
 * 请求方法： POST
 * 功能说明： 重置指定用户的密码
 */
export const resetPassword = async (id, newPassword) => {
    return await http.post('/api/v1/user/password/reset', {
        id: id,
        password: newPassword
    });
}