import http from "./http";

/**
 * 接口路径： /api/v1/dept/create
 * 请求方法： POST
 * 功能说明： 创建组织节点
 */
export const createDepartment = async (data) => {
  return await http.post('/api/v1/dept/create', data)
}

/**
 * 接口路径： /api/v1/dept/tree
 * 请求方法： POST
 * 功能说明： 获取组织结构层级树
 */
export const getOrgTree = async () => {
  return await http.post('/api/v1/dept/tree', {});
}

/**
 * 接口路径： /api/v1/dept/name/update
 * 请求方法： POST
 * 请求参数：
 *            orgCode : 部门编码
 *            orgName : 新部门名称
 */
export const updateDeptName = async (id,name,description) => {
  return await http.post('/api/v1/dept/update', {
    id: Number(id),
    name: name,
    description: description
  });
}

/**
 * 接口路径： /api/v1/dept/delete
 * 请求方法： POST
 * 请求参数：
 *            id : 部门编码
 *            deptName : 部门名称
 */
export const deleteDept = async (id) => {
  return await http.post('/api/v1/dept/delete', {
    id: id
  });
}