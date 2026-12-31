<template>
  <div class="password-policy" :class="use_Theme.theme ? 'is-light' : 'is-dark'">
    <!-- 面包屑导航 -->
    <div class="breadcrumb-bar">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>系统设置</el-breadcrumb-item>
        <el-breadcrumb-item>密码策略</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 主体内容 -->
    <div class="main-content">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="180px"
        class="policy-form"
        v-loading="loading"
      >
        <el-divider content-position="left">复杂度要求</el-divider>

        <el-form-item label="密码最小长度" prop="minLength">
          <el-input-number v-model="form.minLength" :min="1" :max="255" />
        </el-form-item>

        <el-form-item label="密码最大长度" prop="maxLength">
          <el-input-number v-model="form.maxLength" :min="1" :max="255" />
        </el-form-item>

        <div class="switch-row">
          <el-form-item label="必须包含大写字母" prop="requireUppercase">
            <el-switch v-model="form.requireUppercase" />
          </el-form-item>
          <el-form-item label="必须包含小写字母" prop="requireLowercase">
            <el-switch v-model="form.requireLowercase" />
          </el-form-item>
        </div>

        <div class="switch-row">
          <el-form-item label="必须包含数字" prop="requireDigit">
            <el-switch v-model="form.requireDigit" />
          </el-form-item>
          <el-form-item label="必须包含特殊字符" prop="requireSpecial">
            <el-switch v-model="form.requireSpecial" />
          </el-form-item>
        </div>

        <!-- 实时预览动态生成的正则表达式 -->
        <el-form-item label="生成的正则表达式">
          <el-input
            :model-value="passwordRegex"
            readonly
            class="regex-preview"
          >
            <template #append>
              <el-button @click="copyRegex">复制</el-button>
            </template>
          </el-input>
        </el-form-item>

        <el-divider content-position="left">有效期与历史密码</el-divider>

        <el-form-item label="密码有效期（天）" prop="expirationDays">
          <el-input-number v-model="form.expirationDays" :min="1" :max="3650" />&nbsp;&nbsp;
          <span class="form-tip">到期后强制用户修改密码</span>
        </el-form-item>

        <el-form-item label="历史密码禁止重复次数" prop="historyReuseCount">
          <el-input-number v-model="form.historyReuseCount" :min="0" :max="24" />&nbsp;&nbsp;
          <span class="form-tip">新密码不得与最近 N 次密码相同</span>
        </el-form-item>

        <el-divider content-position="left">账户锁定策略</el-divider>

        <el-form-item label="连续登录失败锁定次数" prop="maxLoginAttempts">
          <el-input-number v-model="form.maxLoginAttempts" :min="1" :max="10" />&nbsp;&nbsp;
          <span class="form-tip">达到该次数后锁定账户</span>
        </el-form-item>

        <el-form-item label="账户锁定时长（分钟）" prop="lockoutDurationMin">
          <el-input-number v-model="form.lockoutDurationMin" :min="0" :max="1440" />&nbsp;&nbsp;
          <span class="form-tip">0 表示永久锁定，需管理员解锁</span>
        </el-form-item>

        <el-divider content-position="left">会话管理</el-divider>

        <el-form-item label="会话超时时间（分钟）" prop="sessionTimeoutMin">
          <el-input-number v-model="form.sessionTimeoutMin" :min="1" :max="43200" />&nbsp;&nbsp;
          <span class="form-tip">超过该时长无操作自动退出登录</span>
        </el-form-item>
      </el-form>
    </div>

    <!-- 底部按钮栏 -->
    <div class="footer-bar">
      <el-button @click="load">重置</el-button>
      <el-button type="primary" :loading="saving" @click="save">保存</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getGlobalSetting, setGlobalSetting } from '@/api/system'
import { useThemeStore } from '@/stores/themeStore'

const use_Theme = useThemeStore()

const formRef = ref(null)
const loading = ref(false)
const saving = ref(false)

const form = ref({
  minLength: 8,
  maxLength: 32,
  requireUppercase: true,
  requireLowercase: true,
  requireDigit: true,
  requireSpecial: true,
  expirationDays: 90,
  historyReuseCount: 5,
  maxLoginAttempts: 5,
  lockoutDurationMin: 30,
  sessionTimeoutMin: 30
})

/**
 * 统一处理请求异常
 * 401 的清理状态 + 跳转登录页由 api/http.js 统一处理，
 * 这里只根据它打的 code === 401 标记弹提示，不再自行判断 error.response.status
 */
const handleRequestError = (error, fallbackMsg) => {
  if (error.code === 401) {
    ElMessage.error('登录状态无效或已过期')
  } else if (!error.response) {
    ElMessage.error('网络错误，请检查网络连接')
  } else {
    ElMessage.error(
      error.response.data?.description ||
      error.response.data?.message ||
      fallbackMsg
    )
  }
}

/**
 * 根据复杂度开关 + 最小/最大长度，前端动态生成密码正则表达式字符串
 * 全部开关关闭时：^\S{min,max}$
 * 每开一个开关在前面追加对应的前瞻 (?=.*[...])
 * 说明：\S 表示密码中不允许出现空白字符
 */
const passwordRegex = computed(() => {
  const { minLength, maxLength, requireUppercase, requireLowercase, requireDigit, requireSpecial } = form.value
  let lookaheads = ''
  if (requireUppercase) lookaheads += '(?=.*[A-Z])'
  if (requireLowercase) lookaheads += '(?=.*[a-z])'
  if (requireDigit) lookaheads += '(?=.*\\d)'
  if (requireSpecial) lookaheads += '(?=.*[^A-Za-z0-9])'
  return `^${lookaheads}\\S{${minLength},${maxLength}}$`
})

// 复制正则到剪贴板
const copyRegex = async () => {
  try {
    await navigator.clipboard.writeText(passwordRegex.value)
    ElMessage.success('正则表达式已复制')
  } catch (e) {
    ElMessage.warning('复制失败，请手动选择复制')
  }
}

/**
 * 反向解析服务端返回的 passwordRegex，回填复杂度设置
 * 支持格式：^\S{min,max}$ 以及带 0~4 个前瞻的完整格式
 *   → minLength/maxLength 从 \S{min,max}$ 提取
 *   → 四个开关按是否包含对应前瞻判断
 */
const parsePasswordRegex = (regexStr) => {
  if (!regexStr || typeof regexStr !== 'string') return
  // 解析长度：\S{min,max}$
  const lenMatch = regexStr.match(/\\S\{(\d+),(\d+)\}\$$/)
  if (lenMatch) {
    form.value.minLength = Number(lenMatch[1])
    form.value.maxLength = Number(lenMatch[2])
  }
  // 解析四个复杂度开关
  form.value.requireUppercase = regexStr.includes('(?=.*[A-Z])')
  form.value.requireLowercase = regexStr.includes('(?=.*[a-z])')
  form.value.requireDigit = regexStr.includes('(?=.*\\d)')
  form.value.requireSpecial = regexStr.includes('(?=.*[^A-Za-z0-9])')
}

// 校验：最小长度 <= 最大长度
const validateLength = (rule, value, callback) => {
  if (rule.field === 'minLength' && value > form.value.maxLength) {
    callback(new Error('最小长度不能大于最大长度'))
  } else if (rule.field === 'maxLength' && value < form.value.minLength) {
    callback(new Error('最大长度不能小于最小长度'))
  } else {
    callback()
  }
}

const rules = {
  minLength: [
    { required: true, message: '请填写密码最小长度', trigger: 'blur' },
    { validator: validateLength, trigger: 'change' }
  ],
  maxLength: [
    { required: true, message: '请填写密码最大长度', trigger: 'blur' },
    { validator: validateLength, trigger: 'change' }
  ],
  expirationDays: [{ required: true, message: '请填写密码有效期', trigger: 'blur' }],
  historyReuseCount: [{ required: true, message: '请填写历史密码禁止重复次数', trigger: 'blur' }],
  maxLoginAttempts: [{ required: true, message: '请填写连续登录失败锁定次数', trigger: 'blur' }],
  lockoutDurationMin: [{ required: true, message: '请填写账户锁定时长', trigger: 'blur' }],
  sessionTimeoutMin: [{ required: true, message: '请填写会话超时时间', trigger: 'blur' }]
}

// 加载当前策略（后端约定：全局只有一条，GET 返回该条或 null）
const load = async () => {
  loading.value = true
  try {
    const res = await getGlobalSetting()
    const data = res.data.datas
    if (data) {
      // 1. 先反向解析 passwordRegex，回填复杂度设置（开关 + 长度）
      parsePasswordRegex(data.passwordRegex)
      // 2. 其他字段直接用服务端数据覆盖，实现实时显示
      form.value.expirationDays = data.expirationDays ?? form.value.expirationDays
      form.value.historyReuseCount = data.historyReuseCount ?? form.value.historyReuseCount
      form.value.maxLoginAttempts = data.maxLoginAttempts ?? form.value.maxLoginAttempts
      form.value.lockoutDurationMin = data.lockoutDurationMin ?? form.value.lockoutDurationMin
      form.value.sessionTimeoutMin = data.sessionTimeoutMin ?? form.value.sessionTimeoutMin
    }
  } catch (e) {
    handleRequestError(e, '加载全局设置失败')
  } finally {
    loading.value = false
  }
}

// 保存：组装 JSON（含动态生成的正则表达式），通过 setGlobalSetting 发送
const save = async () => {
  await formRef.value.validate()
  saving.value = true
  try {
    const payload = {
      expirationDays: form.value.expirationDays,
      historyReuseCount: form.value.historyReuseCount,
      maxLoginAttempts: form.value.maxLoginAttempts,
      lockoutDurationMin: form.value.lockoutDurationMin,
      sessionTimeoutMin: form.value.sessionTimeoutMin,
      passwordRegex: passwordRegex.value
    }
    await setGlobalSetting(payload)
    ElMessage.success('保存成功')
  } catch (e) {
    handleRequestError(e, '保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<style scoped>
/* ========== 主题变量：与登录页 Login.vue 同一套色板 ==========
   深色 = Harbor 深蓝（默认），浅色 = 纯白底 + 蓝色点缀 */
.password-policy {
  --page-bg: #0d1822;
  --panel-bg: #14222e;          /* 登录页 --panel-bg */
  --border: rgba(147, 167, 180, 0.22);
  --text: #e8eef2;              /* 登录页 --input-color */
  --muted: #93a7b4;             /* 登录页 --muted-color */

  /* Element Plus 主色整体替换：开关/保存按钮/聚焦态全部跟随主题 */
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

.password-policy.is-light {
  --page-bg: #f0f4f9;           /* 登录页 --visual-base */
  --panel-bg: #ffffff;
  --border: #dcdfe6;            /* 登录页 --line-color */
  --text: #303133;
  --muted: #909399;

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
  overflow: auto;
  padding: 0;
  background-color: var(--panel-bg);
  box-sizing: border-box;
  transition: background-color 0.3s;
}

.policy-form {
  width: 100%;
  max-width: none;
  min-height: 100%;
  background-color: var(--panel-bg);
  padding: 24px 32px;
  box-sizing: border-box;
  transition: background-color 0.3s;

  /* 表单内 el 组件颜色接管 */
  --el-text-color-primary: var(--text);
  --el-text-color-regular: var(--text);
  --el-border-color: var(--border);
  --el-border-color-light: var(--border);
  --el-fill-color-blank: var(--panel-bg);
}

/* 分组分割线：线和文字跟随主题 */
.policy-form :deep(.el-divider) {
  --el-border-color: var(--border);
  margin: 28px 0 20px;
}

.policy-form :deep(.el-divider__text) {
  color: var(--text);
  font-weight: 600;
}

.policy-form :deep(.el-form-item__label) {
  color: var(--text);
}

.policy-form .form-tip {
  color: var(--muted);
}

/* 正则预览输入框 */
.policy-form .regex-preview {
  max-width: 640px;
  font-family: Consolas, Monaco, monospace;
}

.policy-form .regex-preview :deep(.el-input__inner) {
  color: var(--muted);
}

/* 开关两行：横向排列，间距压短 */
.policy-form .switch-row {
  display: flex;
  gap: 60px;
}

.policy-form .switch-row .el-form-item {
  margin-bottom: 8px;
}

/* ========== 底部按钮栏 ========== */
.footer-bar {
  height: 56px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background-color: var(--panel-bg);
  border-top: 1px solid var(--border);
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s;
}

/* 按钮整体向左偏移 */
.footer-bar > * {
  position: relative;
  left: -100px;
}
</style>