import { defineStore } from 'pinia'
import { ref } from 'vue'

const STORAGE_KEY = 'app-language'

export const languageOptions = [
  { label: 'English', value: 'en' },
  { label: '简体中文', value: 'zh-CN' },
]

function getInitialLanguage() {
  const savedLanguage = localStorage.getItem(STORAGE_KEY)

  return ['en', 'zh-CN'].includes(savedLanguage)
    ? savedLanguage
    : 'zh-CN'
}

export const useLanguageStore = defineStore('language', () => {
  const language = ref(getInitialLanguage())

  function setLanguage(value) {
    if (!['en', 'zh-CN'].includes(value)) return

    language.value = value
    localStorage.setItem(STORAGE_KEY, value)
    document.documentElement.lang = value
  }

  // 初始化时同步页面语言
  document.documentElement.lang = language.value

  return {
    language,
    languageOptions,
    setLanguage,
  }
})