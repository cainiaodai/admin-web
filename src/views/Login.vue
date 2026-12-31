<template>
  <!-- Harbor 风格：左侧登录面板 + 右侧菱形几何视觉区 -->
  <div class="login-page" :class="use_Theme.theme ? 'is-light' : 'is-dark'">

    <!-- 左侧登录面板 -->
    <div class="login-main">
      <div class="login-panel">
        <!-- 系统通知：直接显示服务端返回内容，不参与前端语言切换 -->
        <el-alert
          v-if="notices.length"
          :title="notices[0].title"
          :description="notices[0].content"
          type="warning"
          :closable="true"
          show-icon
          class="sys-notice"
          @close="notices = []"
        />

        <!-- 标题行：MirrorHub + 主题切换 + 语言切换 -->
        <div class="panel-title-row">
          <h3 class="panel-title">Admin System</h3>
          <div class="panel-actions">
            <el-button
              circle
              class="theme-btn"
              :aria-label="use_Theme.theme ? t.switchToDark : t.switchToLight"
              :title="use_Theme.theme ? t.switchToDark : t.switchToLight"
              @click="toggleTheme"
            >
              <el-icon v-if="use_Theme.theme"><Moon /></el-icon>
              <el-icon v-else><Sunny /></el-icon>
            </el-button>

            <el-button
              circle
              class="language-btn"
              :aria-label="t.language"
              :title="t.language"
              @click="toggleLanguage"
            >
              <span class="language-text">{{ nextLanguageLabel }}</span>
            </el-button>
          </div>
        </div>

        <el-form :model="account" class="login-form" @submit.prevent>
          <!-- Harbor 风格：无边框、仅下划线的输入框 -->
          <el-form-item class="form-item">
            <el-input
              v-model="account.userName"
              :placeholder="t.username"
              :prefix-icon="User"
              @keyup.enter="login"
            />
          </el-form-item>
          <el-form-item class="form-item">
            <el-input
              v-model="account.password"
              type="password"
              :placeholder="t.password"
              :prefix-icon="Lock"
              show-password
              @keyup.enter="login"
            />
          </el-form-item>

          <div class="form-row">
            <!-- TODO: 后端支持“记住我”后再接入，目前仅为界面占位 -->
            <el-checkbox v-model="rememberMe" class="remember-me">{{ t.rememberMe }}</el-checkbox>
            <el-button type="primary" link class="forget-link" @click="resetPassword">{{ t.forgotPassword }}</el-button>
          </div>

          <!-- 登录失败提示：固定高度防止页面跳动 -->
          <div class="login-error">
            <span v-if="loginErrorText" class="error-text">{{ loginErrorText }}</span>
          </div>

          <el-button
            class="login-btn"
            :class="{ 'is-english': languageStore.language === 'en' }"
            @click="login"
          >
            {{ t.login }}
          </el-button>
        </el-form>
      </div>
    </div>

    <!-- 右侧视觉区：Harbor 标志性的斜切菱形几何背景 -->
    <div class="login-visual" aria-hidden="true" />

    <!-- 页脚版权信息 -->
    <footer class="login-footer">例 : {{ t.copyright }}</footer>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { User, Lock, Moon, Sunny } from '@element-plus/icons-vue' // 引入指定的 Element Plus 图标
import { auth_login, auth_rbac } from '@/api/auth'                 // 引入 Axios 的 http 请求模块
import { useUserStore } from '@/stores/userStore';                 // 引入 Pinia 的 userStore
import { usePermissionStore } from '@/stores/permissionsStore';    // 引入 Pinia 的 permissionStore
import { useThemeStore } from '../stores/themeStore'
import { useLanguageStore } from '@/stores/languageStore.js'             // 引入 Pinia 的 languageStore
import { useRouter } from 'vue-router';
import { outputLogs } from '@/utils/outputLogs';
import { setDefaultRoute } from '@/router/index.js';               // 引入设置默认路由的函数
const use_user = useUserStore();
const use_permissions = usePermissionStore();
const use_Theme = useThemeStore();           // Pinia stores/themeStore.js
const languageStore = useLanguageStore();       // Pinia stores/languageStore.js
const use_router = useRouter();

// 登录页中英文文案
const messages = {
  'zh-CN': {
    username: '用户名',
    password: '密码',
    rememberMe: '记住我',
    forgotPassword: '忘记密码？',
    login: '登 录',
    language: '切换语言',
    switchToDark: '切换到深色主题',
    switchToLight: '切换到浅色主题',
    unauthorized: '用户名或密码错误',
    serverError: '服务器内部错误，请稍后再试',
    loginFailed: '登录失败，请稍后再试',
    networkError: '登录失败，网络错误请检查网络连接',
    permissionInitFailed: '权限初始化失败，请联系管理员',
    copyright: 'Copyright © 2026 AdminSystem。保留所有权利。',
  },
  en: {
    username: 'Username',
    password: 'Password',
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot password?',
    login: 'Log in',
    language: 'Change language',
    switchToDark: 'Switch to dark theme',
    switchToLight: 'Switch to light theme',
    unauthorized: 'Incorrect username or password.',
    serverError: 'Internal server error. Please try again later.',
    loginFailed: 'Login failed. Please try again later.',
    networkError: 'Login failed due to a network error. Please check your connection.',
    permissionInitFailed: 'Permission initialization failed. Please contact your administrator.',
    copyright: 'Copyright © 2026 AdminSystem. All Rights Reserved.',
  },
}

const t = computed(() => messages[languageStore.language] || messages['zh-CN'])
// 与主题按钮一致，显示点击后要切换到的目标语言
const nextLanguageLabel = computed(() => languageStore.language === 'zh-CN' ? 'EN' : '中')

const toggleLanguage = () => {
  const nextLanguage = languageStore.language === 'zh-CN' ? 'en' : 'zh-CN'
  languageStore.setLanguage(nextLanguage)
}

// 定义响应式数据对象
const account = ref({
  userName: '',
  password: ''
});

// 定义登录失败的提示信息
const loginError = ref('');
// 内置错误随语言切换；后端返回的其他错误信息保持原文
const loginErrorText = computed(() => {
  return t.value[loginError.value] || loginError.value
});

// 系统通知：使用服务端返回的数据，不参与中英文切换
const notices = ref([
  { title: '系统维护通知', content: '本周六 22:00 - 24:00 系统进行维护，期间无法登录，请提前保存工作内容。' }
]);

// “记住我”开关（纯界面状态，后端未实现前不参与登录逻辑）
const rememberMe = ref(false);

// 定义登录按钮的点击事件处理函数
const login = async () => {
  loginError.value = ''
  try {
    // 1. 登录。成功后服务端创建 Session，并通过 Set-Cookie 种下 JSESSIONID，
    //    之后的请求由浏览器自动携带，前端不需要保存/管理任何凭证
    const res = await auth_login(account.value.userName, account.value.password)
    outputLogs("at Login.vue", "登录成功");
    outputLogs("at Login.vue", "返回数据: " + JSON.stringify(res.data));
    // ★ 注意：res.data.data 里不再有 token/refreshToken/expireTime，
    //   userStore 只存界面展示需要的用户信息
    use_user.setUsers(res.data.datas)
    outputLogs("at Login.vue", "已将返回数据存储到 Pinia 的 userStore 中");
    outputLogs("at Login.vue", "当前userStore中的数据: " + JSON.stringify(use_user.getUsers()));

    // 2. 请求权限（Cookie 自动携带，无需任何前置条件）
    const rbacRes = await auth_rbac()
    outputLogs("at Login.vue", "获取RBAC权限成功");
    outputLogs("at Login.vue", "返回数据: " + JSON.stringify(rbacRes.data));

    const permissions = rbacRes.data.datas

    // ★ 权限为空：说明后端权限初始化失败，不跳转、不存权限，
    //   回退登录态并在登录页提示
    if (!Array.isArray(permissions) || permissions.length === 0) {
      outputLogs("at Login.vue", "RBAC权限为空，权限初始化失败，停止跳转");
      use_user.reset()
      loginError.value = 'permissionInitFailed'
      return
    }

    use_permissions.setPermissions(permissions)
    outputLogs("at Login.vue", "已将RBAC权限存储到 Pinia 的 permissionStore 中");
    outputLogs("at Login.vue", "当前permissionStore中的数据: " + JSON.stringify(use_permissions.getPermissions()));

    // 3. 数据齐了再设置路由和跳转
    outputLogs("at Login.vue", "开始 设置默认路由");
    const defaultTarget = setDefaultRoute()
    outputLogs("at Login.vue", "已设置默认路由");
    outputLogs("at Login.vue", "开始跳转到默认路由");
    use_router.push(defaultTarget ?? { name: "login" })
  } catch (error) {
    // ★ 401 的判断统一由 api/http.js 处理（清理状态 + 跳转），
    //   这里只根据它打的标记决定提示文案，不再自行判断 error.response.status
    if (error.code === 401) {
      loginError.value = 'unauthorized'
    } else if (error.response) {
      // 其他 HTTP 层错误（收到了响应，但状态码异常）
      if (error.response.status === 500) {
        loginError.value = 'serverError'
      } else {
        loginError.value = 'loginFailed'
      }
    } else if (error.request) {
      // 请求发出了但没收到任何响应：才是真正的网络错误
      loginError.value = 'networkError'
    } else {
      // 业务失败（http.js 响应拦截器抛出的 Error，message 是后端的失败原因）
      loginError.value = error.message || 'loginFailed'
    }
  }
}

// 定义重置密码按钮的点击事件处理函数
const resetPassword = () => {
  console.log('忘记密码');
  // ★ Bug修复：变量名是 use_router 不是 router，原代码会报 ReferenceError
  use_router.push({ name: 'ForgetPassword' })
};

// 主题切换事件
const toggleTheme = () => {
  use_Theme.toggle()
}
</script>

<style scoped>
/* ========== 主题变量（默认 Harbor 深色；is-light 为浅色） ========== */
.login-page {
  --panel-bg: #14222e;
  --panel-solid: #14222e;
  --title-color: #ffffff;
  --input-color: #e8eef2;
  --line-color: rgba(255, 255, 255, 0.28);
  --line-focus: #3d94dc;
  --btn-bg: #337ec2;
  --btn-hover: #4b97d6;
  --btn-color: #ffffff;
  --link-color: #4a9df0;
  --muted-color: #93a7b4;
  --visual-base: #0e2836;
  --hex-pattern: url("data:image/svg+xml,%3Csvg%20xmlns='http%3A//www.w3.org/2000/svg'%20width='97'%20height='84'%20viewBox='0%200%2096.99%2084'%3E%3Cg%20fill='none'%20stroke='%23ffffff'%20stroke-width='1.5'%3E%3Cpath%20d='M24.25%2C56.00%20L48.50%2C42.00%20L48.50%2C14.00%20L24.25%2C0.00%20L0.00%2C14.00%20L0.00%2C42.00%20Z'/%3E%3Cpath%20d='M72.75%2C56.00%20L96.99%2C42.00%20L96.99%2C14.00%20L72.75%2C0.00%20L48.50%2C14.00%20L48.50%2C42.00%20Z'/%3E%3Cpath%20d='M0.00%2C98.00%20L24.25%2C84.00%20L24.25%2C56.00%20L0.00%2C42.00%20L-24.25%2C56.00%20L-24.25%2C84.00%20Z'/%3E%3Cpath%20d='M48.50%2C98.00%20L72.75%2C84.00%20L72.75%2C56.00%20L48.50%2C42.00%20L24.25%2C56.00%20L24.25%2C84.00%20Z'/%3E%3Cpath%20d='M96.99%2C98.00%20L121.24%2C84.00%20L121.24%2C56.00%20L96.99%2C42.00%20L72.75%2C56.00%20L72.75%2C84.00%20Z'/%3E%3Cpath%20d='M24.25%2C140.00%20L48.50%2C126.00%20L48.50%2C98.00%20L24.25%2C84.00%20L0.00%2C98.00%20L0.00%2C126.00%20Z'/%3E%3Cpath%20d='M72.75%2C140.00%20L96.99%2C126.00%20L96.99%2C98.00%20L72.75%2C84.00%20L48.50%2C98.00%20L48.50%2C126.00%20Z'/%3E%3C/g%3E%3C/svg%3E");
  --hex-a: rgba(130, 190, 245, 0.50);
  --hex-b: rgba(70, 130, 195, 0.18);
  --footer-color: #5d7180;
  --alert-bg: transparent;

  position: relative;
  display: flex;
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

.login-page.is-light {
  /* 纯白底 + 蓝色点缀 */
  --panel-bg: #ffffff;
  --panel-solid: #ffffff;
  --title-color: #1f2329;
  --input-color: #303133;
  --line-color: #dcdfe6;
  --line-focus: #5b93c7;
  --btn-bg: #5b93c7;
  --btn-hover: #4a81b5;
  --btn-color: #ffffff;
  --link-color: #3f7dab;
  --muted-color: #909399;
  --visual-base: #f0f4f9;
  --hex-a: rgba(91, 147, 199, 0.35);
  --hex-b: rgba(91, 147, 199, 0.12);
  --footer-color: #a8abb2;
}

/* ========== 语言与主题按钮 ========== */
.panel-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.language-btn {
  width: 34px;
  height: 34px;
  padding: 0;
  flex-shrink: 0;
  color: var(--muted-color);
  background-color: transparent;
  border: 1px solid var(--line-color);
  transition: color 0.25s ease, border-color 0.25s ease;
}
.language-btn:hover,
.language-btn:focus-visible {
  color: var(--link-color);
  background-color: transparent;
  border-color: var(--link-color);
}
.language-text {
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
}

/* 主题切换按钮 */
.theme-btn {
  width: 34px;
  height: 34px;
  padding: 0;
  flex-shrink: 0;
  color: var(--muted-color);
  background-color: transparent;
  border: 1px solid var(--line-color);
  transition: all 0.3s ease;
}
.theme-btn:hover {
  color: var(--link-color);
  border-color: var(--link-color);
  transform: rotate(15deg);
}

/* ========== 左侧登录面板 ========== */
.login-main {
  position: relative;
  width: 46%;
  min-width: 480px;
  display: flex;
  align-items: center;
  background: var(--panel-bg);
  transition: background 0.3s;
}
.login-panel {
  width: 360px;
  margin-left: clamp(48px, 14%, 180px);
  margin-right: 40px;
}

/* 系统通知条：宽度与表单列对齐 */
.sys-notice {
  width: 100%;
  margin-bottom: 28px;
  box-sizing: border-box;
  background-color: var(--alert-bg);
}

/* 标题行：标题左、主题切换右，垂直居中对齐 */
.panel-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 40px;
}
.panel-title {
  margin: 0;
  font-size: 30px;
  font-weight: 300;
  letter-spacing: 1px;
  color: var(--title-color);
}

/* ========== Harbor 风格下划线输入框 ========== */
.login-form :deep(.el-input__wrapper) {
  background-color: transparent;
  box-shadow: none;
  border-radius: 0;
  border-bottom: 1px solid var(--line-color);
  padding: 4px 2px;
  transition: border-color 0.25s;
}
.login-form :deep(.el-input__wrapper.is-focus) {
  border-bottom-color: var(--line-focus);
  box-shadow: none;
}
.login-form :deep(.el-input__inner) {
  color: var(--input-color);
  height: 34px;
}
.login-form :deep(.el-input__inner::placeholder) {
  color: var(--muted-color);
}
.login-form :deep(.el-input__prefix),
.login-form :deep(.el-input__suffix) {
  color: var(--muted-color);
}
/* 浏览器自动填充时的配色修正 */
.login-form :deep(input:-webkit-autofill) {
  -webkit-box-shadow: 0 0 0 1000px var(--panel-solid) inset;
  -webkit-text-fill-color: var(--input-color);
  caret-color: var(--input-color);
  transition: background-color 9999s ease-out 0s;
}
.form-item {
  margin-bottom: 30px;
}

/* “记住我 / 忘记密码” 同一行 */
.form-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.remember-me {
  --el-checkbox-text-color: var(--muted-color);
  --el-checkbox-input-border: 1px solid var(--line-color);
  --el-checkbox-bg-color: transparent;
  height: auto;
}
.forget-link {
  color: var(--link-color);
  padding: 0;
}

/* 错误提示：固定高度防止跳动 */
.login-error {
  height: 24px;
  line-height: 24px;
}
.error-text {
  font-size: 13px;
  color: #f56c6c;
}

/* 通栏登录按钮 */
.login-btn {
  width: 100%;
  height: 44px;
  margin-top: 14px;
  border: none;
  border-radius: 3px;
  background-color: var(--btn-bg);
  color: var(--btn-color);
  font-size: 15px;
  letter-spacing: 8px;
  transition: background-color 0.25s;
}
.login-btn.is-english {
  letter-spacing: normal;
}
.login-btn:hover,
.login-btn:focus {
  background-color: var(--btn-hover);
  color: var(--btn-color);
}
.login-btn:active {
  background-color: var(--btn-bg);
}

/* ========== 右侧视觉区：斜切菱形几何背景 ========== */
.login-visual {
  position: relative;
  flex: 1;
  background-color: var(--visual-base);
  transition: background-color 0.3s;
}
/* 六边形蜂窝线条层（SVG mask，颜色随主题变量变化） */
.login-visual::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(160deg, var(--hex-a) 0%, var(--hex-b) 100%);
  -webkit-mask-image: var(--hex-pattern);
  mask-image: var(--hex-pattern);
  -webkit-mask-size: 97px 84px;
  mask-size: 97px 84px;
  pointer-events: none;
}

/* ========== 页脚 ========== */
.login-footer {
  position: absolute;
  left: 24px;
  bottom: 18px;
  font-size: 12px;
  color: var(--footer-color);
}


/* ========== 浅色主题精修 ========== */
/* 面板与视觉区之间加一条渐变分割线，衔接更自然 */
.login-page.is-light .login-main::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 1px;
  background: linear-gradient(180deg, transparent 5%, rgba(110, 155, 195, 0.55) 50%, transparent 95%);
}
/* 右侧视觉区加一道径向高光，增加层次 */
.login-page.is-light .login-visual::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(900px 600px at 75% 25%, rgba(255, 255, 255, 0.45), transparent 60%);
  pointer-events: none;
}
/* 登录按钮：蓝色渐变 + 柔和投影 */
.login-page.is-light .login-btn {
  background-image: linear-gradient(135deg, #6ba3d0 0%, #4d87b8 100%);
  border-radius: 4px;
  box-shadow: 0 4px 14px rgba(43, 126, 196, 0.35);
}
.login-page.is-light .login-btn:hover,
.login-page.is-light .login-btn:focus {
  background-image: linear-gradient(135deg, #7db0d8 0%, #5a92c2 100%);
  box-shadow: 0 6px 18px rgba(43, 126, 196, 0.45);
  filter: none;
}
/* “记住我”复选框：未选中 = 白底浅灰边框，选中 = 主题蓝 */
.login-page.is-light .remember-me {
  --el-checkbox-bg-color: #ffffff;
  --el-checkbox-input-border: 1px solid #c0c6cf;
  --el-checkbox-text-color: var(--muted-color);
  --el-checkbox-checked-bg-color: #5b93c7;
  --el-checkbox-checked-input-border-color: #5b93c7;
  --el-checkbox-checked-icon-color: #ffffff;
}
/* 聚焦下划线加一点投影，更通透 */
.login-page.is-light .login-form :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 2px 6px -3px rgba(91, 147, 199, 0.55);
}

/* ========== 窄屏适配：隐藏右侧视觉区 ========== */
@media (max-width: 900px) {
  .login-visual {
    display: none;
  }
  .login-main {
    width: 100%;
    min-width: 0;
  }
  .login-panel {
    margin: 0 auto;
    padding: 0 24px;
  }
  .login-footer {
    left: 0;
    right: 0;
    text-align: center;
  }
}
</style>