
/**
 * 日期:2026年8月2日
 * 描述:使用RBAC权限控制的Pinia状态管理
 * 
 */
import { ref } from "vue";
import { defineStore } from "pinia";
import { getType } from "../utils/getTypes";


export const usePermissionStore = defineStore('permissions', () => {
  // 权限对象，使用 ref 保持响应式
  const permission = ref([]);

  // 设置权限
  const setPermissions = (datas)=>{
    permission.value=datas;
  }
  // 获取权限
  const getPermissions = ()=>{
    return permission.value;
  }
  // 重置所有权限
  const reset = ()=>{
    permission.value=[];
  }

  // 判断是否包含某个权限
  const hasPermission = (data) => {
    for (const perm of permission.value) {
      if (perm === data) {
        return true;
      }
    }
    return false;
  }

  return {
    permission,setPermissions,getPermissions,reset,hasPermission
  };
}, {
  persist: true // 由插件自动持久化到 localStorage
});