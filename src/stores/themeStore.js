// stores/theme.js
import { ref, watch } from 'vue'
import { defineStore } from 'pinia'

export const useThemeStore = defineStore('theme', () => {
  // 创建一个变量，用于标识当前主题色。
  // 注意：约定与所有页面组件保持一致 ——
  //  false : 深色主题（默认，Harbor 深蓝）
  //  true  : 浅色主题
  const theme = ref(false);

  // 切换
  const toggle = () => {
    theme.value = !theme.value
  }

  // 监听变化，自动同步到 <html> 的 class
  // isLight 为 true 时移除 dark（浅色），为 false 时加上 dark（深色）
  // immediate: true 确保初始化时（包括 persist 恢复后）立即应用
  watch(theme, (isLight) => {
    const html = document.documentElement
    if (isLight) {
      html.classList.remove('dark')
    } else {
      html.classList.add('dark')
    }
  }, { immediate: true })

  return { theme, toggle }
},{
  persist: true // 开启持久化存储
})