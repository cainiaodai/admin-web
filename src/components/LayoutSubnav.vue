<template>
  <div class="category-sidebar" :class="use_Theme.theme ? 'is-light' : 'is-dark'">
    <!-- 二级菜单：根据 RBAC 权限动态过滤 -->
    <el-menu
      :default-active="activeSub"
      class="sidebar-menu"
      router
    >
      <el-menu-item
        v-for="menu in secondLevelMenus"
        :key="menu.name"
        :index="menuFullPath(menu)"
      >
        {{ getMenuTitle(menu) }}
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePermissionStore } from '@/stores/permissionsStore'
import { useThemeStore } from '@/stores/themeStore'
import { useLanguageStore } from '@/stores/languageStore.js'

const use_route = useRoute()
const use_router = useRouter()
const use_Permission = usePermissionStore()
const use_Theme = useThemeStore()
const languageStore = useLanguageStore()

// 当前二级路由的完整路径，如 /organizationManagement
const groupPath = computed(() => use_route.matched[1]?.path ?? '')

/**
 * ✅ 判断当前用户是否拥有指定权限
 */
const hasPermission = (required) => {
  if (!required) return true;
  const permissions = use_Permission.getPermissions();
  return permissions.includes(required);
};

/**
 * ✅ 根据当前二级路由，从路由表中反查出该路由记录
 */
const currentGroup = computed(() => {
  if (!groupPath.value) return null
  const root = use_router.options.routes.find(r => r.name === 'default')
  return root?.children?.find(r => r.path === groupPath.value) ?? null
})

/**
 * ✅ 当前二级路由的子路由（三级路由）即为二级菜单，
 *    根据 RBAC 权限过滤，只显示有权限的菜单项
 */
const secondLevelMenus = computed(() => {
  if (!currentGroup.value?.children) return []

  return currentGroup.value.children.filter(route => {
    // 基本条件：有 title
    if (!route.meta?.title) return false;
    // 权限检查
    return hasPermission(route.meta?.permissions);
  });
})

/**
 * 根据当前语言读取菜单标题。
 * 中文使用 meta.title，英文优先使用 meta.titleEn。
 */
const getMenuTitle = (menu) => {
  if (languageStore.language === 'en') {
    return menu.meta?.titleEn || menu.meta?.title
  }
  return menu.meta?.title
}

/**
 * el-menu 的 router 模式下，index 就是要跳转的路径
 */
const menuFullPath = (menu) =>
  menu.path.startsWith('/')
    ? menu.path
    : `${groupPath.value}/${menu.path}`

// 当前激活项就是当前完整路径
const activeSub = computed(() => use_route.path)
</script>

<style scoped>
/* ========== 主题变量：与登录页 Login.vue 同一套色板 ==========
   深色 = Harbor 深蓝（默认），浅色 = 纯白底 + 蓝色点缀 */
.category-sidebar {
  --side-bg: #14222e;            /* 登录页 --panel-bg */
  --side-border: rgba(147, 167, 180, 0.22);
  --side-text: #93a7b4;          /* 登录页 --muted-color */
  --side-text-hover: #e8eef2;    /* 登录页 --input-color */
  --accent: #3d94dc;             /* 登录页 --line-focus */
  --link: #4a9df0;               /* 登录页 --link-color */
  --item-hover-bg: rgba(255, 255, 255, 0.06);
  --item-active-bg: rgba(61, 148, 220, 0.16);

  width: 220px;
  flex-shrink: 0;
  background-color: var(--side-bg);
  border: 1px solid var(--side-border);
  border-radius: 0px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
  transition: background-color 0.3s, border-color 0.3s;
}

.category-sidebar.is-light {
  --side-bg: #ffffff;
  --side-border: #dcdfe6;        /* 登录页 --line-color */
  --side-text: #606266;
  --side-text-hover: #1f2329;
  --accent: #5b93c7;             /* 登录页 --btn-bg / --line-focus */
  --link: #3f7dab;               /* 登录页 --link-color */
  --item-hover-bg: #f0f4f9;      /* 登录页 --visual-base */
  --item-active-bg: rgba(91, 147, 199, 0.14);
}

/* 颜色全部由下方显式 :deep 规则接管，不再需要 el-menu 变量 */
.sidebar-menu {
  border-right: none;
  background-color: transparent;
  padding: 8px 0;
}

.sidebar-menu :deep(.el-menu-item) {
  height: 44px;
  line-height: 44px;
  margin: 4px 12px;
  padding: 0 16px !important;
  border-radius: 6px;
  font-size: 14px;
  color: var(--side-text);
  transition: all 0.3s ease;
}

.sidebar-menu :deep(.el-menu-item:hover) {
  background-color: var(--item-hover-bg);
  color: var(--side-text-hover);
}

/* 选中项：主题蓝底 + 左侧指示条 */
.sidebar-menu :deep(.el-menu-item.is-active) {
  background-color: var(--item-active-bg) !important;
  color: var(--link);
  font-weight: 500;
}

.sidebar-menu :deep(.el-menu-item.is-active::before) {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 16px;
  background-color: var(--accent);
  border-radius: 0 2px 2px 0;
}
</style>