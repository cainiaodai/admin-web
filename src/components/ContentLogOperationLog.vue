<template>
  <!-- 全部操作记录 -->
  <div class="content-wrapper" :class="use_Theme.theme ? 'is-light' : 'is-dark'">
    <div v-loading="logLoading" class="content-card">
      <!-- 面包屑：仅展示当前路由路径，不可点击 -->
      <div class="breadcrumb-bar">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item v-for="(title, i) in breadcrumbs" :key="i">
            {{ title }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>

      <!-- 筛选栏：单行排列 -->
      <div class="filter-bar">
        <div class="filter-item">
          <label class="filter-label">操作人:</label>
          <el-input
            v-model="query.operator"
            placeholder="点击选择在线用户"
            clearable
            readonly
            class="filter-control operator-input"
            @click="handleOperatorInputClick"
            @clear="handleOperatorClear"
          >
            <template #suffix>
              <el-icon
                class="operator-search-icon"
                :class="{ 'is-loading': userSelectorLoading }"
              >
                <Loading v-if="userSelectorLoading" />
                <Search v-else />
              </el-icon>
            </template>
          </el-input>
        </div>

        <div class="filter-item">
          <label class="filter-label">资源类型:</label>
          <el-select
            v-model="query.category"
            placeholder="请选择资源类型"
            clearable
            :loading="typeOptionsLoading"
            class="filter-control"
          >
            <el-option
              v-for="item in CATEGORY_TYPES"
              :key="item.code"
              :label="item.name"
              :value="item.code"
            />
          </el-select>
        </div>

        <div class="filter-item">
          <label class="filter-label">操作类型:</label>
          <el-select
            v-model="query.resourceType"
            placeholder="请选择操作类型"
            clearable
            :loading="typeOptionsLoading"
            class="filter-control"
          >
            <el-option
              v-for="item in availableTypes"
              :key="item.code"
              :label="item.name"
              :value="item.code"
            />
          </el-select>
        </div>

        <div class="filter-item">
          <el-date-picker
            v-model="query.dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            class="date-picker"
          />
        </div>

        <div class="filter-item btn-group">
          <el-button type="primary" :loading="logLoading" @click="handleSearch">查询</el-button>
          <el-button :disabled="logLoading" @click="handleReset">重置</el-button>
          <el-button :disabled="filteredData.length === 0" @click="handleExport">导出CSV</el-button>
        </div>
      </div>

      <!-- 操作记录表格 -->
      <el-table
        v-if="pagedData.length > 0"
        :data="pagedData"
        stripe
        class="log-table"
      >
        <el-table-column
          v-for="col in columns"
          :key="col.prop"
          :prop="col.prop"
          :label="col.label"
          :width="col.width"
          :min-width="col.minWidth"
          :formatter="col.formatter"
          show-overflow-tooltip
        />
      </el-table>

      <!-- 空状态 -->
      <div v-else class="empty-box">
        <el-empty description="暂无操作记录" />
      </div>

      <!-- 分页 -->
      <div class="pagination-bar" v-if="filteredData.length > 0">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="filteredData.length"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
    <!-- 在线用户选择弹窗 -->
    <el-dialog
      v-model="userSelectorVisible"
      title="选择成员"
      width="780px"
      :close-on-click-modal="false"
      @closed="resetUserSelector"
    >
      <div class="user-selector-body">
        <!-- 左侧：部门 -->
        <div class="user-selector-left">
          <div class="user-selector-panel-title">部门</div>
          <div class="user-selector-tree-wrapper">
            <el-tree
              :data="departmentTreeData"
              :props="departmentTreeProps"
              node-key="id"
              default-expand-all
              highlight-current
              @node-click="handleDepartmentClick"
            />
          </div>
        </div>

        <!-- 右侧：在线用户 -->
        <div class="user-selector-right">
          <el-input
            v-model="userSearchKeyword"
            placeholder="通过用户名 / 姓名搜索"
            size="small"
            clearable
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>

          <el-table
            :data="filteredOnlineUsers"
            height="300"
            border
            stripe
            row-key="id"
            highlight-current-row
            empty-text="暂无成员"
            @row-click="handleUserSelect"
            @current-change="handleUserSelect"
            @row-dblclick="handleUserDblClick"
          >
            <el-table-column
              prop="username"
              label="用户名"
              min-width="120"
              show-overflow-tooltip
            />
            <el-table-column
              prop="realName"
              label="姓名"
              min-width="110"
              show-overflow-tooltip
            />
            <el-table-column
              prop="deptName"
              label="所属部门"
              min-width="110"
              show-overflow-tooltip
            />
          </el-table>

          <div class="user-selector-selected">
            <span class="user-selector-selected-label">已选择：</span>
            <span v-if="selectedUser" class="user-selector-selected-value">
              {{ selectedUser.username }}（{{ selectedUser.realName || '未填写姓名' }}）
            </span>
            <span v-else>暂无</span>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="userSelectorVisible = false">取消</el-button>
          <el-button
            type="primary"
            :disabled="!selectedUser"
            @click="confirmUserSelection"
          >
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>

</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Loading, Search } from '@element-plus/icons-vue'
import { useThemeStore } from '@/stores/themeStore'
import { getOrgTree } from '@/api/org'
import { getResourceTypeList, getOperationTypeList, getLogs, getBriefUserListAll } from '@/api/log'

const use_Theme = useThemeStore()
const route = useRoute()

// 面包屑：取路由 matched 链路上的 meta.title；无 meta 时用兜底值
const breadcrumbs = computed(() => {
  const list = route.matched
    .filter((r) => r.meta && r.meta.title)
    .map((r) => r.meta.title)
  return list.length > 0 ? list : ['日志管理', '全部日志']
})

// ===== 查询条件 =====
const query = ref({
  userId: null,
  operator: '',
  category: null,
  resourceType: null,
  dateRange: null
})

// ===== 资源类型与操作类型选项 =====
const CATEGORY_TYPES = ref([])
const OPERATION_TYPES = ref([])
const typeOptionsLoading = ref(false)

// 未选择资源类型时显示全部操作类型；选择后按 parentId 联动筛选
const availableTypes = computed(() => {
  if (query.value.category === null) {
    return OPERATION_TYPES.value
  }

  return OPERATION_TYPES.value.filter(
    (operation) => operation.parentId === query.value.category
  )
})

// 进入页面时获取资源类型和操作类型
const loadTypeOptions = async () => {
  if (typeOptionsLoading.value) return

  typeOptionsLoading.value = true

  try {
    const [resourceTypeResponse, operationTypeResponse] = await Promise.all([
      getResourceTypeList(),
      getOperationTypeList()
    ])

    if (resourceTypeResponse.data.code !== 200) {
      ElMessage.warning(
        resourceTypeResponse.data.message ||
        resourceTypeResponse.data.description ||
        '获取资源类型失败'
      )
      return
    }

    if (operationTypeResponse.data.code !== 200) {
      ElMessage.warning(
        operationTypeResponse.data.message ||
        operationTypeResponse.data.description ||
        '获取操作类型失败'
      )
      return
    }

    const categoryList = Array.isArray(resourceTypeResponse.data.datas)
      ? resourceTypeResponse.data.datas
      : []

    const operationList = Array.isArray(operationTypeResponse.data.datas)
      ? operationTypeResponse.data.datas
      : []

    CATEGORY_TYPES.value = categoryList.map((item) => ({
      code: item.code,
      name: item.name
    }))

    OPERATION_TYPES.value = operationList.map((item) => ({
      code: item.code,
      parentId: item.parentId,
      name: item.name
    }))
  } catch (error) {
    if (error.code === 401) {
      ElMessage.error('登录状态无效或已过期')
    } else {
      ElMessage.error(
        error.response?.data?.message ||
        error.response?.data?.description ||
        '获取类型选项失败，请稍后再试'
      )
    }
  } finally {
    typeOptionsLoading.value = false
  }
}

onMounted(loadTypeOptions)

// 资源类型变化后，需要重新选择与其匹配的操作类型
watch(() => query.value.category, () => {
  query.value.resourceType = null
})

// ===== 在线用户选择 =====
const userSelectorVisible = ref(false)
const userSelectorLoading = ref(false)
const onlineUsers = ref([])
const selectedUser = ref(null)

// 部门树使用 getOrgTree() 返回的数据
const departmentTreeData = ref([])

// 当前选中部门及其所有下级部门的 ID；为空时表示不过滤部门
const selectedDepartmentId = ref(null)
const selectedDepartmentIds = ref([])
const userSearchKeyword = ref('')

const departmentTreeProps = {
  label: 'name',
  children: 'children'
}

// 递归收集当前部门及所有下级部门 ID
const collectDepartmentIds = (node) => {
  return [
    node.id,
    ...(node.children ?? []).flatMap(collectDepartmentIds)
  ]
}

const filteredOnlineUsers = computed(() => {
  const keyword = userSearchKeyword.value.trim().toLowerCase()

  return onlineUsers.value.filter((user) => {
    const matchesDepartment =
      selectedDepartmentIds.value.length === 0 ||
      selectedDepartmentIds.value.includes(user.deptId)

    const matchesKeyword =
      !keyword ||
      user.username.toLowerCase().includes(keyword) ||
      user.realName.toLowerCase().includes(keyword)

    return matchesDepartment && matchesKeyword
  })
})

const handleOperatorClear = () => {
  query.value.userId = null
}

// 点击清空按钮时只清空条件，不继续弹出用户选择界面
const handleOperatorInputClick = (event) => {
  if (event.target.closest('.el-input__clear')) return
  openUserSelector()
}

// 同时请求成员列表和部门树，两个请求都成功后再打开选择界面
const openUserSelector = async () => {
  if (userSelectorLoading.value) return

  userSelectorLoading.value = true

  try {
    const [userResponse, orgResponse] = await Promise.all([
      getBriefUserListAll(),
      getOrgTree()
    ])

    if (userResponse.data.code !== 200) {
      ElMessage.warning(
        userResponse.data.message ||
        userResponse.data.description ||
        '获取成员列表失败'
      )
      return
    }

    if (orgResponse.data.code !== 200) {
      ElMessage.warning(
        orgResponse.data.message ||
        orgResponse.data.description ||
        '获取部门信息失败'
      )
      return
    }

    const list = Array.isArray(userResponse.data.datas)
      ? userResponse.data.datas
      : []

    onlineUsers.value = list.map((user) => ({
      id: user.id,
      username: user.username ?? '',
      realName: user.realName ?? '',
      deptId: user.deptId ?? null,
      deptName: user.deptName || '未分配部门'
    }))

    // 直接展示接口返回的部门树，不再添加“全部部门”节点
    departmentTreeData.value = Array.isArray(orgResponse.data.datas)
      ? orgResponse.data.datas
      : []

    selectedDepartmentId.value = null
    selectedDepartmentIds.value = []
    userSearchKeyword.value = ''

    selectedUser.value =
      onlineUsers.value.find(
        (user) => user.username === query.value.operator
      ) ?? null

    userSelectorVisible.value = true
  } catch (error) {
    if (error.code === 401) {
      ElMessage.error('登录状态无效或已过期')
    } else {
      ElMessage.error(
        error.response?.data?.message ||
        error.response?.data?.description ||
        '获取成员选择数据失败，请稍后再试'
      )
    }
  } finally {
    userSelectorLoading.value = false
  }
}

const handleDepartmentClick = (data) => {
  selectedDepartmentId.value = data.id
  selectedDepartmentIds.value = collectDepartmentIds(data)
}

const handleUserSelect = (row) => {
  if (row) {
    selectedUser.value = row
  }
}

const handleUserDblClick = (row) => {
  selectedUser.value = row
  confirmUserSelection()
}

const confirmUserSelection = () => {
  if (!selectedUser.value) {
    ElMessage.warning('请选择在线用户')
    return
  }

  query.value.userId = selectedUser.value.id
  query.value.operator = selectedUser.value.username
  currentPage.value = 1
  userSelectorVisible.value = false
}

const resetUserSelector = () => {
  selectedUser.value = null
  selectedDepartmentId.value = null
  selectedDepartmentIds.value = []
  userSearchKeyword.value = ''
}

// ===== 表格列配置（固定列宽，不可拖拽） =====
const columns = ref([
  { prop: 'operator', label: '操作人', width: 110 },
  { prop: 'realName', label: '姓名', width: 110 },
  { prop: 'module', label: '功能模块', width: 185 },
  { prop: 'operationTypeName', label: '资源类型', width: 135 },
  { prop: 'resourceTypeName', label: '操作类型', width: 135 },
  { prop: 'detail', label: '操作内容', minWidth: 280 },
  {
    prop: 'result',
    label: '操作结果',
    width: 135,
    formatter: (row) => formatOperationResult(row.result)
  },
  {
    prop: 'errorMessage',
    label: '错误信息',
    width: 185,
    formatter: (row) => row.errorMessage ?? ''
  },
  { prop: 'operationTimeText', label: '操作时间', width: 200 }
])


const currentPage = ref(1)
const pageSize = ref(10)

// 兼容后端返回的中文结果和英文枚举
function formatOperationResult(result) {
  if (result === '成功' || result === 'SUCCESS') return '成功'
  if (result === '失败' || result === 'FAILURE' || result === 'FAILED') return '失败'
  return result ?? 'null'
}

// 将后端返回的 [年, 月, 日, 时, 分] 数组转换为表格显示文本
function formatTime(value) {
  if (!Array.isArray(value) || value.length < 3) return 'null'

  const [year, month, day, hour = 0, minute = 0] = value
  return `${year}年${month}月${day}日 ${hour}时${minute}分`
}

// ===== 日志数据与前端分页 =====
const tableData = ref([])
const logLoading = ref(false)

// 将接口字段转换为现有表格和 CSV 导出使用的字段
const mapLogItem = (item) => {
  const category = CATEGORY_TYPES.value.find(
    (type) => type.code === item.resourceTypeCode
  )
  const operation = OPERATION_TYPES.value.find(
    (type) => type.code === item.operationTypeCode
  )

  return {
    id: item.id,
    operator: item.username ?? '',
    realName: item.realName ?? 'null',
    module: item.functionModuleCode ?? '',
    operationTypeName: category?.name ?? item.resourceTypeCode ?? '',
    resourceTypeName: operation?.name ?? item.operationTypeCode ?? '',
    detail: item.operationDetail ?? '',
    result: item.operationResult ?? '',
    errorMessage: item.errorMessage,
    operationTime: item.operationTime,
    operationTimeText: formatTime(item.operationTime)
  }
}

// 查询条件全部由服务端处理，当前结果只做前端分页，不再重复本地筛选
const filteredData = computed(() => tableData.value)

const pagedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredData.value.slice(start, start + pageSize.value)
})

// 导出当前筛选结果到 CSV（Excel 可直接打开，\uFEFF 防中文乱码）
function handleExport() {
  const header = ['操作人', '姓名', '功能模块', '资源类型', '操作类型', '操作内容', '操作结果', '错误信息', '操作时间']
  const rows = filteredData.value.map((item) => [
    item.operator,
    item.realName ?? 'null',
    item.module,
    item.operationTypeName,
    item.resourceTypeName,
    item.detail,
    formatOperationResult(item.result),
    item.errorMessage ?? '',
    item.operationTimeText
  ])

  // 含逗号/引号/换行的字段加引号包裹，引号转义为两个
  const escape = (v) => {
    const s = String(v ?? '')
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }

  const csv = '\uFEFF' + [header, ...rows].map((r) => r.map(escape).join(',')).join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `操作日志_${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

async function handleSearch() {
  if (logLoading.value) return

  logLoading.value = true
  currentPage.value = 1

  try {
    const [startTime = null, endTime = null] = query.value.dateRange ?? []

    // 仅提交非 null 的查询条件，为 null 的字段不会出现在请求体中
    const requestData = Object.fromEntries(
      Object.entries({
        userId: query.value.userId,
        resourceTypeCode: query.value.category,
        operationTypeCode: query.value.resourceType,
        startTime,
        endTime
      }).filter(([, value]) => value !== null)
    )

    const response = await getLogs(requestData)

    if (response.data.code !== 200) {
      ElMessage.warning(
        response.data.message ||
        response.data.description ||
        '查询操作日志失败'
      )
      return
    }

    const list = Array.isArray(response.data.datas)
      ? response.data.datas
      : []

    tableData.value = list.map(mapLogItem)
  } catch (error) {
    if (error.code === 401) {
      ElMessage.error('登录状态无效或已过期')
    } else {
      ElMessage.error(
        error.response?.data?.message ||
        error.response?.data?.description ||
        '查询操作日志失败，请稍后再试'
      )
    }
  } finally {
    logLoading.value = false
  }
}

function handleReset() {
  query.value.userId = null
  query.value.operator = ''
  query.value.category = null
  query.value.resourceType = null
  query.value.dateRange = null
  currentPage.value = 1
  handleSearch()
}

function handleSizeChange(size) {
  pageSize.value = size
  currentPage.value = 1
}

function handleCurrentChange(page) {
  currentPage.value = page
}
</script>

<style scoped>
.content-wrapper {
  /* 深色主题（默认）：对齐登录页 --panel-bg */
  --card-bg: #14222e;
  --border: rgba(147, 167, 180, 0.22);
  --text: #e8eef2;
  --text-muted: rgba(232, 238, 242, 0.45);
  --header-bg: #1b2e3c;
  --table-hover: rgba(147, 167, 180, 0.08);
  --table-stripe: rgba(147, 167, 180, 0.05);
  --table-border: rgba(147, 167, 180, 0.15);

  /* Element Plus 表格变量注入 */
  --el-table-bg-color: var(--card-bg);
  --el-table-tr-bg-color: transparent;
  --el-table-header-bg-color: var(--header-bg);
  --el-table-border-color: var(--table-border);
  --el-table-text-color: var(--text);
  --el-table-header-text-color: var(--text);
  --el-table-row-hover-bg-color: var(--table-hover);
  --el-fill-color-lighter: var(--table-stripe);
  --el-fill-color-blank: var(--card-bg);

  flex: 1;
  overflow-y: auto;
  box-sizing: border-box;
  transition: background-color 0.3s;
}

.content-wrapper.is-light {
  --card-bg: #ffffff;
  --border: #dcdfe6;            /* 登录页 --line-color */
  --text: #303133;
  --text-muted: #909399;
  --header-bg: #f5f7fa;
  --table-hover: #f5f7fa;
  --table-stripe: #fafafa;
  --table-border: #ebeef5;
}

.content-card {
  height: 100%;
  background-color: var(--card-bg);
  border-radius: 0px;
  border: 1px solid var(--border);
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
  padding: 20px 24px;
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s, box-shadow 0.3s ease;
}

.content-card:hover {
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.05);
}

/* ===== 面包屑 ===== */
.breadcrumb-bar {
  padding-bottom: 14px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--table-border);
}

.breadcrumb-bar :deep(.el-breadcrumb__inner) {
  color: var(--text);
  font-size: 13px;
  font-weight: 400;
  cursor: default;
}

.breadcrumb-bar :deep(.el-breadcrumb__separator) {
  color: var(--text-muted);
}

/* ===== 筛选栏：单行排列 ===== */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-label {
  color: var(--text);
  font-size: 14px;
  white-space: nowrap;
}

.filter-control {
  width: 200px;
  flex: none;
}

.date-picker {
  width: 360px;
}

.filter-item.btn-group {
  gap: 4px;
}

/* ===== 表格 ===== */
.log-table {
  flex: 1;
  background-color: transparent;
}

/* 列之间虚线分隔 */
.log-table :deep(th.el-table__cell),
.log-table :deep(td.el-table__cell) {
  border-right: 1px dashed var(--table-border);
}

.log-table :deep(th.el-table__cell:last-child),
.log-table :deep(td.el-table__cell:last-child) {
  border-right: none;
}

.log-table :deep(.el-table__header-wrapper th.el-table__cell) {
  background-color: var(--header-bg);
  color: var(--text);
  border-bottom-color: var(--table-border);
}

.log-table :deep(.el-table__row td.el-table__cell) {
  background-color: transparent;
  color: var(--text);
  border-bottom-color: var(--table-border);
}

.log-table :deep(.el-table__empty-block) {
  background-color: var(--card-bg);
}

/* ===== 分页 ===== */
.pagination-bar {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
}
/* ===== 操作人查询入口 ===== */
.operator-input :deep(.el-input__inner) {
  cursor: pointer;
}

.operator-search-icon {
  cursor: pointer;
  color: var(--text-muted);
}

/* ===== 在线用户选择弹窗 ===== */
.user-selector-body {
  display: flex;
  gap: 12px;
  height: 380px;
}

.user-selector-left {
  width: 220px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--el-border-color);
  background-color: var(--el-bg-color);
}

.user-selector-panel-title {
  flex-shrink: 0;
  padding: 10px 12px;
  border-bottom: 1px solid var(--el-border-color);
  background-color: var(--el-fill-color-light);
  color: var(--el-text-color-primary);
  font-size: 13px;
  font-weight: 600;
}

.user-selector-tree-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 6px;
}

.user-selector-tree-wrapper :deep(.el-tree) {
  background-color: transparent;
}

.user-selector-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-selector-selected {
  flex-shrink: 0;
  padding: 8px 10px;
  border: 1px dashed var(--el-border-color);
  border-radius: 4px;
  color: var(--el-text-color-secondary);
  font-size: 13px;
}

.user-selector-selected-value {
  color: var(--el-color-primary);
  font-weight: 500;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

</style>