<template>
  <div class="org-sync-management" :class="use_Theme.theme ? 'is-light' : 'is-dark'">
    <!-- 面包屑导航 -->
    <div class="breadcrumb-bar">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>组织结构</el-breadcrumb-item>
        <el-breadcrumb-item>组织同步</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 主体内容 -->
    <div class="main-content">
      <!-- 右侧：同步任务列表 -->
      <div class="right-panel">
        <div class="toolbar">
          <el-button type="primary" :icon="Refresh" size="small">刷新</el-button>
          <el-button type="primary" :icon="Plus" size="small" @click="openAddDialog">添加</el-button>
        </div>
        <div class="table-wrapper">
          <el-table
            :data="syncTableData"
            style="width: 100%"
            height="100%"
            border
            stripe
            highlight-current-row
          >
            <el-table-column type="index" label="序号" width="60" align="center" />
            <el-table-column prop="name" label="名称" width="100" />
            <el-table-column prop="type" label="类型" width="90" />
            <el-table-column prop="status" label="状态" width="70" align="center" />
            <el-table-column prop="cycle" label="周期" width="80" align="center" />
            <el-table-column prop="onOff" label="on/off" width="80" align="center" />
            <el-table-column label="操作" min-width="420">
              <template #default>
                <div class="operation-btns">
                  <el-button type="primary" size="small">编辑</el-button>
                  <el-button type="primary" size="small">删除</el-button>
                  <el-button type="primary" size="small">立即同步</el-button>
                  <el-button type="primary" size="small">周期日志</el-button>
                  <el-button type="primary" size="small">账户日志</el-button>
                  <el-button type="primary" size="small">错误日志</el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>

  <!-- 添加同步任务：微软 AD 同步配置 -->
  <el-dialog
    v-model="addDialogVisible"
    title="添加同步任务"
    width="560px"
    :close-on-click-modal="false"
    :class="['sync-dialog', use_Theme.theme ? 'is-light' : 'is-dark']"
  >
    <el-form
      ref="addFormRef"
      :model="addForm"
      :rules="addRules"
      label-width="110px"
      label-position="right"
    >
      <el-form-item label="任务名称" prop="name">
        <el-input v-model="addForm.name" placeholder="请输入任务名称" clearable maxlength="50" />
      </el-form-item>
      <el-form-item label="同步类型" prop="type">
        <el-select v-model="addForm.type" style="width: 100%">
          <el-option label="AD（微软活动目录）" value="AD" />
          <el-option label="LDAP" value="ldap" />
        </el-select>
      </el-form-item>
      <el-form-item label="服务器地址" prop="host">
        <el-input v-model="addForm.host" placeholder="例如：ad.example.com 或 192.168.1.10" clearable />
      </el-form-item>
      <el-form-item label="端口" prop="port">
        <el-input-number v-model="addForm.port" :min="1" :max="65535" style="width: 100%" controls-position="right" />
      </el-form-item>
      <el-form-item label="Base DN" prop="baseDn">
        <el-input v-model="addForm.baseDn" placeholder="例如：DC=example,DC=com" clearable />
      </el-form-item>
      <el-form-item label="绑定 DN" prop="bindDn">
        <el-input v-model="addForm.bindDn" placeholder="例如：CN=sync,OU=Service,DC=example,DC=com" clearable />
      </el-form-item>
      <el-form-item label="绑定密码" prop="bindPassword">
        <el-input v-model="addForm.bindPassword" type="password" placeholder="请输入绑定账户密码" show-password clearable />
      </el-form-item>
      <el-form-item label="同步周期" prop="cycle">
        <el-select v-model="addForm.cycle" style="width: 100%">
          <el-option label="手动" value="手动" />
          <el-option label="每小时" value="每小时" />
          <el-option label="每天 03:00" value="每天 03:00" />
          <el-option label="每周一 03:00" value="每周一 03:00" />
          <el-option label="每月 1 日 03:00" value="每月 1 日 03:00" />
        </el-select>
      </el-form-item>
      <el-form-item label="启用" prop="onOff">
        <el-switch v-model="addForm.onOff" active-value="on" inactive-value="off" />
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <el-input v-model="addForm.description" type="textarea" :rows="2" placeholder="可选" maxlength="200" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="addSubmitting" @click="submitAdd">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import { useThemeStore } from '@/stores/themeStore'

const use_Theme = useThemeStore()

// ========== 添加同步任务对话框 ==========
const addDialogVisible = ref(false)
const addFormRef = ref(null)
const addSubmitting = ref(false)

const addForm = ref({
  name: '',
  type: 'AD',
  host: '',
  port: 389,
  baseDn: '',
  bindDn: '',
  bindPassword: '',
  cycle: '每天 03:00',
  onOff: 'on',
  description: ''
})

const addRules = {
  name: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择同步类型', trigger: 'change' }],
  host: [{ required: true, message: '请输入服务器地址', trigger: 'blur' }],
  port: [{ required: true, message: '请输入端口', trigger: 'blur' }],
  baseDn: [{ required: true, message: '请输入 Base DN', trigger: 'blur' }],
  bindDn: [{ required: true, message: '请输入绑定 DN', trigger: 'blur' }],
  bindPassword: [{ required: true, message: '请输入绑定密码', trigger: 'blur' }],
  cycle: [{ required: true, message: '请选择同步周期', trigger: 'change' }]
}

const openAddDialog = () => {
  addForm.value = {
    name: '',
    type: 'AD',
    host: '',
    port: 389,
    baseDn: '',
    bindDn: '',
    bindPassword: '',
    cycle: '每天 03:00',
    onOff: 'on',
    description: ''
  }
  if (addFormRef.value) {
    addFormRef.value.clearValidate()
  }
  addDialogVisible.value = true
}

const submitAdd = async () => {
  if (addSubmitting.value || !addFormRef.value) return

  try {
    await addFormRef.value.validate()
  } catch {
    ElMessage.warning('请完善表单信息')
    return
  }

  addSubmitting.value = true
  try {
    // TODO: 后端接口就绪后替换为 API 调用
    syncTableData.value.push({
      name: addForm.value.name.trim(),
      type: addForm.value.type,
      status: 'Y',
      cycle: addForm.value.cycle,
      onOff: addForm.value.onOff
    })
    ElMessage.success('添加成功')
    addDialogVisible.value = false
  } finally {
    addSubmitting.value = false
  }
}

// 同步任务表格数据
const syncTableData = ref([
  {
    name: 'AD',
    type: 'ldap',
    status: 'Y',
    cycle: '3:00',
    onOff: 'on'
  },
  {
    name: '...',
    type: '...',
    status: '...',
    cycle: '...',
    onOff: '...'
  }
])
</script>

<style scoped>
/* ========== 主题变量：与登录页 Login.vue 同一套色板 ==========
   深色 = Harbor 深蓝（默认），浅色 = 纯白底 + 蓝色点缀 */
.org-sync-management {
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
  --row-active-bg: #16344a;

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
  background-color: var(--page-bg);
  box-sizing: border-box;
  width: 100%;
  transition: background-color 0.3s;
}

.org-sync-management.is-light {
  --page-bg: #f0f4f9;           /* 登录页 --visual-base */
  --panel-bg: #ffffff;
  --header-bg: #f5f8fb;
  --border: #dcdfe6;            /* 登录页 --line-color */
  --text: #303133;
  --muted: #909399;
  --accent: #5b93c7;            /* 登录页 --btn-bg / --line-focus */
  --link: #3f7dab;              /* 登录页 --link-color */
  --row-alt-bg: #f0f4f9;
  --row-active-bg: #dce9f4;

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
  justify-content: flex-start;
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

/* ========== 右侧面板 ========== */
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
  /* 斑马行/表头底色兜底（须不透明）+ 边框 */
  --el-fill-color-lighter: var(--row-alt-bg);
  --el-table-border-color: var(--border);

  background-color: var(--panel-bg);
  border-radius: 0;
  transition: background-color 0.3s;
}

.table-wrapper :deep(.el-table__inner-wrapper),
.table-wrapper :deep(.el-table__header-wrapper),
.table-wrapper :deep(.el-table__body-wrapper) {
  background-color: var(--panel-bg);
}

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

/* 斑马行：EP 条纹实现各版本不一（类名 / nth-child / 写死色），三层兜底 */
.table-wrapper :deep(.el-table__body tr.el-table__row--striped > td.el-table__cell),
.table-wrapper :deep(.el-table__body tr:nth-child(even) > td.el-table__cell) {
  background-color: var(--row-alt-bg) !important;
}

.table-wrapper :deep(.el-table__body tr.hover-row td.el-table__cell),
.table-wrapper :deep(.el-table__body tr.el-table__row:hover td.el-table__cell) {
  background-color: var(--row-alt-bg);
}

.table-wrapper :deep(.el-table__body tr.current-row td.el-table__cell) {
  background-color: var(--row-active-bg);
}

.table-wrapper :deep(.el-table__row) {
  height: 40px;
}

/* 操作按钮组：紧凑排列在一行 */
.operation-btns {
  display: flex;
  gap: 4px;
  flex-wrap: nowrap;
}

.operation-btns .el-button {
  border-radius: 0;
  padding: 0 6px;
  height: 24px;
  font-size: 12px;
  white-space: nowrap;
}
</style>

<!-- ========== 添加同步任务对话框：teleport 到 body，scoped 够不到，必须用全局块 ========== -->
<style>
.sync-dialog {
  /* 深色（默认） */
  --dlg-bg: #14222e;
  --dlg-header-bg: #14222e;   /* 与对话框底色一致：标题行融入底色，仅靠边框线分隔 */
  --dlg-border: #35424e;   /* 实心边框色 = rgba(147,167,180,0.22) 在深色底上的合成色 */
  --dlg-text: #e8eef2;
  --dlg-muted: #93a7b4;
  --dlg-label: #c9d6df;

  --el-color-primary: #337ec2;
  --el-color-primary-dark-2: #2c6eae;
  --el-color-primary-light-3: #4b97d6;
  --el-color-primary-light-5: #6fa8d8;
  --el-color-primary-light-7: #93bde3;
  --el-color-primary-light-8: #a8c9e8;
  --el-color-primary-light-9: #d6e5f2;

  --el-input-bg-color: rgba(255, 255, 255, 0.06);
  --el-input-border-color: rgba(147, 167, 180, 0.35);
  --el-input-hover-border-color: #93a7b4;
  --el-input-focus-border-color: #3d94dc;
  --el-select-input-color: #e8eef2;

  /* 黑框修复：弹窗根元素 padding 区域与主题统一 */
  --el-dialog-bg-color: var(--dlg-bg);
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28);
}

.sync-dialog.is-light {
  --dlg-bg: #ffffff;
  --dlg-header-bg: #ffffff;
  --dlg-border: #dcdfe6;
  --dlg-text: #303133;
  --dlg-muted: #909399;
  --dlg-label: #475569;

  --el-color-primary: #5b93c7;
  --el-color-primary-dark-2: #4a81b5;
  --el-color-primary-light-3: #6ba3d0;
  --el-color-primary-light-5: #8bb8d8;
  --el-color-primary-light-7: #aacbe3;
  --el-color-primary-light-8: #c3d8ec;
  --el-color-primary-light-9: #dce9f4;

  --el-input-bg-color: #ffffff;
  --el-input-border-color: #dcdfe6;
  --el-input-hover-border-color: #c0c6cf;
  --el-input-focus-border-color: #5b93c7;
  --el-select-input-color: #303133;
}

.sync-dialog .el-dialog__header {
  background-color: var(--dlg-header-bg);
  border-bottom: 1px solid var(--dlg-border);
  margin-right: 0;
}

.sync-dialog .el-dialog__title {
  color: var(--dlg-text);
  font-weight: 600;
}

.sync-dialog .el-dialog__headerbtn .el-dialog__close {
  color: var(--dlg-muted);
}

.sync-dialog .el-dialog__body {
  background-color: var(--dlg-bg);
}

.sync-dialog .el-dialog__footer {
  border-top: 1px solid var(--dlg-border);
  background-color: var(--dlg-bg);
}

.sync-dialog .el-form-item__label {
  color: var(--dlg-label);
}
</style>