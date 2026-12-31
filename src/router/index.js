import { createRouter, createWebHistory } from "vue-router";
import { useUserStore } from "@/stores/userStore";
import { usePermissionStore } from "@/stores/permissionsStore";
import { outputLogs } from "@/utils/outputLogs.js";

const routing_list = [
  {
    // 一级路由：登录页
    path: "/login",
    name: "login",
    component: () => import("@/views/Login.vue"),
    meta: {
      title: "login",
      titleEn: "Login",
      permissions: "auth"
    }
  },
  {
    // 一级路由：主布局
    path: "/",
    name: "default",
    component: () => import("@/views/LayoutMain.vue"),
    redirect: "/login",
    children: [
      {
        // 二级路由：组织结构
        path: "/organizationStructure",
        name: "organizationStructure",
        redirect: () =>
          redirectToFirstAuthorizedChild("organizationStructure"),

        meta: {
          title: "组织结构",
          titleEn: "Organization",
          permissions: "org"
        },
        children: [
          {
            path: "organizationManagement",
            name: "organizationManagement",
            component: () =>
              import("@/components/ContentOrgManage.vue"),
            meta: {
              title: "组织管理",
              titleEn: "Organization Management",
              permissions: "org:manage"
            }
          },
          {
            path: "UserGroupManagement",
            name: "UserGroupManagement",
            component: () =>
              import("@/components/ContentOrgGroup.vue"),
            meta: {
              title: "用户组设置",
              titleEn: "User Groups",
              permissions: "org:group"
            }
          },
          {
            path: "onlineUsers",
            name: "onlineUsers",
            component: () =>
              import("@/components/ContentOrgOnline.vue"),
            meta: {
              title: "在线用户",
              titleEn: "Online Users",
              permissions: "org:online"
            }
          },
          {
            path: "bulkImport",
            name: "bulkImport",
            component: () =>
              import("@/components/ContentOrgImport.vue"),
            meta: {
              title: "批量导入",
              titleEn: "Bulk Import",
              permissions: "org:import"
            }
          },
          {
            path: "OrganizationalSynchronization",
            name: "OrganizationalSynchronization",
            component: () =>
              import("@/components/ContentOrgSync.vue"),
            meta: {
              title: "组织同步",
              titleEn: "Organization Synchronization",
              permissions: "org:sync"
            }
          }
        ]
      },
      {
        // 二级路由：日志管理
        path: "/logManagement",
        name: "logManagement",

        // 根据权限动态选择 loginLog、operationLog 或 optionC
        redirect: () =>
          redirectToFirstAuthorizedChild("logManagement"),

        meta: {
          title: "日志管理",
          titleEn: "Log Management",
          permissions: "log"
        },
        children: [
          {
            path: "operationLog",
            name: "operationLog",
            component: () => import("@/components/ContentLogOperationLog.vue"),
            meta: {
              title: "操作日志",
              titleEn: "Operation Logs",
              permissions: "log:operation"
            }
          },
          {
            path: "notices",
            name: "notices",
            component: () => import("@/components/ContentLogNotices.vue"),
            meta: {
              title: "通知公告",
              titleEn: "Notices",
              permissions: "log:notices"
            }
          }
        ]
      },
      {
        // 二级路由：系统设置
        path: "/systemSetting",
        name: "systemSetting",

        // 根据权限动态选择第一个可访问的子页面
        redirect: () =>
          redirectToFirstAuthorizedChild("systemSetting"),

        meta: {
          title: "系统设置",
          titleEn: "System Settings",
          permissions: "sys"
        },
        children: [
          {
            path: "generalSetting",
            name: "generalSetting",
            component: () =>
              import("@/components/ContentSysGeneralSetting.vue"),
            meta: {
              title: "通用设置",
              titleEn: "General Settings",
              permissions: "sys:general"
            }
          },
          {
            path: "userPermission",
            name: "userPermission",
            component: () =>
              import("@/components/ContentSysUserPermission.vue"),
            meta: {
              title: "用户权限设置",
              titleEn: "User Permissions",
              permissions: "sys:user"
            }
          },
          {
            path: "groupPermission",
            name: "groupPermission",
            component: () =>
              import("@/components/ContentSysGroupPermission.vue"),
            meta: {
              title: "用户组权限设置",
              titleEn: "User Group Permissions",
              permissions: "sys:group"
            }
          },
          {
            path: "notice",
            name: "notice",
            component: () =>
              import("@/components/ContentSysNotice.vue"),
            meta: {
              title: "通知公告",
              titleEn: "Notices",
              permissions: "sys:notice"
            }
          }
        ]
      }
    ]
  }
];

/**
 * 根据 RBAC 权限，查找父级菜单下第一个可访问的子路由。
 *
 * 例如用户只有：
 *   log
 *   log:operationLog
 *
 * 访问 /logManagement 时：
 *   1. loginLog 需要 log:loginLog，无权限，跳过；
 *   2. operationLog 需要 log:operationLog，有权限；
 *   3. 返回 operationLog 路由。
 */
const redirectToFirstAuthorizedChild = (parentName) => {
  const permissionStore = usePermissionStore();
  const permissions = permissionStore.getPermissions();

  const parent = routing_list
    .find(route => route.name === "default")
    ?.children.find(route => route.name === parentName);

  if (!parent?.children?.length) {
    return { name: "default" };
  }

  const target = parent.children.find(child => {
    const requiredPermission = child.meta?.permissions;

    // 未声明权限的子路由默认允许访问
    if (!requiredPermission) {
      return true;
    }

    return permissions.includes(requiredPermission);
  });

  if (target) {
    return { name: target.name };
  }

  // 一级菜单正常只会在至少存在一个可访问子页面时显示
  return { name: "default" };
};

/**
 * 根据 RBAC 权限，找当前用户第一个可访问的页面。
 * 只“查找”，不再 addRoute，避免重复路由和 redirect 状态残留。
 * 返回 vue-router 导航位置（{name} 或 {path}），找不到返回 null。
 */
const findFirstAccessibleRoute = () => {
  const permissions = usePermissionStore().getPermissions();
  const root = routing_list.find(route => route.name === "default");

  // 1. 保持原语义：按权限列表顺序，找第一个非 auth 权限对应的路由
  for (const perm of permissions) {
    if (perm === "auth") continue;
    const path = findRouteByPermission(routing_list, perm);
    if (path) {
      return { path };
    }
  }

  // 2. 兜底：按菜单顺序找第一个“一级+子级”都有权限的路由
  for (const group of root?.children ?? []) {
    const groupPerm = group.meta?.permissions;
    if (groupPerm && !permissions.includes(groupPerm)) continue;

    const child = group.children?.find(
      c => !c.meta?.permissions || permissions.includes(c.meta.permissions)
    );
    if (child) {
      return { name: child.name };
    }
  }

  return null;
};

const router = createRouter({
  history: createWebHistory(),
  routes: routing_list
});

router.beforeEach(async (to, from) => {
  outputLogs("at router/index.js", "进入路由守卫");
  outputLogs(
    "at router/index.js",
    "源路径: " + from.path + " ,目标路径: " + to.path
  );
  outputLogs("at router/index.js", "开始检查用户是否已经登录");

  // Session + Cookie 方案：
  // 前端使用 userStore 中是否存在用户信息判断界面登录态，
  // 真正的 Session 有效性由服务端校验。
  const use_user = useUserStore();
  const loggedIn = use_user.isLoggedIn();

  // 1. 未登录且目标不是登录页，跳转登录页
  if (!loggedIn && to.name !== "login") {
    outputLogs(
      "at router/index.js",
      "用户没有登录，跳转到登录页面"
    );
    return { name: "login" };
  }

  // 2. 未登录且目标是登录页，直接放行
  if (!loggedIn && to.name === "login") {
    outputLogs(
      "at router/index.js",
      "用户没有登录，且目标路由是登录页，放行"
    );
    return true;
  }

  // 3. 已登录但目标是登录页：跳到第一个可访问页面。
  //    ★ 不能 return { name: "default" }：
  //    default 的 redirect 仍是 /login 时会死循环。
  if (loggedIn && to.name === "login") {
    outputLogs(
      "at router/index.js",
      "用户已登录，但目标路由是登录页，跳转到第一个可访问页面"
    );

    const target = findFirstAccessibleRoute();

    if (target) {
      return target;
    }

    // 一个可访问页面都没有：放行，停留在登录页，绝不再跳 default
    return true;
  }

  // 4. 已登录，检查目标路由是否存在
  if (!to.name || !router.hasRoute(to.name)) {
    outputLogs(
      "at router/index.js",
      "用户已登录，但是目标路由不存在，跳转到首页"
    );
    return { name: "default" };
  }

  // 5. 检查目标页面权限
  outputLogs(
    "at router/index.js",
    "用户已登录，开始检查是否有权限访问目标路由"
  );

  const use_permissions = usePermissionStore();
  const permissions = use_permissions.getPermissions();
  const requiredPermission = to.meta?.permissions;

  if (
    requiredPermission &&
    !permissions.includes(requiredPermission)
  ) {
    outputLogs(
      "at router/index.js",
      "用户无权限访问目标路由，跳转到首页"
    );
    return { name: "default" };
  }

  // 6. 正常放行
  outputLogs("at router/index.js", "路由守卫放行");
  return true;
});

/**
 * 递归查找第一个 meta.permissions 与指定权限匹配的路由。
 */
export const findRouteByPermission = (
  routes,
  permission,
  parentPath = ""
) => {
  if (!permission) {
    return null;
  }

  for (const route of routes) {
    const fullPath = route.path.startsWith("/")
      ? route.path
      : parentPath + "/" + route.path;

    if (route.meta?.permissions === permission) {
      return fullPath;
    }

    if (route.children?.length) {
      const found = findRouteByPermission(
        route.children,
        permission,
        fullPath
      );

      if (found) {
        return found;
      }
    }
  }

  return null;
};

/**
 * 登录成功后返回默认首页的导航位置；没有可访问页面时返回 null。
 * Login.vue 拿到返回值后直接 push。
 *
 * 注意：不再使用 router.addRoute 覆盖 default 的 redirect，
 * 权限为空时 default 的 redirect 仍是 /login，盲目跳 default 会死循环。
 */
export const setDefaultRoute = () => findFirstAccessibleRoute();

export default router;