<template>
  <!-- 页脚部分 -->
  <div class="footer" :class="use_Theme.theme ? 'is-light' : 'is-dark'">
    <div class="footer-content">
      <span class="footer-line">版权所属 XXX</span>
      <span class="footer-line">帮助手册</span>
      <span class="footer-line">使用教程</span>
    </div>
  </div>
</template>

<script setup>
import { useThemeStore } from '@/stores/themeStore'

const use_Theme = useThemeStore()
</script>

<style scoped>
/* ========== 主题变量：与登录页 Login.vue 同一套色板 ========== */
.footer {
  --footer-bg: #14222e;          /* 登录页 --panel-bg */
  --footer-border: rgba(147, 167, 180, 0.22);
  --footer-text: #93a7b4;        /* 登录页 --muted-color */
  --link: #4a9df0;               /* 登录页 --link-color */

  height: 80px;
  background-color: var(--footer-bg);
  border-top: 1px solid var(--footer-border);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s;
}

.footer.is-light {
  --footer-bg: #ffffff;
  --footer-border: #dcdfe6;      /* 登录页 --line-color */
  --footer-text: #a8abb2;        /* 登录页 --footer-color */
  --link: #3f7dab;               /* 登录页 --link-color */
}

.footer-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.footer-line {
  font-size: 13px;
  color: var(--footer-text);
  line-height: 1.6;
  transition: color 0.3s ease;
  cursor: default;
}

.footer-line:hover {
  color: var(--link);
}
</style>