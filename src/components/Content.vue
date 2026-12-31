<template>
  <!-- 内容区域 -->
  <div class="content-wrapper" :class="use_Theme.theme ? 'is-light' : 'is-dark'">
    <div class="content-card">
      <div class="card-body">
        <el-empty description="内容区域" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useThemeStore } from '@/stores/themeStore'

const use_Theme = useThemeStore()
</script>

<style scoped>
.content-wrapper {
  --card-bg: #14222e;           /* 登录页 --panel-bg */
  --border: rgba(147, 167, 180, 0.22);
  --text: #e8eef2;

  flex: 1;
  overflow-y: auto;
  box-sizing: border-box;
  transition: background-color 0.3s;
}

.content-wrapper.is-light {
  --card-bg: #ffffff;
  --border: #dcdfe6;            /* 登录页 --line-color */
  --text: #303133;
}

.content-card {
  height: 100%;
  background-color: var(--card-bg);
  border-radius: 0px;
  border: 1px solid var(--border);
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
  transition: background-color 0.3s, border-color 0.3s, box-shadow 0.3s ease;
  box-sizing: border-box;
}

.content-card:hover {
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.05);
}

.card-body {
  flex: 1;
  padding: 40px 24px;
  display: flex;
  align-items: center;
  justify-content: center;

  /* el-empty 的文字/图形颜色跟主题 */
  --el-text-color-secondary: var(--text);
  --el-empty-fill-color-0: var(--card-bg);
}
</style>