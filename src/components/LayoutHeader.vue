<template>
  <!-- 顶部导航栏 一级导航 -->
  <div class="menu" :class="use_Theme.theme ? 'is-light' : 'is-dark'">

    <!-- Logo -->
    <div class="menu-logo">
      <el-icon size="25" style="color: var(--link)"><Box /></el-icon>
      <span class="menu-logo-text">Admin System</span>
    </div>

    <!-- 导航菜单：根据 RBAC 权限动态过滤 -->
    <el-menu
      :default-active="defaultMenu"
      class="el-menu-demo"
      mode="horizontal"
      :ellipsis="false"
      router
    >
      <el-menu-item
        v-for="menu in firstLevelMenus"
        :key="menu.name"
        :index="menu.path"
      >
        {{ getMenuTitle(menu) }}
      </el-menu-item>
    </el-menu>

    <!-- 右侧操作区 -->
    <div class="right-actions">
      <!-- 消息 -->
      <el-badge :value="unreadCount" :hidden="unreadCount === 0" :max="99" class="msg-badge">
        <el-button circle class="icon-btn" @click="showMessages">
          <el-icon><Bell /></el-icon>
        </el-button>
      </el-badge>

      <!-- 全屏 -->
      <el-button
        circle
        class="icon-btn"
        :title="isFullscreen ? t.exitFullscreen : t.fullscreen"
        :aria-label="isFullscreen ? t.exitFullscreen : t.fullscreen"
        @click="toggleFullscreen"
      >
        <el-icon><FullScreen /></el-icon>
      </el-button>

      <!-- 主题 -->
      <el-button
        circle
        class="icon-btn"
        :title="use_Theme.theme ? t.switchToDark : t.switchToLight"
        :aria-label="use_Theme.theme ? t.switchToDark : t.switchToLight"
        @click="toggleTheme"
      >
        <el-icon v-if="use_Theme.theme"><Moon /></el-icon>
        <el-icon v-else><Sunny /></el-icon>
      </el-button>

      <!-- 语言：中文时显示 EN，英文时显示“中”，点击直接切换 -->
      <el-button
        circle
        class="icon-btn language-btn"
        :title="t.language"
        :aria-label="t.language"
        @click="toggleLanguage"
      >
        <span class="language-text">{{ nextLanguageLabel }}</span>
      </el-button>

      <el-dropdown
        trigger="click"
        @command="handleCommand"
        @visible-change="(val) => isOpen = val"
        class="user-dropdown"
        :popper-class="use_Theme.theme ? '' : 'menu-popper-dark'"
      >
        <span class="user-trigger">
          {{ use_User.getUsers().realName }}
          <el-icon class="arrow-icon" :class="{ rotate: isOpen }">
            <Arrow-Down />
          </el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item disabled>
              <span class="username">email : {{ use_User.getUsers().email }}</span>
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <el-icon><SwitchButton /></el-icon>
              {{ t.logout }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { Box, SwitchButton, Moon, Sunny, ArrowDown, Bell, FullScreen } from '@element-plus/icons-vue'
import { useThemeStore } from '../stores/themeStore'
import { useLanguageStore } from '@/stores/languageStore.js'
import { usePermissionStore } from '../stores/permissionsStore'
import { useUserStore } from '../stores/userStore'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { auth_logout } from '@/api/auth'

const use_Theme = useThemeStore();
const languageStore = useLanguageStore();
const use_Permission = usePermissionStore();
const use_User = useUserStore();
const isOpen = ref(false)
const use_router = useRouter();
const use_route = useRoute();

// ==================== 中英文切换 ====================
const messages = {
  'zh-CN': {
    fullscreen: '全屏',
    exitFullscreen: '退出全屏',
    switchToDark: '切换到深色主题',
    switchToLight: '切换到浅色主题',
    language: '切换语言',
    logout: '退出登录',
    noMessages: '暂无新消息',
    fullscreenUnsupported: '当前浏览器不支持全屏操作',
  },
  en: {
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    switchToDark: 'Switch to dark theme',
    switchToLight: 'Switch to light theme',
    language: 'Change language',
    logout: 'Log out',
    noMessages: 'No new messages',
    fullscreenUnsupported: 'Fullscreen is not supported by your browser.',
  },
}

const t = computed(() => messages[languageStore.language] || messages['zh-CN'])
const nextLanguageLabel = computed(() => languageStore.language === 'zh-CN' ? 'EN' : '中')

const toggleLanguage = () => {
  const nextLanguage = languageStore.language === 'zh-CN' ? 'en' : 'zh-CN'
  languageStore.setLanguage(nextLanguage)
}

// 路由配置英文标题时使用 meta.titleEn；未配置则保留原标题
const getMenuTitle = menu => {
  if (languageStore.language === 'en') {
    return menu.meta?.titleEn || menu.meta?.title
  }
  return menu.meta?.title
}

// ==================== 未读消息数 ====================
const unreadCount = ref(0)

const showMessages = () => {
  ElMessage.info(t.value.noMessages)
  // TODO: 接入消息接口后改为打开消息抽屉/页面，如：
  // use_router.push({ name: 'messages' })
}

// ==================== 全屏 ====================
const isFullscreen = ref(false)

const syncFullscreenState = () => {
  isFullscreen.value = !!document.fullscreenElement
}

const toggleFullscreen = async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
    } else {
      await document.documentElement.requestFullscreen()
    }
  } catch (e) {
    ElMessage.warning(t.value.fullscreenUnsupported)
  }
}

onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreenState)
})
onUnmounted(() => {
  document.removeEventListener('fullscreenchange', syncFullscreenState)
})

/**
 * ✅ 判断当前用户是否拥有指定权限
 * 支持两种匹配方式：
 *  1. 精确匹配：permissions 包含 meta.permissions
 *  2. 前缀匹配：如拥有 'org' 则放行 'org:manage'（可选，根据你的需求开启）
 */
const hasPermission = (required) => {
  if (!required) return true; // 没有声明权限的路由默认可见
  const permissions = use_Permission.getPermissions();
  return permissions.includes(required);
};

/**
 * ✅ 从路由表动态获取一级菜单，并根据 RBAC 权限过滤：
 * 1. 找 name === 'default' 的路由（即 path 为 '/' 的 LayoutMain）
 * 2. 过滤掉没有 meta.title 的项
 * 3. 只保留当前用户有权限访问的一级菜单
 * 4. 额外检查：如果一级菜单下所有子路由都无权限，则整个菜单隐藏
 */
const firstLevelMenus = computed(() => {
  const root = use_router.options.routes.find(r => r.name === 'default')
  if (!root?.children) return []

  return root.children.filter(route => {
    // 基本条件：有 title
    if (!route.meta?.title) return false;

    // 权限检查：一级菜单本身需要权限
    if (!hasPermission(route.meta?.permissions)) return false;

    // 如果有子路由，检查是否至少有一个子路由有权限
    // 避免用户能看到"组织结构"但点进去全是 404/无权限
    if (route.children?.length) {
      const hasAccessibleChild = route.children.some(child =>
        child.meta?.title && hasPermission(child.meta?.permissions)
      );
      if (!hasAccessibleChild) return false;
    }

    return true;
  });
})

/**
 * ✅ 当前高亮的一级菜单
 */
const defaultMenu = computed(() => use_route.matched[1]?.path ?? '')

/**
 * 切换主题
 */
const toggleTheme = () => {
  use_Theme.toggle()
}

/**
 * 下拉菜单命令处理（退出登录）
 * Session + Cookie 方案：logoff 内部会调用后端 /api/v1/auth/logout
 * 销毁服务端 Session，然后清空本地状态并跳转登录页
 * @param {string} command - el-dropdown-item 的 command 属性值
 */
const handleCommand = async (command) => {
  if (command === 'logout') {
    const permissionStore = usePermissionStore()
    const userStore = useUserStore()

    // 必须先清除登录状态，避免路由守卫将登录页重定向回首页
    userStore.reset()
    permissionStore.reset()

    // 向服务端发送登出请求，销毁 Session
    await auth_logout()

    // 不再删除或重新注册 default 路由，直接进入登录页
    await use_router.replace({ name: 'login' })
  }
}
</script>

<style scoped>
/* ========== 主题变量：与登录页 Login.vue 同一套色板 ==========
   深色 = Harbor 深蓝（默认），浅色 = 纯白底 + 蓝色点缀 */
.menu {
  --menu-bg: #14222e;            /* 登录页 --panel-bg */
  --menu-border: rgba(147, 167, 180, 0.22);
  --menu-text: #e8eef2;          /* 登录页 --input-color */
  --menu-text-hover: #ffffff;
  --menu-muted: #93a7b4;         /* 登录页 --muted-color */
  --accent: #3d94dc;             /* 登录页 --line-focus（聚焦/激活蓝）*/
  --link: #4a9df0;               /* 登录页 --link-color */
  --icon-btn-bg: rgba(255, 255, 255, 0.06);
  --icon-btn-border: rgba(255, 255, 255, 0.22);

  display: flex;
  align-items: center;
  padding: 0 24px;
  height: 10vh;
  background-color: var(--menu-bg);
  border-bottom: 1px solid var(--menu-border);
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s;
}

.menu.is-light {
  --menu-bg: #ffffff;
  --menu-border: #dcdfe6;        /* 登录页 --line-color */
  --menu-text: #303133;          /* 登录页 --input-color */
  --menu-text-hover: #1f2329;
  --menu-muted: #909399;         /* 登录页 --muted-color */
  --accent: #5b93c7;             /* 登录页 --btn-bg / --line-focus */
  --link: #3f7dab;               /* 登录页 --link-color */
  --icon-btn-bg: #f0f4f9;        /* 登录页 --visual-base */
  --icon-btn-border: #c0c6cf;    /* 登录页浅色复选框边框 */
}

.menu-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  margin-right: 40px;
}

.menu-logo-text {
  font-size: 20px;
  font-weight: 700;
  color: var(--link);
  letter-spacing: 0.5px;
  user-select: none;
}

/* ========== el-menu：用组件变量接管颜色，不再跟随 el 默认蓝 ========== */
.el-menu-demo {
  /* 只留这一个：菜单项的基础文字色没有显式规则兜底，其余 hover/active/背景
     均由下方 :deep 规则接管，对应的 el 变量属于重复 */
  --el-menu-text-color: var(--menu-muted);

  flex: 1;
  border-bottom: none;
  background-color: transparent;
}
.el-menu-demo :deep(.el-menu-item) {
  border-bottom: 2px solid transparent;
}
.el-menu-demo :deep(.el-menu-item:hover) {
  background-color: transparent;
  color: var(--menu-text-hover);
}
.el-menu-demo :deep(.el-menu-item.is-active) {
  color: var(--accent);
  border-bottom: 2px solid var(--accent);
  background-color: transparent;
}

.right-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
  margin-left: 24px;
}

/* EP 默认给相邻 el-button 加 12px 左边距，会导致图标间距不一致；
   这里清零，四个图标的间距统一由上面的 flex gap 控制 */
.right-actions .el-button + .el-button {
  margin-left: 0;
}

/* 图标按钮（消息 / 全屏 / 主题共用） */
.icon-btn {
  width: 34px;
  height: 34px;
  padding: 0;
  color: var(--menu-muted);
  background-color: var(--icon-btn-bg);
  border: 1px solid var(--icon-btn-border);
  transition: all 0.3s ease;
}

.icon-btn:hover,
.icon-btn:focus {
  color: var(--link);
  background-color: var(--icon-btn-bg);
  border-color: var(--link);
  transform: rotate(15deg);
}

/* 语言按钮沿用图标按钮样式，但文字不旋转 */
.language-btn:hover,
.language-btn:focus {
  transform: none;
}

.language-text {
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
}

/* 消息角标定位 */
.msg-badge :deep(.el-badge__content) {
  transform: translate(4px, -4px) scale(1);
}

/* 用户名区域 */
.user-dropdown {
  cursor: pointer;
}

.user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--menu-text);
  transition: color 0.3s ease;
  user-select: none;
  outline: none;
}

.user-trigger:focus,
.user-trigger:focus-visible {
  outline: none;
}

.user-trigger:hover {
  color: var(--link);
}

/* 下拉箭头 */
.arrow-icon {
  font-size: 12px;
  transition: transform 0.3s ease;
}

/* ✅ 点击展开时旋转 */
.arrow-icon.rotate {
  transform: rotate(180deg);
}

.username {
  font-size: 14px;
  color: var(--menu-muted);
}
</style>

<!-- 用户下拉弹层（teleport 到 body，scoped 够不到，用 popper-class + 全局块兜底）
     浅色/深色都显式指定：不能只依赖变量，否则 el 原生 dark 样式会抢过来 -->
<style>
/* ===== 深色 ===== */
.menu-popper-dark {
  background-color: #1b2f3f;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.menu-popper-dark .el-dropdown-menu {
  background-color: #1b2f3f;
}

.menu-popper-dark .el-dropdown-menu__item {
  color: #c9d6df;
}

.menu-popper-dark .el-dropdown-menu__item.is-disabled {
  color: #93a7b4;
  cursor: default;
}

.menu-popper-dark .el-dropdown-menu__item--divided {
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.menu-popper-dark .el-dropdown-menu__item:not(.is-disabled):hover {
  background-color: rgba(255, 255, 255, 0.08);
  color: #4a9df0;
}

.menu-popper-dark .el-popper__arrow::before {
  background: #1b2f3f;
  border-color: rgba(255, 255, 255, 0.15);
}
</style>