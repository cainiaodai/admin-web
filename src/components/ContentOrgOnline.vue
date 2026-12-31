<template>
  <el-config-provider :locale="elementLocale">
  <div class="online-users" :class="use_Theme.theme ? 'is-light' : 'is-dark'">
    <!-- 面包屑导航 -->
    <div class="breadcrumb-bar">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>{{ t('organizationStructure') }}</el-breadcrumb-item>
        <el-breadcrumb-item>{{ t('onlineUsers') }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 主体内容 -->
    <div class="main-content">
      <div class="right-panel">
        <!-- 工具栏 -->
        <div class="toolbar">
          <el-input
            v-model="keyword"
            :placeholder="t('searchByUsername')"
            :prefix-icon="Search"
            clearable
            class="search-input"
            @keyup.enter="load"
            @clear="load"
          />
          <el-button :icon="Refresh" @click="load">{{ t('refresh') }}</el-button>
          <el-button type="danger" plain :icon="CircleClose" :disabled="!selected.length" @click="kickSelected">
            {{ t('forceLogout') }}
          </el-button>
        </div>

        <!-- 表格区域 -->
        <div class="table-wrapper" v-loading="loading">
          <el-table
            :data="filteredUsers"
            style="width: 100%"
            height="100%"
            border
            @selection-change="(rows) => (selected = rows)"
          >
            <el-table-column type="selection" width="45" align="center" />
            <el-table-column prop="username" :label="t('username')" min-width="130" show-overflow-tooltip />
            <el-table-column prop="realName" :label="t('name')" min-width="110" show-overflow-tooltip />
            <el-table-column prop="deptName" :label="t('department')" min-width="200" show-overflow-tooltip />
            <el-table-column prop="email" :label="t('email')" min-width="180" show-overflow-tooltip />
            <el-table-column prop="phone" :label="t('phone')" width="130" align="center" show-overflow-tooltip />
            <el-table-column prop="loginType" :label="t('loginType')" width="120" align="center" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="login-type">{{ row.loginType || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="t('loginTime')" width="165" align="center">
              <template #default="{ row }">
                <span>{{ formatLoginTime(row.loginTime) }}</span>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty :description="t('emptyOnlineUsers')" />
            </template>
          </el-table>
        </div>
      </div>
    </div>
  </div>
  </el-config-provider>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, CircleClose } from '@element-plus/icons-vue'
import { getOnlineUsers, kickOnlineUser } from '@/api/onlineUsers'
import { useThemeStore } from '@/stores/themeStore'
import { useLanguageStore } from '@/stores/languageStore.js'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'

const use_Theme = useThemeStore()
const languageStore = useLanguageStore()

// ==================== 中英文文案 ====================
// 每项依次为中文、英文；服务端返回的数据与错误消息保持原文。
const messages = {
    organizationStructure: ["组织结构", "Organization"],
    onlineUsers: ["在线用户", "Online Users"],
    searchByUsername: ["搜索用户名 / 姓名", "Search by username / name"],
    refresh: ["刷新", "Refresh"],
    forceLogout: ["强退", "Kick"],
    username: ["用户名", "Username"],
    name: ["姓名", "Name"],
    department: ["部门", "Department"],
    email: ["邮箱", "Email"],
    phone: ["手机号", "Phone"],
    loginType: ["登录方式", "Login Method"],
    loginTime: ["登录时间", "Login Time"],
    emptyOnlineUsers: ["当前没有在线用户", "No users are currently online"],
    loadOnlineUsersFailed: ["加载在线用户失败", "Failed to load online users."],
    sessionExpired: ["登录状态无效或已过期", "Your session is invalid or has expired."],
    networkError: ["网络错误，请检查网络连接", "Network error. Check your connection."],
    kickConfirm: ["确定要将选中的 {count} 个用户（{names}）强制退出系统吗？", "Force logout the selected {count} user(s) ({names})?"],
    kickConfirmTitle: ["强退确认", "Confirm Force Logout"],
    kickSuccess: ["已强退 {count} 个用户", "Forced logout of {count} user(s)."],
    kickFailed: ["强退失败", "Force logout failed."],
    cancel: ["取消", "Cancel"],
    confirm: ["确定", "Confirm"],
}

const t = (key, params = {}) => {
  const entry = messages[key]
  let value = languageStore.language === 'en'
    ? entry?.[1] || entry?.[0] || key
    : entry?.[0] || key

  Object.entries(params).forEach(([name, replacement]) => {
    value = value.replaceAll(`{${name}}`, String(replacement))
  })
  return value
}

const elementLocale = computed(() => languageStore.language === 'en' ? en : zhCn)

const loading = ref(false)
const users = ref([])
const keyword = ref('')
const selected = ref([])

/**
 * 统一处理请求异常
 * 401 的清理状态 + 跳转登录页由 api/http.js 统一处理，
 * 这里只根据它打的 code === 401 标记弹提示，不再自行判断 error.response.status
 */
const handleRequestError = (error, fallbackKey) => {
  if (error.code === 401) {
    ElMessage.error(t('sessionExpired'))
  } else if (!error.response) {
    ElMessage.error(t('networkError'))
  } else {
    ElMessage.error(
      error.response.data?.description ||
      error.response.data?.message ||
      t(fallbackKey)
    )
  }
}

// 关键字过滤（前端即时筛选，省去每次输入都请求后端）
const filteredUsers = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return users.value
  return users.value.filter(u =>
    (u.username || '').toLowerCase().includes(kw) ||
    (u.realName || '').toLowerCase().includes(kw)
  )
})

// loginTime 是后端 LocalDateTime 序列化出来的数组：[年,月,日,时,分,秒,纳秒]
// 只取前 6 位拼成 "YYYY-MM-DD HH:mm:ss"，纳秒超出 JS Date 精度，直接丢弃
const formatLoginTime = (t) => {
  if (!Array.isArray(t) || t.length < 6) return t ? String(t) : '-'
  const [y, mo, d, h, mi, s] = t
  const p = (n) => String(n).padStart(2, '0')
  return `${y}-${p(mo)}-${p(d)} ${p(h)}:${p(mi)}:${p(s)}`
}

// 加载在线用户列表
const load = async () => {
  loading.value = true
  try {
    const res = await getOnlineUsers()
    users.value = res.data.datas || []
  } catch (e) {
    handleRequestError(e, 'loadOnlineUsersFailed')
  } finally {
    loading.value = false
  }
}

// 批量强退选中的用户
const kickSelected = async () => {
  const names = selected.value.map(u => u.realName || u.username).join('、')
  try {
    await ElMessageBox.confirm(
      t('kickConfirm', { count: selected.value.length, names }),
      t('kickConfirmTitle'),
      {
        type: 'warning',
        confirmButtonText: t('confirm'),
        cancelButtonText: t('cancel'),
        customClass: ['group-message-box', use_Theme.theme ? 'is-light' : 'is-dark']
      }
    )
  } catch {
    return // 用户点了取消
  }
  try {
    // 逐个踢出；后端如支持批量，可改为一次请求传 sessionIds 数组
    await Promise.all(selected.value.map(u => kickOnlineUser(u.sessionId || u.username)))
    ElMessage.success(t('kickSuccess', { count: selected.value.length }))
    load()
  } catch (e) {
    handleRequestError(e, 'kickFailed')
  }
}

// 进入页面即加载真实在线用户数据
onMounted(load)
</script>

<style scoped>
/* ========== 主题变量：与登录页 Login.vue 同一套色板 ==========
   深色 = Harbor 深蓝（默认），浅色 = 纯白底 + 蓝色点缀 */
.online-users {
  --page-bg: #0d1822;
  --panel-bg: #14222e;          /* 登录页 --panel-bg */
  --header-bg: #182a3a;
  --border: rgba(147, 167, 180, 0.22);
  --text: #e8eef2;              /* 登录页 --input-color */
  --muted: #93a7b4;             /* 登录页 --muted-color */
  --accent: #3d94dc;            /* 登录页 --line-focus */
  --link: #4a9df0;              /* 登录页 --link-color */
  /* 表格行级状态色：必须不透明，否则底下 el 白色 tr 会透出来 */
  --row-alt-bg: #1a2b3b;
  --input-bg: rgba(255, 255, 255, 0.06);
  --input-border: rgba(147, 167, 180, 0.35);

  /* Element Plus 主色整体替换 */
  --el-color-primary: #337ec2;
  --el-color-primary-dark-2: #2c6eae;
  --el-color-primary-light-3: #4b97d6;
  --el-color-primary-light-5: #6fa8d8;
  --el-color-primary-light-7: #93bde3;
  --el-color-primary-light-8: #a8c9e8;
  --el-color-primary-light-9: #d6e5f2;

  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: var(--page-bg);
  box-sizing: border-box;
  transition: background-color 0.3s;
}

.online-users.is-light {
  --page-bg: #f0f4f9;           /* 登录页 --visual-base */
  --panel-bg: #ffffff;
  --header-bg: #f5f8fb;
  --border: #dcdfe6;            /* 登录页 --line-color */
  --text: #303133;
  --muted: #909399;
  --accent: #5b93c7;            /* 登录页 --btn-bg / --line-focus */
  --link: #3f7dab;              /* 登录页 --link-color */
  --row-alt-bg: #f0f4f9;
  --input-bg: #ffffff;
  --input-border: #dcdfe6;

  --el-color-primary: #5b93c7;
  --el-color-primary-dark-2: #4a81b5;
  --el-color-primary-light-3: #6ba3d0;
  --el-color-primary-light-5: #8bb8d8;
  --el-color-primary-light-7: #aacbe3;
  --el-color-primary-light-8: #c3d8ec;
  --el-color-primary-light-9: #dce9f4;
}

/* ========== 面包屑 ========== */
.breadcrumb-bar {
  height: 40px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  background-color: var(--panel-bg);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s;
}

.breadcrumb-bar :deep(.el-breadcrumb__item) {
  font-size: 13px;
}

.breadcrumb-bar :deep(.el-breadcrumb__inner),
.breadcrumb-bar :deep(.el-breadcrumb__separator) {
  color: var(--muted);
  transition: color 0.3s;
}

.breadcrumb-bar :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: var(--text);
}

/* ========== 主体内容 ========== */
.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  box-sizing: border-box;
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

/* 工具栏 */
.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  padding: 10px 12px;
  background-color: var(--panel-bg);
  border-bottom: 1px solid var(--border);
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s;
}

.search-input {
  width: 240px;
}

/* 搜索输入框：显式指定底色/边框/文字 */
.toolbar :deep(.search-input .el-input__wrapper) {
  background-color: var(--input-bg);
  box-shadow: 0 0 0 1px var(--input-border) inset;
  border-radius: 4px;
}

.toolbar :deep(.search-input .el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px var(--accent) inset;
}

.toolbar :deep(.search-input .el-input__inner) {
  color: var(--text);
}

.toolbar :deep(.search-input .el-input__inner::placeholder) {
  color: var(--muted);
}

.toolbar :deep(.search-input .el-input__prefix) {
  color: var(--muted);
}

.toolbar .el-button {
  border-radius: 0;
  padding: 0 14px;
  height: 28px;
}

/* ========== 表格区域 ========== */
.table-wrapper {
  flex: 1;
  overflow: hidden;
  box-sizing: border-box;
  background-color: var(--panel-bg);
}

.table-wrapper :deep(.el-table) {
  /* 斑马行/表头底色兜底（须不透明）+ 边框 + 空状态文字色 */
  --el-fill-color-lighter: var(--row-alt-bg);
  --el-table-border-color: var(--border);
  --el-text-color-secondary: var(--muted);

  background-color: var(--panel-bg);
  border-radius: 0;
  font-family: SimHei, "Microsoft YaHei", sans-serif;  /* 全表统一黑体 */
  transition: background-color 0.3s;
}

.table-wrapper :deep(.el-table__inner-wrapper),
.table-wrapper :deep(.el-table__header-wrapper),
.table-wrapper :deep(.el-table__body-wrapper) {
  background-color: var(--panel-bg);
}

/* 表头样式 */
.table-wrapper :deep(.el-table__header-wrapper th.el-table__cell) {
  background-color: var(--header-bg) !important;
  color: var(--text);
  font-weight: 600;
  height: 38px;
  padding: 0;
}

/* 数据行：不透明底色，防止 el 白色 tr 透出 */
.table-wrapper :deep(.el-table__body tr.el-table__row td.el-table__cell) {
  background-color: var(--panel-bg);
  color: var(--text);
}

.table-wrapper :deep(.el-table__body tr.hover-row td.el-table__cell),
.table-wrapper :deep(.el-table__body tr.el-table__row:hover td.el-table__cell) {
  background-color: var(--row-alt-bg);
}

.table-wrapper :deep(.el-table__row) {
  height: 40px;
}

/* 单元格边框：横竖框线 + 颜色统一 */
.table-wrapper :deep(.el-table),
.table-wrapper :deep(.el-table th.el-table__cell),
.table-wrapper :deep(.el-table td.el-table__cell) {
  border-color: var(--border);
}

/* 登录方式：纯文字，无边框无彩色 */
.login-type {
  font-family: SimHei, "Microsoft YaHei", sans-serif;
  color: var(--text);
  font-size: 13px;
}
</style>

<!-- ========== 确认弹窗（强退）：teleport 到 body，scoped 够不到，必须用全局块 ========== -->
<style>
.group-message-box {
  /* 深色（默认） */
  --msg-bg: #14222e;
  --msg-border: #35424e;
  --msg-text: #e8eef2;
  --msg-muted: #93a7b4;
  --msg-btn-hover-bg: rgba(255, 255, 255, 0.08);

  --el-color-primary: #337ec2;
  --el-color-primary-dark-2: #2c6eae;
  --el-color-primary-light-3: #4b97d6;
  --el-color-primary-light-5: #6fa8d8;
  --el-color-primary-light-7: #93bde3;
  --el-color-primary-light-8: #a8c9e8;
  --el-color-primary-light-9: #d6e5f2;

  background-color: var(--msg-bg);
  border: 1px solid var(--msg-border);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28);
}

.group-message-box.is-light {
  --msg-bg: #ffffff;
  --msg-border: #dcdfe6;
  --msg-text: #303133;
  --msg-muted: #909399;
  --msg-btn-hover-bg: #f0f4f9;

  --el-color-primary: #5b93c7;
  --el-color-primary-dark-2: #4a81b5;
  --el-color-primary-light-3: #6ba3d0;
  --el-color-primary-light-5: #8bb8d8;
  --el-color-primary-light-7: #aacbe3;
  --el-color-primary-light-8: #c3d8ec;
  --el-color-primary-light-9: #dce9f4;
}

.group-message-box .el-message-box__header,
.group-message-box .el-message-box__content,
.group-message-box .el-message-box__btns {
  background-color: var(--msg-bg);
}

.group-message-box .el-message-box__title,
.group-message-box .el-message-box__message,
.group-message-box .el-message-box__container {
  color: var(--msg-text);
}

.group-message-box .el-message-box__headerbtn .el-message-box__close {
  color: var(--msg-muted);
}

/* 取消按钮跟随主题 */
.group-message-box .el-message-box__btns .el-button--default {
  --el-button-text-color: var(--msg-text);
  --el-button-bg-color: transparent;
  --el-button-border-color: var(--msg-border);
  --el-button-hover-text-color: var(--msg-text);
  --el-button-hover-bg-color: var(--msg-btn-hover-bg);
  --el-button-hover-border-color: var(--msg-muted);
  --el-button-active-bg-color: var(--msg-btn-hover-bg);
}
</style>