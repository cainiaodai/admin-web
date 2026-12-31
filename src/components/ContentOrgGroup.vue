<template>
  <el-config-provider :locale="elementLocale">
  <div class="user-group-management" :class="use_Theme.theme ? 'is-light' : 'is-dark'">
    <!-- 面包屑导航 -->
    <div class="breadcrumb-bar">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>{{ t('organizationStructure') }}</el-breadcrumb-item>
        <el-breadcrumb-item>{{ t('userGroupManagement') }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 主体内容 -->
    <div class="main-content">
      <!-- 左侧：用户组列表 -->
      <div class="left-panel">
        <div class="panel-header">
          <span class="panel-title">{{ t('userGroupManagement') }}</span>
          <div class="panel-actions">
            <el-button type="primary" :icon="Plus" size="small" @click="handleCreate">{{ t('create') }}</el-button>
            <el-button type="primary" :icon="Edit" size="small" @click="handleEdit">{{ t('modify') }}</el-button>
            <el-button type="primary" :icon="Delete" size="small" @click="handleDelete">{{ t('delete') }}</el-button>
            <el-button type="primary" :icon="Download" size="small" @click="handleExport">{{ t('export') }}</el-button>
          </div>
        </div>
        <div class="tree-wrapper">
          <el-tree
            ref="groupTreeRef"
            :data="groupTreeData"
            :props="defaultProps"
            default-expand-all
            highlight-current
            node-key="groupId"
            class="group-tree"
            @node-click="handleGroupClick"
          >
            <template #default="{ data }">
              <el-tooltip
                :content="data.description || t('noDescription')"
                placement="right"
                :show-after="300"
              >
                <span class="tree-node-label tree-node-row-fill">{{ data.label }}</span>
              </el-tooltip>
            </template>
          </el-tree>
        </div>
      </div>

      <!-- 右侧：成员列表 -->
      <div class="right-panel">
        <!-- 组成员标题栏 -->
        <div class="right-panel-header">
          <span class="right-panel-title">{{ t('groupMembers') }}</span>
          <span v-if="currentGroup" class="right-panel-subtitle">
            — {{ currentGroup.label }}
          </span>
        </div>
        <div class="toolbar">
          <el-button type="primary" :icon="Search" size="small" @click="handleSearch">{{ t('search') }}</el-button>
          <el-button type="primary" :icon="Plus" size="small" @click="handleAddMember">{{ t('add') }}</el-button>
          <el-button type="primary" :icon="Delete" size="small" @click="handleRemoveMember">{{ t('remove') }}</el-button>
        </div>
        <div class="table-wrapper">
          <el-table
            v-loading="memberTableLoading"
            :element-loading-text="t('loadingMembers')"
            :data="memberTableData"
            style="width: 100%"
            height="100%"
            border
            stripe
            highlight-current-row
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="selection" width="45" align="center" />
            <el-table-column prop="account" :label="t('account')" min-width="120" />
            <el-table-column prop="name" :label="t('name')" min-width="120" />
          </el-table>
        </div>
      </div>
    </div>

    <!-- 创建用户组弹窗 -->
    <el-dialog
      v-model="createDialogVisible"
      :title="t('createUserGroup')"
      width="400px"
      :close-on-click-modal="false"
      :class="['group-dialog', use_Theme.theme ? 'is-light' : 'is-dark']"
      @closed="resetCreateForm"
    >
      <el-form
        ref="createFormRef"
        :model="createForm"
        :rules="createRules"
        label-width="80px"
      >
        <el-form-item :label="t('groupName')" prop="label">
          <el-input
            v-model="createForm.label"
            :placeholder="t('groupNamePlaceholder')"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>
        <el-form-item :label="t('description')" prop="description">
          <el-input
            v-model="createForm.description"
            type="textarea"
            :rows="3"
            :placeholder="t('groupDescriptionPlaceholder')"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="createDialogVisible = false">{{ t('cancel') }}</el-button>
          <el-button type="primary" :loading="createSubmitting" @click="submitCreate">{{ t('confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 修改用户组弹窗 -->
    <el-dialog
      v-model="editDialogVisible"
      :title="t('modifyUserGroup')"
      width="480px"
      :close-on-click-modal="false"
      :class="['group-dialog', use_Theme.theme ? 'is-light' : 'is-dark']"
      @closed="resetEditForm"
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="110px"
      >
        <el-form-item :label="t('userGroup')" prop="oldLabel">
          <el-input v-model="editForm.oldLabel" disabled />
        </el-form-item>
        <el-form-item :label="t('newGroupName')" prop="label">
          <el-input
            v-model="editForm.label"
            :placeholder="t('newGroupNamePlaceholder')"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>
        <el-form-item :label="t('description')" prop="description">
          <el-input
            v-model="editForm.description"
            type="textarea"
            :rows="3"
            :placeholder="t('groupDescriptionPlaceholder')"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="editDialogVisible = false">{{ t('cancel') }}</el-button>
          <el-button type="primary" :loading="editSubmitting" @click="submitEdit">{{ t('confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 添加成员弹窗：左侧组织结构树 + 右侧用户信息 -->
    <el-dialog
      v-model="addMemberDialogVisible"
      :title="t('addMember')"
      width="780px"
      :close-on-click-modal="false"
      :class="['group-dialog', use_Theme.theme ? 'is-light' : 'is-dark']"
      @closed="resetAddMemberForm"
    >
      <div class="add-member-body" v-loading="addMemberLoading" :element-loading-text="t('loadingData')">
        <!-- 左侧：组织结构树 -->
        <div class="add-member-left">
          <div class="add-member-panel-title">{{ t('organizationStructure') }}</div>
          <div class="add-member-tree-wrapper">
            <el-tree
              :data="addOrgTreeData"
              :props="addOrgTreeProps"
              node-key="id"
              default-expand-all
              highlight-current
              @node-click="handleAddOrgNodeClick"
            >
              <template #default="{ data }">
                <span>{{ data.name }}</span>
              </template>
            </el-tree>
          </div>
        </div>

        <!-- 右侧：用户信息 -->
        <div class="add-member-right">
          <el-input
            v-model="memberSearchKeyword"
            :placeholder="t('searchByName')"
            size="small"
            clearable
            class="add-member-search"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-table
            :data="filteredAddUsers"
            height="300"
            border
            stripe
            ref="addMemberTableRef"
            row-key="account"
            class="add-member-table"
            @selection-change="handlePendingUsersChange"
          >
            <el-table-column type="selection" width="45" align="center" reserve-selection />
            <el-table-column prop="account" :label="t('username')" min-width="110" show-overflow-tooltip />
            <el-table-column prop="name" :label="t('name')" min-width="100" show-overflow-tooltip />
            <el-table-column prop="deptName" :label="t('deptName')" min-width="110" show-overflow-tooltip />
          </el-table>
          <!-- 底部：已选中用户 -->
          <div class="add-member-selected">
            <span class="add-member-selected-label">{{ t('selectedUsers', { count: pendingSelectedUsers.length }) }}</span>
            <span v-if="pendingSelectedUsers.length" class="add-member-selected-value">
              {{ pendingSelectedUsers.map(u => u.account).join('\u3001') }}
            </span>
            <span v-else class="add-member-selected-empty">{{ t('none') }}</span>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="addMemberDialogVisible = false">{{ t('cancel') }}</el-button>
          <el-button type="primary" :loading="addMemberSubmitting" @click="submitAddMember">{{ t('confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
  </el-config-provider>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import {
  Plus,
  Edit,
  Delete,
  Download,
  Search
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { createGroup, updateGroup, deleteGroup, getGroupList, addGroupMembers, getGroupMembers, getOutsideGroupMembers, removeGroupMembers } from '@/api/group'
import { getOrgTree } from '@/api/org'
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
    userGroupManagement: ["用户组管理", "User Groups"],
    create: ["创建", "Create"],
    modify: ["修改", "Edit"],
    delete: ["删除", "Delete"],
    export: ["导出", "Export"],
    search: ["查询", "Search"],
    add: ["添加", "Add"],
    remove: ["移除", "Remove"],
    cancel: ["取消", "Cancel"],
    confirm: ["确定", "Confirm"],
    yes: ["是", "Yes"],
    no: ["否", "No"],
    operationSuccess: ["操作成功", "Operation completed successfully."],
    networkError: ["网络错误，请检查网络连接", "Network error. Check your connection."],
    sessionExpired: ["登录状态无效或已过期", "Your session is invalid or has expired."],
    noDescription: ["暂无描述", "No description"],
    groupMembers: ["组成员", "Group Members"],
    account: ["账户", "Account"],
    name: ["姓名", "Name"],
    username: ["用户名", "Username"],
    deptName: ["所属部门", "Department"],
    description: ["描述", "Description"],
    none: ["暂无", "None"],
    loadingMembers: ["正在加载成员...", "Loading members..."],
    loadingData: ["正在加载数据...", "Loading data..."],
    searchByName: ["通过用户名 / 姓名搜索", "Search by username / name"],
    selectedUsers: ["已选中用户（{count}）：", "Selected users ({count}):"],
    createUserGroup: ["创建用户组", "Create User Group"],
    groupName: ["组名称", "Group Name"],
    groupNamePlaceholder: ["请输入用户组名称", "Enter a group name"],
    groupDescriptionPlaceholder: ["请输入用户组描述（可选）", "Enter a group description (optional)"],
    modifyUserGroup: ["修改用户组", "Edit User Group"],
    userGroup: ["用户组", "User Group"],
    newGroupName: ["新用户组名称", "New Group Name"],
    newGroupNamePlaceholder: ["请输入新的用户组名称", "Enter a new group name"],
    addMember: ["添加成员", "Add Members"],
    selectGroupFirst: ["请先选择一个用户组", "Select a user group first."],
    selectMembersFirst: ["请先选择要移除的成员", "Select members to remove first."],
    networkErrorRetry: ["{action}失败，请稍后再试", "{action} failed. Please try again later."],
    actionInitGroupData: ["初始化用户组数据", "Initialize user group data"],
    actionCreateGroup: ["创建用户组", "Create user group"],
    actionModifyGroup: ["修改用户组", "Edit user group"],
    actionDeleteGroup: ["删除用户组", "Delete user group"],
    actionLoadAddMemberData: ["加载添加成员数据", "Load add-member data"],
    actionAddMember: ["添加成员", "Add members"],
    fetchGroupListFailed: ["获取用户组列表失败", "Failed to load the user group list."],
    fetchGroupMembersFailed: ["获取组成员失败", "Failed to load group members."],
    groupNameRequired: ["请输入用户组名称", "Enter a group name."],
    length1to50: ["长度在 1 到 50 个字符", "Must be 1 to 50 characters long."],
    createFailed: ["创建失败", "Creation failed."],
    newGroupNameRequired: ["请输入新的用户组名称", "Enter a new group name."],
    sameGroupName: ["新用户组名称不能与原名称相同", "The new name must be different from the current name."],
    duplicateGroupName: ["已存在同名的用户组，请重新输入", "A user group with the same name already exists. Enter a different name."],
    modifyFailed: ["修改失败", "Update failed."],
    confirmDeleteGroup: ["是否删除\u201c{name}\u201d组？", "Delete the group \"{name}\"?"],
    confirmDelete: ["删除确认", "Confirm Deletion"],
    confirmRemove: ["移除确认", "Confirm Removal"],
    confirmRemoveMembers: ["是否将 {names} 移出当前组？", "Remove {names} from the current group?"],
    removeCancelled: ["已取消移除", "Removal cancelled."],
    deleteFailed: ["删除失败", "Deletion failed."],
    deleteCancelled: ["已取消删除", "Deletion cancelled."],
    selectAtLeastOneUser: ["请至少选择一个用户", "Select at least one user."],
    allUsersAlreadyInGroup: ["所选用户均已在当前组中", "All selected users are already in this group."],
    membersAdded: ["已添加 {count} 名成员：{accounts}", "Added {count} member(s): {accounts}"],
    addFailed: ["添加失败", "Failed to add members."],
    fetchOrgTreeFailed: ["获取组织结构失败", "Failed to load the organization tree."],
    fetchCandidateUsersFailed: ["获取候选用户失败", "Failed to load candidate users."],
    removeFailed: ["移除失败", "Failed to remove members."],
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

// 树组件引用
const groupTreeRef = ref(null)

// 当前选中的用户组
const currentGroup = ref(null)

// 左侧用户组树数据（含成员信息）
const groupTreeData = ref([])

const defaultProps = {
  children: 'children',
  label: 'label'
}

// 右侧成员表格数据（根据选中用户组动态显示）
const memberTableData = ref([])

// 当前选中的表格行
const selectedMembers = ref([])

/**
 * 统一处理用户组请求异常
 * 401 的清理状态 + 跳转登录页由 api/http.js 统一处理，
 * 这里只根据它打的 code === 401 标记弹提示，不再自行判断 error.response.status
 * @param {Error} error - 请求异常对象
 * @param {string} actionKey - 操作名称的文案 key（networkErrorRetry 用）
 */
const handleGroupError = (error, actionKey) => {
  if (error.code === 401) {
    ElMessage.error(t('sessionExpired'))
  } else if (!error.response) {
    ElMessage.error(t('networkError'))
  } else {
    ElMessage.error(
      error.response.data?.description ||
      error.response.data?.message ||
      t('networkErrorRetry', { action: t(actionKey) })
    )
  }
}

/**
 * 从服务端拉取用户组列表
 * 响应格式：{ code, description, datas: [{ id, name, code, description, created_at, updated_at }] }
 * 注意：组列表接口不返回成员信息，members 暂为空数组
 *
 * @param {Object} options
 * @param {boolean} options.keepSelection 是否保持当前选中组（修改组名后按 id 重新匹配）
 */
const refreshGroupList = async ({ keepSelection = false } = {}) => {
  const response = await getGroupList()

  if (response.data.code !== 200) {
    ElMessage.warning(response.data.description || t('fetchGroupListFailed'))
    return
  }

  const list = Array.isArray(response.data.datas) ? response.data.datas : []
  groupTreeData.value = list.map(g => ({
    groupId: g.id,
    label: g.name,
    description: g.description || '',
    members: []
  }))

  if (keepSelection && currentGroup.value) {
    const found = groupTreeData.value.find(
      g => g.groupId === currentGroup.value.groupId
    )
    if (found) {
      const members = getMembersByGroupId(found.groupId)
      found.members = members
      currentGroup.value = found
      memberTableData.value = members
    } else {
      currentGroup.value = null
      memberTableData.value = []
    }
  }
}

/**
 * 全部组成员缓存（进入页面时一次性从服务端加载）
 * 格式：[{ userId, account, name, groupId }]
 */
const allGroupMembers = ref([])

/**
 * 全部成员（进页面时右侧表格默认展示）
 */
const getAllMembers = () => {
  return allGroupMembers.value.map(m => ({ account: m.account, name: m.name }))
}

/**
 * 按 groupId 过滤成员（成员表格展示格式：[{ account, name }]）
 */
const getMembersByGroupId = (groupId) => {
  return allGroupMembers.value
    .filter(m => m.groupId === groupId)
    .map(m => ({ account: m.account, name: m.name }))
}

/**
 * 加载全部组成员
 * 服务端响应：{ code, description, datas: [{ userId, groupId, username, realName }] }
 */
const loadAllGroupMembers = async () => {
  const response = await getGroupMembers()

  if (response.data.code !== 200) {
    allGroupMembers.value = []
    ElMessage.warning(response.data.description || t('fetchGroupMembersFailed'))
    return
  }

  const list = Array.isArray(response.data.datas) ? response.data.datas : []
  allGroupMembers.value = list.map(m => ({
    userId: m.id ?? null,
    account: m.username ?? '',
    name: m.realName ?? '',
    groupId: m.groupId ?? null
  }))
}

// 进入页面时加载用户组列表和全部组成员，默认展示所有成员
onMounted(async () => {
  memberTableLoading.value = true
  try {
    await refreshGroupList()
    await loadAllGroupMembers()
    // 未选中任何组时，右侧表格显示全部组成员
    memberTableData.value = getAllMembers()
  } catch (error) {
    handleGroupError(error, 'actionInitGroupData')
  } finally {
    memberTableLoading.value = false
  }
})

// ========== 创建用户组弹窗相关 ==========
const createDialogVisible = ref(false)
const createFormRef = ref(null)

const createForm = reactive({
  label: '',
  description: ''
})

const createRules = computed(() => ({
  label: [
    { required: true, message: t('groupNameRequired'), trigger: 'blur' },
    { min: 1, max: 50, message: t('length1to50'), trigger: 'blur' }
  ]
}))

/**
 * 打开创建用户组弹窗
 */
const handleCreate = () => {
  createDialogVisible.value = true
}

/**
 * 提交创建用户组
 * 调用 /api/v1/group/create
 */
const createSubmitting = ref(false)

const submitCreate = async () => {
  if (!createFormRef.value || createSubmitting.value) return

  await createFormRef.value.validate(async (valid) => {
    if (!valid) return

    const name = createForm.label.trim()
    const description = createForm.description.trim()

    createSubmitting.value = true
    try {
      const response = await createGroup(name, description)

      if (response.data.code !== 200) {
        ElMessage.error(response.data.description || t('createFailed'))
        return
      }

      // 提示语直接取服务端的 description（"操作成功"）
      ElMessage.success(response.data.description || t('operationSuccess'))
      createDialogVisible.value = false

      // 重新拉取用户组列表，保持与服务端一致
      await refreshGroupList()
    } catch (error) {
      handleGroupError(error, 'actionCreateGroup')
    } finally {
      createSubmitting.value = false
    }
  })
}

/**
 * 重置创建表单
 */
const resetCreateForm = () => {
  createForm.label = ''
  createForm.description = ''
  if (createFormRef.value) {
    createFormRef.value.resetFields()
  }
}

// ========== 修改用户组弹窗相关 ==========
const editDialogVisible = ref(false)
const editFormRef = ref(null)

const editForm = reactive({
  oldLabel: '',      // 当前用户组名称（仅显示，不可修改）
  label: '',         // 新的用户组名称
  description: ''    // 用户组描述
})

const editRules = computed(() => ({
  label: [
    { required: true, message: t('newGroupNameRequired'), trigger: 'blur' },
    { min: 1, max: 50, message: t('length1to50'), trigger: 'blur' }
  ]
}))

// ========== 用户组操作 ==========

/**
 * 成员表格加载状态
 */
const memberTableLoading = ref(false)

/**
 * 点击用户组节点：从已加载的全部成员中按 groupId 过滤显示
 * （成员数据在进入页面时已通过 getGroupMembers() 一次性加载）
 */
const handleGroupClick = (data) => {
  currentGroup.value = data

  const members = getMembersByGroupId(data.groupId)

  // 同步到树节点数据，供添加成员弹窗排除已在组中的用户
  data.members = members
  memberTableData.value = members
}

/**
 * 获取当前选中用户组的成员名称列表
 */
const getCurrentGroupMemberNames = () => {
  if (!currentGroup.value) {
    return []
  }
  const members = currentGroup.value.members || []
  return members.map(m => m.name)
}

/**
 * 打开修改用户组弹窗
 * 用户组输入框显示当前组名（不可修改），新名称和描述可编辑
 */
const handleEdit = () => {
  if (!currentGroup.value) {
    ElMessage.warning(t('selectGroupFirst'))
    return
  }

  const memberNames = getCurrentGroupMemberNames()
  console.log('当前选中的用户组：', currentGroup.value.label)
  console.log('该组成员名称：', memberNames)

  editForm.oldLabel = currentGroup.value.label
  editForm.label = ''
  editForm.description = currentGroup.value.description || ''

  if (editFormRef.value) {
    editFormRef.value.clearValidate()
  }

  editDialogVisible.value = true
}

/**
 * 提交修改用户组
 * 调用 /api/v1/group/update
 */
const editSubmitting = ref(false)

const submitEdit = async () => {
  if (!editFormRef.value || editSubmitting.value) return

  await editFormRef.value.validate(async (valid) => {
    if (!valid) return

    const newLabel = editForm.label.trim()

    if (newLabel === editForm.oldLabel) {
      ElMessage.warning(t('sameGroupName'))
      return
    }

    // 不允许与其他用户组重名
    const duplicated = groupTreeData.value.some(
      g => g.groupId !== currentGroup.value.groupId && g.label === newLabel
    )
    if (duplicated) {
      ElMessage.warning(t('duplicateGroupName'))
      return
    }

    editSubmitting.value = true
    try {
      const response = await updateGroup(
        currentGroup.value.groupId,
        newLabel,
        editForm.description.trim()
      )

      if (response.data.code !== 200) {
        ElMessage.error(response.data.description || t('modifyFailed'))
        return
      }

      ElMessage.success(response.data.description || t('operationSuccess'))
      editDialogVisible.value = false

      // 重新拉取列表，并按 id 恢复选中（组名可能已修改）
      await refreshGroupList({ keepSelection: true })
    } catch (error) {
      handleGroupError(error, 'actionModifyGroup')
    } finally {
      editSubmitting.value = false
    }
  })
}

/**
 * 重置修改表单
 */
const resetEditForm = () => {
  editForm.oldLabel = ''
  editForm.label = ''
  editForm.description = ''
  if (editFormRef.value) {
    editFormRef.value.resetFields()
  }
}

/**
 * 删除用户组
 * 点击"是"后调用 /api/v1/group/delete
 */
const deleteSubmitting = ref(false)

/**
 * 移除成员提交状态
 */
const removeMemberSubmitting = ref(false)

const handleDelete = () => {
  if (!currentGroup.value) {
    ElMessage.warning(t('selectGroupFirst'))
    return
  }

  // 先保存要删除的组，避免等待确认期间当前选中节点发生变化
  const targetGroup = currentGroup.value
  const memberNames = getCurrentGroupMemberNames()
  console.log('即将删除的用户组：', targetGroup.label)
  console.log('该组成员名称：', memberNames)

  ElMessageBox.confirm(
    t('confirmDeleteGroup', { name: targetGroup.label }),
    t('confirmDelete'),
    {
      confirmButtonText: t('yes'),
      cancelButtonText: t('no'),
      type: 'warning',
      customClass: ['group-message-box', use_Theme.theme ? 'is-light' : 'is-dark']
    }
  ).then(async () => {
    deleteSubmitting.value = true
    try {
      const response = await deleteGroup(targetGroup.groupId)

      if (response.data.code !== 200) {
        ElMessage.error(response.data.description || t('deleteFailed'))
        return
      }

      currentGroup.value = null
      memberTableData.value = []
      selectedMembers.value = []

      ElMessage.success(response.data.description || t('operationSuccess'))

      // 重新拉取用户组列表
      await refreshGroupList()
    } catch (error) {
      handleGroupError(error, 'actionDeleteGroup')
    } finally {
      deleteSubmitting.value = false
    }
  }).catch(() => {
    ElMessage.info(t('deleteCancelled'))
  })
}

/**
 * 导出用户组
 */
const handleExport = () => {
  console.log('导出用户组')
  // TODO: 导出逻辑
}

// ========== 添加成员弹窗相关 ==========

/**
 * 添加成员弹窗显示状态
 */
const addMemberDialogVisible = ref(false)

/**
 * 添加成员弹窗加载状态（组织树 + 用户列表）
 */
const addMemberLoading = ref(false)

/**
 * 添加成员提交状态
 */
const addMemberSubmitting = ref(false)

/**
 * 添加成员弹窗左侧：组织结构树数据（使用后端原始字段 id / name / children）
 */
const addOrgTreeData = ref([])

const addOrgTreeProps = {
  children: 'children',
  label: 'name'
}

/**
 * 添加成员弹窗左侧：当前选中的部门节点
 * null 表示未选中部门（或选中了根节点），右侧显示全部用户
 */
const addCurrentDept = ref(null)

/**
 * 添加成员弹窗右侧：全部用户（归一化后的本地缓存）
 */
const allUsers = ref([])

/**
 * 添加成员弹窗右侧：搜索关键词（用户名 / 姓名）
 */
const memberSearchKeyword = ref('')

/**
 * 待添加的选中用户（多选）
 */
const pendingSelectedUsers = ref([])

/**
 * 递归收集节点及其子节点的部门 ID
 */
const collectDeptIds = (node) => {
  if (!node) return []

  const deptIds = node.id === undefined || node.id === null ? [] : [String(node.id)]

  if (Array.isArray(node.children)) {
    node.children.forEach(child => {
      deptIds.push(...collectDeptIds(child))
    })
  }

  return deptIds
}

/**
 * 添加成员弹窗右侧：过滤后的用户列表
 * 先按选中部门（含子部门）过滤，再按关键词搜索
 */
const filteredAddUsers = computed(() => {
  // 候选用户本身就是"未加入任何组"的用户，无需再排除当前组成员
  let result = allUsers.value

  // 部门过滤
  if (addCurrentDept.value) {
    const deptIds = new Set(collectDeptIds(addCurrentDept.value))
    result = result.filter(u => u.deptId !== null && deptIds.has(String(u.deptId)))
  }

  // 关键词搜索（用户名 / 姓名）
  const keyword = memberSearchKeyword.value.trim().toLowerCase()
  if (keyword) {
    result = result.filter(u =>
      u.account.toLowerCase().includes(keyword) ||
      u.name.toLowerCase().includes(keyword)
    )
  }

  return result
})

/**
 * 加载添加成员弹窗所需的组织树和候选用户（未入组用户，来自 getOutsideGroupMembers）
 */
const loadAddMemberData = async () => {
  addMemberLoading.value = true
  try {
    const [orgResponse, outsideResponse] = await Promise.all([
      getOrgTree(),
      getOutsideGroupMembers()
    ])

    // 组织树
    if (orgResponse.data.code === 200) {
      addOrgTreeData.value = orgResponse.data.datas || []
    } else {
      addOrgTreeData.value = []
      ElMessage.warning(orgResponse.data.description || t('fetchOrgTreeFailed'))
    }

    // 候选用户：归一化为 { id, account, name, deptId, deptName }
    if (outsideResponse.data.code === 200) {
      const userList = Array.isArray(outsideResponse.data.datas) ? outsideResponse.data.datas : []
      allUsers.value = userList.map(u => ({
        id: u.id ?? null,          // 用户ID，添加成员请求的 userIds 需要
        account: u.username ?? '',
        name: u.realName ?? '',
        deptId: u.deptId ?? null,
        deptName: u.deptName ?? ''
      }))
    } else {
      allUsers.value = []
      ElMessage.warning(outsideResponse.data.description || t('fetchCandidateUsersFailed'))
    }
  } catch (error) {
    handleGroupError(error, 'actionLoadAddMemberData')
  } finally {
    addMemberLoading.value = false
  }
}

/**
 * 添加成员弹窗：点击左侧部门节点
 * 根节点（parentId 为 null）表示全部
 */
const handleAddOrgNodeClick = (data) => {
  addCurrentDept.value = data.parentId === null ? null : data
}

/**
 * 添加成员弹窗：右侧表格多选变化
 */
const handlePendingUsersChange = (rows) => {
  pendingSelectedUsers.value = rows || []
}

/**
 * 重置添加成员弹窗状态
 */
const resetAddMemberForm = () => {
  addCurrentDept.value = null
  memberSearchKeyword.value = ''
  pendingSelectedUsers.value = []
  // 清除表格内部勾选状态，避免下次打开弹窗时残留上次的选择
  if (addMemberTableRef.value) {
    addMemberTableRef.value.clearSelection()
  }
}

/**
 * 添加成员弹窗右侧表格引用
 */
const addMemberTableRef = ref(null)

/**
 * 提交添加成员
 * 当前为本地数据操作；后端成员接口就绪后替换为 API 调用
 */
const submitAddMember = async () => {
  if (addMemberSubmitting.value) return

  if (pendingSelectedUsers.value.length === 0) {
    ElMessage.warning(t('selectAtLeastOneUser'))
    return
  }

  // 去重（正常情况下候选列表已排除现有成员，这里兜底）
  const existingAccounts = new Set((currentGroup.value.members || []).map(m => m.account))
  const newMembers = pendingSelectedUsers.value
    .filter(u => !existingAccounts.has(u.account))
    .map(u => ({ id: u.id, account: u.account, name: u.name }))

  if (newMembers.length === 0) {
    ElMessage.warning(t('allUsersAlreadyInGroup'))
    return
  }

  addMemberSubmitting.value = true
  try {
    const response = await addGroupMembers(
      currentGroup.value.groupId,
      newMembers.map(m => m.id)
    )
    if (response.data.code !== 200) {
      ElMessage.error(response.data.description || t('addFailed'))
      return
    }

    // 本地同步：追加到全局成员缓存，再从缓存重建当前组列表
    // （避免之前 currentGroup 与树节点共享引用导致的重复追加问题）
    const groupId = currentGroup.value.groupId
    newMembers.forEach(m => {
      allGroupMembers.value.push({
        userId: m.id,
        account: m.account,
        name: m.name,
        groupId
      })
    })

    const mergedMembers = getMembersByGroupId(groupId)

    const target = groupTreeData.value.find(g => g.groupId === groupId)
    if (target) {
      target.members = mergedMembers
    }
    currentGroup.value = { ...currentGroup.value, members: mergedMembers }
    memberTableData.value = mergedMembers

    // 服务端成功响应：{ code: 200, message: "操作成功" }，提示语优先取 message
    ElMessage.success(response.data.message || t('operationSuccess'))
    addMemberDialogVisible.value = false
  } catch (error) {
    handleGroupError(error, 'actionAddMember')
  } finally {
    addMemberSubmitting.value = false
  }
}

// ========== 成员操作 ==========

/**
 * 查询成员
 */
const handleSearch = () => {
  console.log('查询成员')
  // TODO: 查询逻辑
}

/**
 * 添加成员到当前组
 * 打开弹窗：左侧组织结构树，右侧用户信息
 */
const handleAddMember = async () => {
  if (!currentGroup.value) {
    ElMessage.warning(t('selectGroupFirst'))
    return
  }

  addMemberDialogVisible.value = true
  await loadAddMemberData()
}

/**
 * 从当前组移除成员
 */
const handleRemoveMember = () => {
  if (!currentGroup.value) {
    ElMessage.warning(t('selectGroupFirst'))
    return
  }
  if (selectedMembers.value.length === 0) {
    ElMessage.warning(t('selectMembersFirst'))
    return
  }
  const names = selectedMembers.value.map(m => m.name).join('\u3001')
  console.log('从组移除成员：', names)

  ElMessageBox.confirm(
    t('confirmRemoveMembers', { names }),
    t('confirmRemove'),
    {
      confirmButtonText: t('yes'),
      cancelButtonText: t('no'),
      type: 'warning',
      customClass: ['group-message-box', use_Theme.theme ? 'is-light' : 'is-dark']
    }
  ).then(async () => {
    // 后端接口就绪后在此调用，并同步 allGroupMembers 缓存
    const groupId = currentGroup.value.groupId

    // 待移除的成员需要从 allGroupMembers 中按 (groupId, account) 匹配出 userId
    const removing = selectedMembers.value.map(m => {
      const record = allGroupMembers.value.find(
        item => item.groupId === groupId && item.account === m.account
      )
      return { userId: record?.userId, account: m.account }
    }).filter(m => m.userId !== null && m.userId !== undefined)

    if (removing.length === 0) {
      ElMessage.warning(t('fetchCandidateUsersFailed'))
      return
    }

    removeMemberSubmitting.value = true
    try {
      const response = await removeGroupMembers(
        groupId,
        removing.map(m => m.userId)
      )
      if (response.data.code !== 200) {
        ElMessage.error(response.data.description || t('removeFailed'))
        return
      }

      const removedAccounts = new Set(removing.map(m => m.account))

      // 同步全局成员缓存
      allGroupMembers.value = allGroupMembers.value.filter(
        item => !(item.groupId === groupId && removedAccounts.has(item.account))
      )

      const remainingMembers = getMembersByGroupId(groupId)

      const target = groupTreeData.value.find(g => g.groupId === groupId)
      if (target) {
        target.members = remainingMembers
      }
      currentGroup.value = { ...currentGroup.value, members: remainingMembers }
      memberTableData.value = remainingMembers
      selectedMembers.value = []

      ElMessage.success(response.data.description || t('operationSuccess'))
    } catch (error) {
      handleGroupError(error, 'actionRemoveMember')
    } finally {
      removeMemberSubmitting.value = false
    }
  }).catch(() => {
    ElMessage.info(t('removeCancelled'))
  })
}

/**
 * 表格多选变化
 */
const handleSelectionChange = (val) => {
  selectedMembers.value = val
  console.log('选中项：', val)
}
</script>

<style scoped>
/* ========== 主题变量：与登录页 Login.vue 同一套色板 ==========
   深色 = Harbor 深蓝（默认），浅色 = 纯白底 + 蓝色点缀 */
.user-group-management {
  --page-bg: #0d1822;
  --panel-bg: #14222e;          /* 登录页 --panel-bg */
  --header-bg: #182a3a;
  --border: rgba(147, 167, 180, 0.22);
  --text: #e8eef2;              /* 登录页 --input-color */
  --muted: #93a7b4;             /* 登录页 --muted-color */
  --accent: #3d94dc;            /* 登录页 --line-focus */
  --link: #4a9df0;              /* 登录页 --link-color */
  --hover-bg: rgba(255, 255, 255, 0.06);
  --active-bg: rgba(61, 148, 220, 0.16);
  /* 表格行级状态色：必须不透明，否则底下 el 白色 tr 会透出来 */
  --row-alt-bg: #1a2b3b;
  --row-active-bg: #16344a;

  /* Element Plus 主色整体替换：按钮等全部跟随主题 */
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

.user-group-management.is-light {
  --page-bg: #f0f4f9;           /* 登录页 --visual-base */
  --panel-bg: #ffffff;
  --header-bg: #f5f8fb;
  --border: #dcdfe6;            /* 登录页 --line-color */
  --text: #303133;
  --muted: #909399;
  --accent: #5b93c7;            /* 登录页 --btn-bg / --line-focus */
  --link: #3f7dab;              /* 登录页 --link-color */
  --hover-bg: #f0f4f9;
  --active-bg: rgba(91, 147, 199, 0.14);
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

/* ========== 用户组树节点：悬停整行显示描述 ========== */
/* 树节点内容为 flex 布局，让插槽元素撑满剩余宽度，
   使 el-tooltip 的触发区域覆盖整行（除展开箭头外） */
.tree-node-row-fill {
  flex: 1;
  display: flex;
  align-items: center;
  min-height: 26px;
}

/* ========== 主体内容 ========== */
.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  box-sizing: border-box;
}

/* ========== 左侧面板 ========== */
.left-panel {
  width: 260px;
  flex-shrink: 0;
  background-color: var(--panel-bg);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s;
}

.left-panel .panel-header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 12px;
  border-bottom: 1px solid var(--border);
  background-color: var(--header-bg);
  flex-shrink: 0;
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s;
}

.left-panel .panel-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  line-height: 1;
}

.left-panel .panel-actions {
  display: flex;
  flex-wrap: nowrap;
  gap: 0px;
  width: 100%;
}

.left-panel .panel-actions .el-button {
  border-radius: 0;
  padding: 0 4px;
  height: 24px;
  font-size: 12px;
  flex: 0.3;
  min-width: 0;
  white-space: nowrap;
}

/* 左侧用户组树 */
.group-tree {
  --el-tree-node-hover-bg-color: var(--hover-bg);
  --el-tree-text-color: var(--text);
  --el-tree-expand-icon-color: var(--muted);
  background-color: transparent;
}

.group-tree :deep(.el-tree-node__content) {
  height: 32px;
}

.group-tree :deep(.el-tree-node__content:hover) {
  background-color: var(--hover-bg);
}

.group-tree :deep(.el-tree-node.is-current > .el-tree-node__content) {
  background-color: var(--active-bg);
  color: var(--link);
}

/* ========== 右侧面板 ========== */
.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

/* 右侧标题栏 */
.right-panel-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 12px 10px 12px;
  border-bottom: 1px solid var(--border);
  background-color: var(--header-bg);
  flex-shrink: 0;
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s;
}

.right-panel-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  line-height: 1;
}

.right-panel-subtitle {
  font-size: 13px;
  font-weight: 400;
  color: var(--muted);
  line-height: 1;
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
  /* 斑马行底色：EP 条纹行消费的是 --el-fill-color-lighter */
  --el-fill-color-lighter: var(--hover-bg);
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

.table-wrapper :deep(.el-table__body tr.el-table__row td.el-table__cell) {
  background-color: var(--panel-bg);
  color: var(--text);
}

/* 斑马行：EP 条纹实现各版本不一（写死 #FAFAFA / 变量 / nth-child），
   用 > td 子选择器 + !important 确保压过 el 默认规则 */
.table-wrapper :deep(.el-table__body tr.el-table__row--striped > td.el-table__cell),
.table-wrapper :deep(.el-table__body tr:nth-child(even) > td.el-table__cell) {
  background-color: var(--row-alt-bg) !important;
}

.table-wrapper :deep(.el-table__body tr.hover-row td.el-table__cell),
.table-wrapper :deep(.el-table__body tr.el-table__row:hover td.el-table__cell) {
  background-color: var(--hover-bg);
}

.table-wrapper :deep(.el-table__body tr.current-row td.el-table__cell) {
  background-color: var(--active-bg);
}

.table-wrapper :deep(.el-table__row) {
  height: 40px;
}

/* 弹窗底部按钮（插槽元素，scoped 生效） */
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* ========== 添加成员弹窗内部（插槽元素） ========== */
.add-member-body {
  display: flex;
  gap: 12px;
  height: 380px;
}

/* 左侧：组织结构树 */
.add-member-left {
  width: 220px;
  flex-shrink: 0;
  border: 1px solid var(--dlg-border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-color: var(--dlg-bg);
}

.add-member-panel-title {
  padding: 8px 10px;
  font-size: 13px;
  font-weight: 600;
  color: var(--dlg-text);
  background-color: var(--dlg-header-bg);
  border-bottom: 1px solid var(--dlg-border);
  flex-shrink: 0;
}

.add-member-tree-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 6px;
}

/* 右侧：用户信息 */
.add-member-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.add-member-search {
  flex-shrink: 0;
}

.add-member-table {
  flex: 1;
}

/* 添加成员弹窗内的表格 */
.add-member-right :deep(.el-table) {
  /* 斑马行底色：EP 条纹行消费的是 --el-fill-color-lighter，须不透明 */
  --el-fill-color-lighter: var(--dlg-row-alt-bg);
  --el-table-border-color: var(--dlg-border);
  background-color: var(--dlg-bg);
}

.add-member-right :deep(.el-table__inner-wrapper),
.add-member-right :deep(.el-table__header-wrapper),
.add-member-right :deep(.el-table__body-wrapper) {
  background-color: var(--dlg-bg);
}

.add-member-right :deep(.el-table__header-wrapper th.el-table__cell) {
  background-color: var(--dlg-header-bg) !important;
  color: var(--dlg-text);
}

.add-member-right :deep(.el-table__body tr.el-table__row td.el-table__cell) {
  background-color: var(--dlg-bg);
  color: var(--dlg-text);
}

.add-member-right :deep(.el-table__body tr.el-table__row--striped > td.el-table__cell),
.add-member-right :deep(.el-table__body tr:nth-child(even) > td.el-table__cell) {
  background-color: var(--dlg-row-alt-bg) !important;
}

.add-member-right :deep(.el-table__body tr.hover-row > td.el-table__cell),
.add-member-right :deep(.el-table__body tr.el-table__row:hover > td.el-table__cell) {
  background-color: var(--dlg-hover-bg) !important;
}

/* 底部：已选中用户 */
.add-member-selected {
  flex-shrink: 0;
  padding: 6px 10px;
  border: 1px dashed var(--dlg-border);
  border-radius: 4px;
  font-size: 13px;
}

.add-member-selected-label {
  color: var(--dlg-muted);
}

.add-member-selected-value {
  color: var(--link);
  font-weight: 500;
}

.add-member-selected-empty {
  color: var(--dlg-muted);
}
</style>

<!-- ========== 对话框外壳：teleport 到 body，scoped 够不到，必须用全局块 ========== -->
<style>
.group-dialog {
  /* 深色（默认） */
  --dlg-bg: #14222e;
  --dlg-header-bg: #14222e;   /* 与对话框底色一致：标题行融入底色，仅靠边框线分隔 */
  --dlg-hover-bg: rgba(255, 255, 255, 0.06);
  --dlg-row-alt-bg: #1a2b3b;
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

  --el-tree-text-color: #e8eef2;
  --el-tree-node-hover-bg-color: rgba(255, 255, 255, 0.08);
  --el-tree-expand-icon-color: #93a7b4;
}

.group-dialog.is-light {
  --dlg-bg: #ffffff;
  --dlg-header-bg: #ffffff;   /* 与对话框底色一致：标题行融入底色，仅靠边框线分隔 */
  --dlg-hover-bg: #f0f4f9;
  --dlg-row-alt-bg: #f0f4f9;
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

  --el-tree-text-color: #303133;
  --el-tree-node-hover-bg-color: #f0f4f9;
  --el-tree-expand-icon-color: #909399;
}

/* ========== 去掉弹窗周围的黑框 ==========
   1) el-dialog 根元素默认 --el-dialog-bg-color（深色下接近纯黑），其 padding
      区域露出即黑框：统一改成对话框底色 --dlg-bg（深浅主题自动跟随）
   2) EP 默认阴影在深色背景下过重，替换为轻阴影 */
.group-dialog {
  --el-dialog-bg-color: var(--dlg-bg);
}

.group-dialog.el-dialog {
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28);
}

/* 对话框主体底色 */
.group-dialog .el-dialog__header {
  background-color: var(--dlg-header-bg);
  border-bottom: 1px solid var(--dlg-border);
  margin-right: 0;
}

.group-dialog .el-dialog__title {
  color: var(--dlg-text);
  font-weight: 600;
}

.group-dialog .el-dialog__headerbtn .el-dialog__close {
  color: var(--dlg-muted);
}

.group-dialog .el-dialog__body {
  background-color: var(--dlg-bg);
}

.group-dialog .el-dialog__footer {
  border-top: 1px solid var(--dlg-border);
  background-color: var(--dlg-bg);
}

.group-dialog .el-form-item__label {
  color: var(--dlg-label);
}

.group-dialog .el-tree {
  background-color: transparent;
}

/* ========== MessageBox 确认弹窗（删除用户组 / 移除成员）：teleport 到 body ========== */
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