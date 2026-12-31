<template>
  <div class="global-permission-settings" :class="use_Theme.theme ? 'is-light' : 'is-dark'">
    <!-- 面包屑导航 -->
    <div class="breadcrumb-bar">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>系统设置</el-breadcrumb-item>
        <el-breadcrumb-item>全局用户权限设置</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 主体内容：左侧用户表格 + 右侧权限区 -->
    <div class="main-content">
      <!-- 左侧：用户列表（表格） -->
      <div class="panel user-panel">
        <div class="panel-header">
          <span class="panel-title">用户列表</span>
        </div>
        <div class="user-filter">
          <el-input
            v-model="userKeyword"
            placeholder="搜索用户名 / 姓名"
            clearable
            size="small"
          />
        </div>
        <div class="user-table-wrap" v-loading="userLoading">
          <el-table
            :data="filteredUsers"
            size="small"
            highlight-current-row
            class="user-table"
            empty-text="暂无用户"
            @current-change="handleUserChange"
          >
            <el-table-column label="用户名" min-width="90">
              <template #default="{ row }">
                <span class="cell-mono">{{ row.username || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="姓名" min-width="90">
              <template #default="{ row }">
                {{ row.realName || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="部门" min-width="90">
              <template #default="{ row }">
                {{ row.deptName || '-' }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 右侧：上权限树 + 下已选权限 -->
      <div class="right-area">
        <!-- 权限树 -->
        <div class="panel tree-panel">
          <div class="panel-header">
            <span class="panel-title">权限分配</span>
            <div class="panel-actions">
              <el-input
                v-model="filterText"
                placeholder="搜索权限名称 / 编码"
                clearable
                size="small"
                class="filter-input"
              />
              <el-button size="small" @click="toggleExpand(true)">展开</el-button>
              <el-button size="small" @click="toggleExpand(false)">收起</el-button>
            </div>
          </div>
          <div class="tree-body" v-loading="treeLoading">
            <el-tree
              v-if="!treeLoading"
              ref="treeRef"
              :data="permissionTree"
              :props="treeProps"
              node-key="id"
              show-checkbox
              default-expand-all
              :expand-on-click-node="false"
              :filter-node-method="filterNode"
              :disabled="!currentUser"
              @check="handleCheck"
            >
              <template #default="{ data }">
                <span class="tree-node">
                  <span class="node-name">{{ data.name }}</span>
                </span>
              </template>
            </el-tree>
            <div v-if="!currentUser && !treeLoading" class="tree-placeholder">
              请先选择左侧用户
            </div>
          </div>
        </div>

        <!-- 已选权限预览 -->
        <div class="panel preview-panel">
          <div class="panel-header">
            <span class="panel-title">
              已选权限（{{ checkedLeafCount }} 项）
              <template v-if="currentUser">
                <span class="current-user-tag field-mono">{{ currentUser.username }}</span>
                <span class="current-user-tag">{{ currentUser.realName || '-' }}</span>
              </template>
            </span>
            <div class="panel-actions">
              <el-button :disabled="!currentUser" @click="handleReset">重置</el-button>
              <el-button type="primary" :loading="saving" :disabled="!currentUser" @click="handleSave">
                保存
              </el-button>
            </div>
          </div>
          <div class="preview-body">
            <template v-if="checkedPermissions.length">
              <div v-for="item in checkedPermissions" :key="item.id" class="permission-tag">
                <span class="tag-name">{{ item.name }}</span>
                <span class="tag-code">{{ item.code }}</span>
              </div>
            </template>
            <el-empty
              v-else
              :description="currentUser ? '尚未选择任何权限' : '请先选择左侧用户'"
              :image-size="60"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useThemeStore } from '@/stores/themeStore'
import { getBriefUserList, getUserPermission, setUserPermission, getPermissionList } from '@/api/system'

const use_Theme = useThemeStore()

/* ================= 权限树数据：进入页面时从接口加载 ================= */
const permissionTree = ref([])
const treeLoading = ref(false)

const treeProps = {
  label: 'name',
  children: 'children'
}

/* ================= 状态 ================= */
const users = ref([])
const userLoading = ref(false)
const userKeyword = ref('')
const currentUser = ref(null)

const treeRef = ref()
const filterText = ref('')
const permLoading = ref(false)
const saving = ref(false)

const checkedPermissions = ref([])
const checkedLeafCount = computed(() => checkedPermissions.value.length)

/* 用户列表过滤 */
const filteredUsers = computed(() => {
  const kw = userKeyword.value.trim().toLowerCase()
  if (!kw) return users.value
  return users.value.filter(u =>
    (u.username || '').toLowerCase().includes(kw) ||
    (u.realName || '').toLowerCase().includes(kw)
  )
})

/* ================= 数据加载：权限树 ================= */
async function loadPermissionTree() {
  treeLoading.value = true
  try {
    const res = await getPermissionList()
    if (res.data.code === 200) {
      permissionTree.value = res.data.datas || []
    } else {
      ElMessage.error(res.data.message || '获取权限列表失败')
    }
  } catch (e) {
    ElMessage.error('获取权限列表失败')
  } finally {
    treeLoading.value = false
  }
}

/* ================= 数据加载：用户列表 ================= */
async function loadUsers() {
  userLoading.value = true
  try {
    const res = await getBriefUserList()
    if (res.data.code === 200) {
      users.value = res.data.datas || []
    } else {
      ElMessage.error(res.data.message || '获取用户列表失败')
    }
  } catch (e) {
    ElMessage.error('获取用户列表失败')
  } finally {
    userLoading.value = false
  }
}

/* 表格行选中（el-table current-change） */
function handleUserChange(row) {
  if (row) selectUser(row)
}

/* 选中用户 → 请求该用户已有权限并回填到树 */
async function selectUser(user) {
  if (currentUser.value?.id === user.id) return
  currentUser.value = user
  permLoading.value = true
  try {
    const res = await getUserPermission(user.id)
    if (res.data.code === 200) {
      const datas = res.data.datas || []
      // 数字数组 → 直接视为权限 id 回填；字符串数组 → 按编码匹配叶子节点
      const isIdList = datas.every(item => typeof item === 'number')
      if (isIdList) {
        treeRef.value?.setCheckedKeys(datas)
      } else {
        const leafIds = []
        const collectLeaves = (nodes) => {
          nodes.forEach(n => {
            if (n.children && n.children.length) {
              collectLeaves(n.children)
            } else if (datas.includes(n.code)) {
              leafIds.push(n.id)
            }
          })
        }
        collectLeaves(permissionTree.value)
        treeRef.value?.setCheckedKeys(leafIds)
      }
      syncPreview()
    } else {
      ElMessage.error(res.data.message || '获取用户权限失败')
      treeRef.value?.setCheckedKeys([])
      syncPreview()
    }
  } catch (e) {
    ElMessage.error('获取用户权限失败')
    treeRef.value?.setCheckedKeys([])
    syncPreview()
  } finally {
    permLoading.value = false
  }
}

/* ================= 树交互 ================= */
watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

function filterNode(value, data) {
  if (!value) return true
  return data.name.includes(value) || data.code.includes(value.toLowerCase())
}

function syncPreview() {
  const checked = treeRef.value?.getCheckedNodes() || []
  checkedPermissions.value = checked.filter(node => !node.children || node.children.length === 0)
}

function handleCheck() {
  syncPreview()
}

function toggleExpand(expand) {
  const nodes = treeRef.value?.store?.nodesMap || {}
  Object.values(nodes).forEach(node => { node.expanded = expand })
}

function handleReset() {
  treeRef.value?.setCheckedKeys([])
  syncPreview()
}

/* ================= 保存：全选节点 + 半选父级，权限ID全量提交 ================= */
async function handleSave() {
  if (!currentUser.value) return
  saving.value = true
  try {
    // 完全勾选的节点 key + 半选父级 key，合并去重（key 即权限 id）
    const checkedKeys = treeRef.value?.getCheckedKeys() || []
    const halfKeys = treeRef.value?.getHalfCheckedKeys() || []
    const permissionIds = [...new Set([...checkedKeys, ...halfKeys])]

    const res = await setUserPermission(currentUser.value.id, permissionIds)
    if (res.data.code === 200) {
      ElMessage.success('保存成功')
    } else {
      ElMessage.error(res.data.message || '保存失败')
    }
  } catch (e) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadPermissionTree()
  loadUsers()
})
</script>

<style scoped>
/* ========== 主题变量：与登录页 Login.vue 同一套色板 ==========
   深色 = Harbor 深蓝（默认），浅色 = 纯白底 + 蓝色点缀 */
.global-permission-settings {
  --page-bg: #0d1822;
  --panel-bg: #14222e;          /* 登录页 --panel-bg */
  --border: rgba(147, 167, 180, 0.22);
  --text: #e8eef2;              /* 登录页 --input-color */
  --muted: #93a7b4;             /* 登录页 --muted-color */
  --hover-bg: rgba(147, 167, 180, 0.12);
  --active-bg: rgba(64, 158, 255, 0.18);

  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: var(--page-bg);
  box-sizing: border-box;
  width: 100%;
  transition: background-color 0.3s;
}

.global-permission-settings.is-light {
  --page-bg: #f0f4f9;           /* 登录页 --visual-base */
  --panel-bg: #ffffff;
  --border: #dcdfe6;            /* 登录页 --line-color */
  --text: #303133;
  --muted: #909399;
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

/* ========== 主体内容：左表 + 右区（无空白） ========== */
.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  box-sizing: border-box;
}

/* ========== 面板通用 ========== */
.panel {
  display: flex;
  flex-direction: column;
  background-color: var(--panel-bg);
  border: 1px solid var(--border);
  overflow: hidden;
  transition: background-color 0.3s, border-color 0.3s;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  display: flex;
  align-items: center;
  gap: 8px;
}

.current-user-tag {
  font-size: 12px;
  font-weight: 400;
  color: var(--muted);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 1px 8px;
}

.panel-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-input {
  width: 180px;
}

/* ========== 左侧用户表格 ========== */
.user-panel {
  width: 340px;
  flex-shrink: 0;
}

.user-filter {
  padding: 10px 12px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.user-table-wrap {
  flex: 1;
  overflow: auto;
}

.cell-mono {
  font-family: Consolas, Monaco, monospace;
}

/* 表格主题适配 */
.user-table :deep(.el-table) {
  background-color: transparent;
}

.user-table :deep(.el-table tr) {
  background-color: transparent;
}

.user-table :deep(.el-table th.el-table__cell) {
  background-color: transparent;
  color: var(--muted);
  border-bottom-color: var(--border);
  font-weight: 600;
}

.user-table :deep(.el-table td.el-table__cell) {
  background-color: transparent;
  color: var(--text);
  border-bottom-color: var(--border);
}

.user-table :deep(.el-table__inner-wrapper::before) {
  background-color: var(--border);
}

.user-table :deep(.el-table__body tr:hover > td.el-table__cell) {
  background-color: var(--hover-bg) !important;
}

.user-table :deep(.el-table__body tr.current-row > td.el-table__cell) {
  background-color: var(--active-bg) !important;
}

/* ========== 右侧区域：上树 + 下预览（无间距） ========== */
.right-area {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

/* 权限树占满剩余高度 */
.tree-panel {
  flex: 1;
  min-height: 0;
}

.tree-body {
  flex: 1;
  overflow: auto;
  padding: 8px 16px 16px;
  position: relative;
}

.tree-placeholder {
  position: absolute;
  inset: 40px 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
  font-size: 13px;
  pointer-events: none;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
}

.node-name {
  color: var(--text);
  font-size: 14px;
}

.node-code {
  color: var(--muted);
  font-size: 12px;
  font-family: Consolas, Monaco, monospace;
}

/* 树组件主题适配 */
.tree-body :deep(.el-tree) {
  background-color: transparent;
}

.tree-body :deep(.el-tree-node__content:hover) {
  background-color: var(--hover-bg);
}

.tree-body :deep(.el-tree-node__content) {
  height: 32px;
  border-radius: 4px;
}

.tree-body :deep(.el-tree-node.is-current > .el-tree-node__content) {
  background-color: var(--active-bg);
}

.tree-body :deep(.el-tree-node__expand-icon) {
  color: var(--muted);
}

/* ========== 底部已选权限：横向标签流 ========== */
.preview-panel {
  flex-shrink: 0;
  height: 220px;
}

.preview-body {
  flex: 1;
  overflow: auto;
  padding: 12px 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-content: flex-start;
}

.permission-tag {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background-color: rgba(147, 167, 180, 0.08);
  flex-shrink: 0;
}

.tag-name {
  font-size: 13px;
  color: var(--text);
}

.tag-code {
  font-size: 12px;
  color: var(--muted);
  font-family: Consolas, Monaco, monospace;
}

.field-mono {
  font-family: Consolas, Monaco, monospace;
}
</style>