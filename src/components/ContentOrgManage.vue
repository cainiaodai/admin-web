<template>
  <el-config-provider :locale="elementLocale">
  <div class="user-management" :class="use_Theme.theme ? 'is-light' : 'is-dark'">
    <!-- 面包屑导航 -->
    <div class="breadcrumb-bar">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>{{ t('organizationStructure') }}</el-breadcrumb-item>
        <el-breadcrumb-item>{{ t('organizationManagement') }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 主体内容 -->
    <div class="main-content">
      <!-- 左侧：组织结构 -->
      <div class="left-panel">
        <div class="panel-header">
          <span class="panel-title">{{ t('organizationStructure') }}</span>
          <div class="panel-actions">
            <el-button type="primary" :icon="Plus" size="small" @click="openCreateOrgDialogBox">{{ t('create') }}</el-button>
            <el-button 
              type="primary" 
              :icon="Edit" 
              size="small" 
              :disabled="isRootNode"
              @click="openModifyOrgDialogBox"
            >
              {{ t('modify') }}
            </el-button>
            <el-button 
              type="primary" 
              :icon="Delete" 
              size="small" 
              :disabled="isRootNode"
              @click="openDeleteOrgDialogBox"
            >
              {{ t('delete') }}
            </el-button>
          </div>
        </div>
        <div class="tree-wrapper">
          <el-tree
            :data="orgTreeData"
            :props="defaultProps"
            highlight-current
            node-key="org_code"
            :current-node-key="currentNodeKey"
            class="org-tree"
            @node-click="handleNodeClick"
          >
            <template #default="{ data }">
              <el-tooltip
                :content="data.description"
                placement="right"
                :show-after="200"
                :disabled="!data.description"
              >
                <span class="tree-node-label">{{ data.org_name }}</span>
              </el-tooltip>
            </template>
          </el-tree>
        </div>
      </div>

      <!-- 右侧：用户详情 -->
      <div class="right-panel">
        <!-- 用户详情标题 -->
        <div class="panel-header">
          <span class="panel-title">{{ t('userDetails') }}</span>
        </div>

        <!-- 操作按钮区域 -->
        <div class="action-bar">
          <el-button type="primary" :icon="Plus" size="small" @click="openCreateUserDialogBox">{{ t('create') }}</el-button>
          <el-button type="primary" :icon="Edit" size="small" @click="openModifyUserDialogBox">{{ t('modify') }}</el-button>
          <el-button 
            type="primary" 
            :icon="Delete" 
            size="small" 
            :disabled="hasRootUserSelected"
            @click="handleDelete"
          >
            {{ t('delete') }}
          </el-button>
          <el-button 
            type="primary" 
            :icon="CircleClose" 
            size="small" 
            :disabled="hasRootUserSelected"
            @click="handleDisable"
          >
            {{ t('disable') }}
          </el-button>
          <el-button type="primary" :icon="RefreshRight" size="small" @click="handleEnable">{{ t('enable') }}</el-button>
          <el-button type="primary" :icon="Unlock" size="small" @click="handleUnlock">{{ t('unlock') }}</el-button>
          <el-button type="primary" :icon="Key" size="small" @click="handleResetPassword">{{ t('resetPassword') }}</el-button>
          <el-button type="primary" :icon="Download" size="small" @click="handleExport">{{ t('export') }}</el-button>
        </div>

        <!-- 筛选栏：状态 + 查询 -->
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">{{ t('statusFilter') }}</span>
            <el-checkbox-group v-model="statusFilter" size="small">
              <el-checkbox label="1">{{ t('enabled') }}</el-checkbox>
              <el-checkbox label="0">{{ t('disabled') }}</el-checkbox>
              <el-checkbox label="2">{{ t('locked') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <el-divider direction="vertical" />
          <div class="filter-item search-item">
            <el-input
              v-model="searchKeyword"
              :placeholder="t('searchPlaceholder')"
              size="small"
              clearable
              style="width: 160px"
              @keyup.enter="handleSearch"
            />
            <el-button type="primary" :icon="Search" size="small" @click="handleSearch">{{ t('search') }}</el-button>
          </div>
        </div>

        <!-- 表格区域 -->
        <div class="table-area">
          <el-table
            :data="pagedData"
            style="width: 100%"
            height="100%"
            border
            stripe
            highlight-current-row
            :resizable="false"
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="selection" width="45" align="center" :resizable="false" />

            <!-- 用户列表：账户、状态、姓名、email、工号、职务、角色、最近登录时间、操作 -->
            <el-table-column
              prop="accountName"
              :label="t('account')"
              min-width="100"
              :resizable="false"
              show-overflow-tooltip
            />
            <el-table-column
              prop="status"
              :label="t('status')"
              min-width="90"
              :resizable="false"
              align="center"
            >
              <template #default="{ row }">
                <el-tag
                  :type="getStatusTagType(row.status)"
                  size="small"
                  effect="plain"
                >
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              prop="realName"
              :label="t('realName')"
              min-width="110"
              :resizable="false"
              show-overflow-tooltip
            />
            <el-table-column
              prop="email"
              label="email"
              min-width="180"
              :resizable="false"
              show-overflow-tooltip
            />
            <el-table-column
              prop="employeeId"
              :label="t('employeeId')"
              min-width="110"
              :resizable="false"
              show-overflow-tooltip
            />
            <el-table-column
              prop="position"
              :label="t('position')"
              min-width="120"
              :resizable="false"
              show-overflow-tooltip
            />
            <el-table-column
              prop="role"
              :label="t('role')"
              min-width="110"
              :resizable="false"
              show-overflow-tooltip
            />
            <el-table-column
              prop="lastLoginAt"
              :label="t('lastLoginAt')"
              min-width="170"
              :resizable="false"
              show-overflow-tooltip
            />
            <el-table-column
              :label="t('actions')"
              min-width="90"
              fixed="right"
              :resizable="false"
            >
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="handleShowUserDetail(row)">{{ t('details') }}</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页栏 -->
        <div class="pagination-bar">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 50, 100]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            size="small"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>
  </div>

  <!-- 创建子部门：父部门为当前选中的部门 -->
  <el-dialog
    v-model="createOrg"
    :title="t('createSubDepartment')"
    width="500"
    :close-on-click-modal="false"
    :class="['org-dialog', use_Theme.theme ? 'is-light' : 'is-dark']"
  >
    <el-form :model="createOrgform" :label-width="formLabelWidth">
      <el-form-item :label="t('parentDepartment')">
        <el-input v-model="createOrgform.parentNode" autocomplete="off" disabled />
      </el-form-item>
      <el-form-item :label="t('departmentName')" required>
        <el-input
          v-model="createOrgform.newOrgName"
          autocomplete="off"
          :placeholder="t('newDepartmentNamePlaceholder')"
          clearable
        />
      </el-form-item>
      <el-form-item :label="t('departmentDescription')">
        <el-input
          v-model="createOrgform.description"
          type="textarea"
          :rows="3"
          :placeholder="t('departmentDescriptionPlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('departmentLevel')">
        <el-input v-model="createOrgform.level" disabled />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="createOrg = false">{{ t('cancel') }}</el-button>
        <el-button
          type="primary"
          :loading="creatingOrg"
          @click="sendCreateDepartmentRequest"
        >
          {{ t('submit') }}
        </el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 修改组织结构 -->
  <el-dialog
    v-model="modifyOrg"
    :title="t('modifyOrganization')"
    width="500"
    :close-on-click-modal="false"
    :class="['org-dialog', use_Theme.theme ? 'is-light' : 'is-dark']"
  >
    <el-form :model="modifyOrgform">
      <el-form-item :label="t('nodeName')" label-width="140px">
        <el-input v-model="modifyOrgform.oldOrgName" autocomplete="off" disabled />
      </el-form-item>
      <el-form-item :label="t('newNodeName')" label-width="140px">
        <el-input v-model="modifyOrgform.newOrgName" autocomplete="off" />
      </el-form-item>
      <el-form-item :label="t('newNodeDescription')" label-width="140px">
        <el-input
          v-model="modifyOrgform.newDescription"
          type="textarea"
          :rows="3"
          :placeholder="t('departmentDescriptionPlaceholder')"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="modifyOrg = false">{{ t('cancel') }}</el-button>
        <el-button type="primary" :loading="modifyingOrg" @click="sendModifyOrgRequest">{{ t('submit') }}</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 创建用户 -->
  <el-dialog 
    v-model="createUser" 
    :title="t('createUser')" 
    width="720px"
    :close-on-click-modal="false"
    :class="['create-user-dialog', use_Theme.theme ? 'is-light' : 'is-dark']"
  >
    <el-form 
      ref="createUserFormRef"
      :model="createUserform" 
      :rules="createUserRules"
      :label-width="formLabelWidth"
      label-position="right"
    >
      <!-- 账户信息分组 -->
      <div class="form-section">
        <div class="section-title">
          <el-icon><User /></el-icon>
          <span>{{ t('accountInfo') }}</span>
        </div>
        <div class="section-content">
          <!-- 账户名称单独一行 -->
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item :label="t('accountName')" prop="accountName">
                <el-input 
                  v-model="createUserform.accountName" 
                  :placeholder="t('accountNamePlaceholder')"
                  clearable
                >
                  <template #prefix>
                    <el-icon><User /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 账户密码和确认密码放在一行 -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item :label="t('accountPassword')" prop="password">
                <el-input 
                  v-model="createUserform.password" 
                  type="password" 
                  :placeholder="t('passwordPlaceholder')"
                  show-password
                  clearable
                >
                  <template #prefix>
                    <el-icon><Lock /></el-icon>
                  </template>
                </el-input>
                <!-- 密码策略提示：与校验规则同源，由服务端策略正则自动生成 -->
                <div v-if="passwordPolicyMessage" class="field-hint">{{ passwordPolicyMessage }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('confirmPassword')" prop="confirmPassword">
                <el-input 
                  v-model="createUserform.confirmPassword" 
                  type="password" 
                  :placeholder="t('confirmPasswordPlaceholder')"
                  show-password
                  clearable
                >
                  <template #prefix>
                    <el-icon><Lock /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <!-- 个人信息分组 -->
      <div class="form-section">
        <div class="section-title">
          <el-icon><Document /></el-icon>
          <span>{{ t('personalInfo') }}</span>
        </div>
        <div class="section-content">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item :label="t('realName')" prop="realName">
                <el-input 
                  v-model="createUserform.realName" 
                  :placeholder="t('realNamePlaceholder')"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Avatar /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('gender')" prop="gender">
                <el-radio-group v-model="createUserform.gender">
                  <el-radio value="未知">{{ t('unknown') }}</el-radio>
                  <el-radio value="男">{{ t('male') }}</el-radio>
                  <el-radio value="女">{{ t('female') }}</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item :label="t('birthday')" prop="birthday">
                <el-date-picker
                  v-model="createUserform.birthday"
                  type="date"
                  :placeholder="t('birthdayPlaceholder')"
                  style="width: 100%"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('employeeId')" prop="employee_id">
                <el-input 
                  v-model="createUserform.employee_id" 
                  :placeholder="t('employeeIdPlaceholder')"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Postcard /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item :label="t('contact')" prop="phone">
                <el-input 
                  v-model="createUserform.phone" 
                  :placeholder="t('phonePlaceholder')"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Iphone /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('email')" prop="email">
                <el-input 
                  v-model="createUserform.email" 
                  :placeholder="t('emailPlaceholder')"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Message /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <!-- 工作信息分组 -->
      <div class="form-section">
        <div class="section-title">
          <el-icon><OfficeBuilding /></el-icon>
          <span>{{ t('workInfo') }}</span>
        </div>
        <div class="section-content">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item :label="t('department')" prop="deptId">
                <el-tree-select
                  v-model="createUserform.deptId"
                  :data="orgTreeData"
                  :props="createUserTreeSelectProps"
                  node-key="org_code"
                  :render-after-expand="false"
                  :check-strictly="true"
                  :placeholder="t('departmentPlaceholder')"
                  clearable
                  style="width: 100%"
                  @current-change="handleOrgSelect"
                >
                  <template #default="{ data }">
                    <span class="tree-select-node">
                      <el-icon v-if="data.children && data.children.length"><Folder /></el-icon>
                      <el-icon v-else><Document /></el-icon>
                      <span>{{ data.org_name }}</span>
                    </span>
                  </template>
                </el-tree-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('position')" prop="position">
                <el-input 
                  v-model="createUserform.position" 
                  :placeholder="t('positionPlaceholder')"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Suitcase /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="createUser = false">{{ t('cancel') }}</el-button>
        <el-button type="primary" @click="sendCreateUserRequest" :loading="submitting">
          <el-icon style="margin-right: 4px"><Check /></el-icon>
          {{ t('submit') }}
        </el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 修改用户信息 -->
  <el-dialog 
    v-model="modifyUser" 
    :title="t('modifyUser')" 
    width="720px"
    :close-on-click-modal="false"
    :class="['create-user-dialog', use_Theme.theme ? 'is-light' : 'is-dark']"
  >
    <el-form 
      ref="modifyUserFormRef"
      :model="modifyUserform" 
      :rules="modifyUserRules"
      :label-width="formLabelWidth"
      label-position="right"
    >
      <!-- 账户信息分组 -->
      <div class="form-section">
        <div class="section-title">
          <el-icon><User /></el-icon>
          <span>{{ t('accountInfo') }}</span>
        </div>
        <div class="section-content">
          <!-- 账户名称单独一行，不可修改 -->
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item :label="t('accountName')" prop="accountName">
                <el-input 
                  v-model="modifyUserform.accountName" 
                  :placeholder="t('accountNamePlaceholder')"
                  disabled
                >
                  <template #prefix>
                    <el-icon><User /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <!-- 个人信息分组 -->
      <div class="form-section">
        <div class="section-title">
          <el-icon><Document /></el-icon>
          <span>{{ t('personalInfo') }}</span>
        </div>
        <div class="section-content">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item :label="t('realName')" prop="realName">
                <el-input 
                  v-model="modifyUserform.realName" 
                  :placeholder="t('realNamePlaceholder')"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Avatar /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('gender')" prop="gender">
                <el-radio-group v-model="modifyUserform.gender">
                  <el-radio value="未知">{{ t('unknown') }}</el-radio>
                  <el-radio value="男">{{ t('male') }}</el-radio>
                  <el-radio value="女">{{ t('female') }}</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item :label="t('birthday')" prop="birthday">
                <el-date-picker
                  v-model="modifyUserform.birthday"
                  type="date"
                  :placeholder="t('birthdayPlaceholder')"
                  style="width: 100%"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('employeeId')" prop="employee_id">
                <el-input 
                  v-model="modifyUserform.employee_id" 
                  :placeholder="t('employeeIdPlaceholder')"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Postcard /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item :label="t('contact')" prop="phone">
                <el-input 
                  v-model="modifyUserform.phone" 
                  :placeholder="t('phonePlaceholder')"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Iphone /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('email')" prop="email">
                <el-input 
                  v-model="modifyUserform.email" 
                  :placeholder="t('emailPlaceholder')"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Message /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <!-- 工作信息分组 -->
      <div class="form-section">
        <div class="section-title">
          <el-icon><OfficeBuilding /></el-icon>
          <span>{{ t('workInfo') }}</span>
        </div>
        <div class="section-content">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item :label="t('department')" prop="orgName">
                <el-tree-select
                  v-model="modifyUserform.orgName"
                  :data="orgTreeData"
                  :props="treeSelectProps"
                  node-key="org_name"
                  :render-after-expand="false"
                  :check-strictly="true"
                  :placeholder="t('departmentPlaceholder')"
                  clearable
                  style="width: 100%"
                  @current-change="handleModifyOrgSelect"
                >
                  <template #default="{ data }">
                    <span class="tree-select-node">
                      <el-icon v-if="data.children && data.children.length"><Folder /></el-icon>
                      <el-icon v-else><Document /></el-icon>
                      <span>{{ data.org_name }}</span>
                    </span>
                  </template>
                </el-tree-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('position')" prop="position">
                <el-input 
                  v-model="modifyUserform.position" 
                  :placeholder="t('positionPlaceholder')"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Suitcase /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="modifyUser = false">{{ t('cancel') }}</el-button>
        <el-button type="primary" @click="sendModifyUserRequest" :loading="modifySubmitting">
          <el-icon style="margin-right: 4px"><Check /></el-icon>
          {{ t('submit') }}
        </el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 重置密码 -->
  <el-dialog
    v-model="resetPwd"
    :title="t('resetPassword')"
    width="480px"
    :close-on-click-modal="false"
    :class="['create-user-dialog', use_Theme.theme ? 'is-light' : 'is-dark']"
  >
    <el-form
      ref="resetPwdFormRef"
      :model="resetPwdform"
      :rules="resetPwdRules"
      :label-width="formLabelWidth"
      label-position="right"
    >
      <el-form-item :label="t('username')" prop="accountName">
        <el-input v-model="resetPwdform.accountName" disabled>
          <template #prefix>
            <el-icon><User /></el-icon>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item :label="t('newPassword')" prop="password">
        <el-input
          v-model="resetPwdform.password"
          type="password"
          :placeholder="t('newPasswordPlaceholder')"
          show-password
          clearable
        >
          <template #prefix>
            <el-icon><Lock /></el-icon>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item :label="t('confirmPassword')" prop="confirmPassword">
        <el-input
          v-model="resetPwdform.confirmPassword"
          type="password"
          :placeholder="t('confirmNewPasswordPlaceholder')"
          show-password
          clearable
        >
          <template #prefix>
            <el-icon><Lock /></el-icon>
          </template>
        </el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="resetPwd = false">{{ t('cancel') }}</el-button>
        <el-button type="primary" :loading="resetPwdSubmitting" @click="sendResetPasswordRequest">
          <el-icon style="margin-right: 4px"><Check /></el-icon>
          {{ t('confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 用户详情：结构与修改用户信息一致，全部只读 -->
  <el-dialog
    v-model="userDetailVisible"
    :title="t('userDetails')"
    width="720px"
    :close-on-click-modal="false"
    :class="['create-user-dialog', use_Theme.theme ? 'is-light' : 'is-dark']"
  >
    <div v-loading="userDetailLoading" :element-loading-text="t('fetchUserDetailLoading')">
      <el-form :model="userDetailForm" :label-width="formLabelWidth" label-position="right">
        <!-- 账户信息分组 -->
        <div class="form-section">
          <div class="section-title">
            <el-icon><User /></el-icon>
            <span>{{ t('accountInfo') }}</span>
          </div>
          <div class="section-content">
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item :label="t('accountName')">
                  <el-input v-model="userDetailForm.accountName" disabled>
                    <template #prefix>
                      <el-icon><User /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>

        <!-- 个人信息分组 -->
        <div class="form-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            <span>{{ t('personalInfo') }}</span>
          </div>
          <div class="section-content">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item :label="t('realName')">
                  <el-input v-model="userDetailForm.realName" disabled>
                    <template #prefix>
                      <el-icon><Avatar /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="t('gender')">
                  <el-radio-group v-model="userDetailForm.gender" disabled>
                    <el-radio value="未知">{{ t('unknown') }}</el-radio>
                    <el-radio value="男">{{ t('male') }}</el-radio>
                    <el-radio value="女">{{ t('female') }}</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item :label="t('birthday')">
                  <el-date-picker
                    v-model="userDetailForm.birthday"
                    type="date"
                    style="width: 100%"
                    value-format="YYYY-MM-DD"
                    disabled
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="t('employeeId')">
                  <el-input v-model="userDetailForm.employee_id" disabled>
                    <template #prefix>
                      <el-icon><Postcard /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item :label="t('contact')">
                  <el-input v-model="userDetailForm.phone" disabled>
                    <template #prefix>
                      <el-icon><Iphone /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="t('email')">
                  <el-input v-model="userDetailForm.email" disabled>
                    <template #prefix>
                      <el-icon><Message /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>

        <!-- 工作信息分组 -->
        <div class="form-section">
          <div class="section-title">
            <el-icon><OfficeBuilding /></el-icon>
            <span>{{ t('workInfo') }}</span>
          </div>
          <div class="section-content">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item :label="t('department')">
                  <el-input v-model="userDetailForm.deptName" disabled />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="t('position')">
                  <el-input v-model="userDetailForm.position" disabled>
                    <template #prefix>
                      <el-icon><Suitcase /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="userDetailVisible = false">{{ t('confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>

  </el-config-provider>
</template>
<script setup>
// ==================== 导入部分 ====================
import { onMounted, ref, computed } from 'vue'
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus'
import {
  Plus,
  Edit,
  Delete,
  Download,
  Search,
  RefreshRight,
  CircleClose,
  Unlock,
  Key,
  User,
  Avatar,
  Lock,
  Document,
  Postcard,
  Iphone,
  Message,
  OfficeBuilding,
  Suitcase,
  Check,
  Folder
} from '@element-plus/icons-vue'
import { outputLogs } from '@/utils/outputLogs'
import { getOrgTree,createDepartment,updateDeptName,deleteDept } from '@/api/org'
import {
  getUserList,
  getUserDetail,
  createUser as createUserApi,
  updateUserDetail,
  disableUser,
  enableUser,
  unlockUser,
  deleteUser,
  resetPassword
} from '@/api/user'
import { getPasswordPolicy } from '@/api/system'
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
    organizationManagement: ["组织管理", "Organization Management"],
    create: ["创建", "Create"],
    modify: ["修改", "Edit"],
    delete: ["删除", "Delete"],
    userDetails: ["用户详情", "User Details"],
    disable: ["禁用", "Disable"],
    enable: ["启用", "Enable"],
    unlock: ["解锁", "Unlock"],
    resetPassword: ["重置密码", "Reset Password"],
    export: ["导出", "Export"],
    statusFilter: ["状态筛选：", "Status:"],
    enabled: ["启用", "Enabled"],
    disabled: ["禁用", "Disabled"],
    locked: ["锁定", "Locked"],
    search: ["查询", "Search"],
    details: ["详情", "Details"],
    cancel: ["取消", "Cancel"],
    submit: ["提交", "Submit"],
    confirm: ["确定", "Confirm"],
    accountInfo: ["账户信息", "Account Information"],
    personalInfo: ["个人信息", "Personal Information"],
    workInfo: ["工作信息", "Work Information"],
    unknown: ["未知", "Unknown"],
    male: ["男", "Male"],
    female: ["女", "Female"],
    searchPlaceholder: ["账户 / 姓名", "Account / Name"],
    account: ["账户", "Account"],
    status: ["状态", "Status"],
    realName: ["姓名", "Name"],
    employeeId: ["工号", "Employee ID"],
    position: ["职务", "Position"],
    role: ["角色", "Role"],
    lastLoginAt: ["最近登录时间", "Last Login"],
    actions: ["操作", "Actions"],
    createSubDepartment: ["创建子部门", "Create Subdepartment"],
    parentDepartment: ["父部门", "Parent Department"],
    departmentName: ["部门名称", "Department Name"],
    newDepartmentNamePlaceholder: ["请输入新部门名称", "Enter a new department name"],
    departmentDescription: ["部门描述", "Department Description"],
    departmentDescriptionPlaceholder: ["请输入新部门描述", "Enter a department description"],
    departmentLevel: ["部门层级", "Department Level"],
    modifyOrganization: ["修改组织结构", "Edit Organization"],
    nodeName: ["节点名称", "Node Name"],
    newNodeName: ["新节点名称", "New Node Name"],
    newNodeDescription: ["新节点描述", "New Node Description"],
    createUser: ["创建用户", "Create User"],
    accountName: ["账户名称", "Account Name"],
    accountNamePlaceholder: ["请输入账户名称", "Enter an account name"],
    accountPassword: ["账户密码", "Account Password"],
    accountPasswordRequired: ["请输入账户密码", "Enter an account password"],
    passwordPlaceholder: ["请输入密码", "Enter a password"],
    confirmPassword: ["确认密码", "Confirm Password"],
    confirmPasswordPlaceholder: ["请再次输入密码", "Re-enter the password"],
    realNamePlaceholder: ["请输入真实姓名", "Enter the real name"],
    gender: ["性别", "Gender"],
    birthday: ["出生日期", "Date of Birth"],
    birthdayPlaceholder: ["选择出生日期", "Select a date of birth"],
    employeeIdPlaceholder: ["请输入工号", "Enter an employee ID"],
    contact: ["联系方式", "Contact Number"],
    contactRequired: ["请输入联系方式", "Enter a contact number"],
    phonePlaceholder: ["请输入手机号码", "Enter a mobile number"],
    email: ["邮箱", "Email"],
    emailPlaceholder: ["请输入邮箱地址", "Enter an email address"],
    department: ["部门", "Department"],
    departmentPlaceholder: ["请选择部门", "Select a department"],
    positionPlaceholder: ["请输入职务", "Enter a position"],
    modifyUser: ["修改用户信息", "Edit User"],
    username: ["用户名", "Username"],
    newPassword: ["新密码", "New Password"],
    newPasswordPlaceholder: ["请输入新密码", "Enter a new password"],
    confirmNewPasswordPlaceholder: ["请再次输入新密码", "Re-enter the new password"],
    selectOrgNode: ["请先在左侧组织结构中选中一个节点", "Select an organization node on the left first."],
    prepareCreateSubDepartment: ["准备在 \"{label}\" 下创建子部门", "Ready to create a subdepartment under \"{label}\"."],
    selectParentDepartment: ["请先选择父部门", "Select a parent department first."],
    duplicateDepartmentName: ["当前父部门下已存在同名子部门，请重新输入", "A subdepartment with the same name already exists under this parent department."],
    parentDepartmentIdError: ["无法获取父部门 ID，请刷新组织树后重试", "Unable to get the parent department ID. Refresh the organization tree and try again."],
    parentDepartmentLevelError: ["无法获取父部门层级，请刷新组织树后重试", "Unable to get the parent department level. Refresh the organization tree and try again."],
    createSuccess: ["创建成功", "Created successfully."],
    createFailed: ["创建失败", "Creation failed."],
    networkError: ["网络错误，请检查网络连接", "Network error. Check your connection."],
    sessionExpired: ["登录状态无效或已过期", "Your session is invalid or has expired."],
    createFailedRetry: ["创建失败，请稍后再试", "Creation failed. Please try again later."],
    fetchOrgTreeFailed: ["获取组织树失败", "Failed to load the organization tree."],
    fetchOrgTreeFailedRetry: ["获取组织树失败，请稍后再试", "Failed to load the organization tree. Please try again later."],
    selectDepartment: ["请先在左侧组织结构中选中一个部门", "Select a department on the left first."],
    rootNodeModifyForbidden: ["根节点（全局）不允许修改", "The root node (Global) cannot be edited."],
    currentDepartmentIdError: ["无法获取当前部门 ID，请刷新组织树后重试", "Unable to get the current department ID. Refresh the organization tree and try again."],
    missingDepartmentId: ["缺少部门 ID，请关闭对话框后重新选择部门", "Department ID is missing. Close the dialog and select the department again."],
    sameDepartmentName: ["新部门名称不能与原名称相同", "The new department name must be different from the current name."],
    modifySuccess: ["修改成功", "Updated successfully."],
    modifyFailed: ["修改失败", "Update failed."],
    modifyFailedRetry: ["修改失败，请稍后再试", "Update failed. Please try again later."],
    rootNodeDeleteForbidden: ["根节点（全局）不允许删除", "The root node (Global) cannot be deleted."],
    confirmDeleteDepartment: ["是否删除“{name}”部门？", "Delete the department \"{name}\"?"],
    confirmDelete: ["确认删除", "Confirm Deletion"],
    yes: ["是", "Yes"],
    no: ["否", "No"],
    operationSuccess: ["操作成功", "Operation completed successfully."],
    operationFailed: ["操作失败", "Operation failed."],
    deleteFailed: ["删除失败", "Deletion failed."],
    deleteFailedRetry: ["删除失败，请稍后再试", "Deletion failed. Please try again later."],
    minSelection: ["请至少选择 {count} 条记录", "Select at least {count} record(s)."],
    maxSelection: ["最多只能选择 {count} 条记录", "Select at most {count} record(s)."],
    refreshUserListFailed: ["用户列表刷新失败", "Failed to refresh the user list."],
    refreshUserListFailedRetry: ["用户列表刷新失败，请稍后刷新页面", "Failed to refresh the user list. Please refresh the page later."],
    accountNameLength: ["长度在 3 到 20 个字符", "Must be 3 to 20 characters long."],
    passwordLength: ["长度在 6 到 20 个字符", "Must be 6 to 20 characters long."],
    passwordMismatch: ["两次输入密码不一致", "The passwords do not match."],
    genderRequired: ["请选择性别", "Select a gender."],
    emailInvalid: ["请输入正确的邮箱地址", "Enter a valid email address."],
    phoneInvalid: ["请输入正确的手机号码", "Enter a valid mobile number."],
    departmentNotExist: ["所选部门不存在，请重新选择", "The selected department does not exist. Select it again."],
    openCreateUserDialog: ["打开创建用户对话框", "Create user dialog opened."],
    completeForm: ["请完善表单信息", "Complete the required form fields."],
    accountExists: ["当前账户已存在，请重新输入", "This account already exists. Enter a different account name."],
    fetchUserDetailLoading: ["正在获取用户详情...", "Loading user details..."],
    prepareModifyAccount: ["准备修改账户: {account}", "Editing account: {account}"],
    fetchUserDetailFailed: ["获取用户详情失败", "Failed to load user details."],
    tokenExpired: ["Token 无效或已过期", "The token is invalid or has expired."],
    fetchUserDetailFailedRetry: ["获取用户详情失败，请稍后再试", "Failed to load user details. Please try again later."],
    selectedDepartmentIdError: ["无法获取所选部门 ID，请重新选择部门", "Unable to get the selected department ID. Select the department again."],
    enableAccountFailed: ["启用 {account} 失败：{reason}", "Failed to enable account {account}: {reason}"],
    disableAccountFailed: ["禁用 {account} 失败：{reason}", "Failed to disable account {account}: {reason}"],
    unlockAccountFailed: ["解锁 {account} 失败：{reason}", "Failed to unlock account {account}: {reason}"],
    deleteAccountFailed: ["删除 {account} 失败：{reason}", "Failed to delete account {account}: {reason}"],
    enableSuccess: ["启用成功", "Account enabled successfully."],
    disableSuccess: ["禁用成功", "Account disabled successfully."],
    unlockSuccess: ["解锁成功", "Account unlocked successfully."],
    rootDisableForbidden: ["root 用户不允许禁用", "The root account cannot be disabled."],
    rootDeleteForbidden: ["root 用户不允许删除", "The root account cannot be deleted."],
    resetPasswordFailed: ["重置密码失败", "Failed to reset the password."],
    confirmDeleteAccounts: ["确定要删除以下账户吗？\n{accounts}", "Delete the following accounts?\n{accounts}"],
    deleteSuccess: ["删除成功", "Deleted successfully."],
    pageDataLoading: ["正在加载页面数据...", "Loading page data..."],
    unknownError: ["未知错误，请稍后再试", "Unknown error. Please try again later."],
    enableFailedRetry: ["启用失败，请稍后再试", "Failed to enable the account. Please try again later."],
    noDataToExport: ["当前没有可导出的用户数据", "There is no user data to export."],
    exportSuccess: ["已导出 {count} 条用户数据", "Exported {count} user record(s)."],
    disableFailedRetry: ["禁用失败，请稍后再试", "Failed to disable the account. Please try again later."],
    unlockFailedRetry: ["解锁失败，请稍后再试", "Failed to unlock the account. Please try again later."],
    resetPasswordFailedRetry: ["重置密码失败，请稍后再试", "Failed to reset the password. Please try again later."],
    passwordPolicyMismatch: ["密码不符合密码策略要求", "Password does not meet the password policy."],
    passwordPolicyLength: ["长度在 {min} 到 {max} 个字符", "Must be {min} to {max} characters long."],
    passwordPolicyMinLength: ["长度至少 {min} 个字符", "Must be at least {min} characters long."],
    passwordPolicyExactLength: ["长度必须为 {min} 个字符", "Must be exactly {min} characters long."],
    noWhitespace: ["不允许包含空格", "Must not contain whitespace."],
    passwordPolicyRequireUpper: ["包含大写字母", "contain an uppercase letter"],
    passwordPolicyRequireLower: ["包含小写字母", "contain a lowercase letter"],
    passwordPolicyRequireDigit: ["包含数字", "contain a digit"],
    passwordPolicyRequireSpecial: ["包含特殊字符", "contain a special character"],
    fetchPasswordPolicyFailed: ["获取密码策略失败，使用默认密码规则", "Failed to load the password policy. Default rules are applied."],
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
const formLabelWidth = computed(() => languageStore.language === 'en' ? '160px' : '100px')


// ==================== 通用常量定义 ====================

/**
 * 状态码映射表
 * 将后端返回的状态码映射为对应的中文状态文本
 * '0'：禁用状态
 * '1'：启用状态
 * '2'：锁定状态
 */
const STATUS_MAP = {
  '0': 'disabled',
  '1': 'enabled',
  '2': 'locked'
}

/**
 * 获取状态文本
 * 根据状态码获取对应的中文状态文本
 * @param {string} status - 状态码（'0'、'1'、'2'）
 * @returns {string} 对应的中文状态文本，未知状态返回 '未知'
 */
const getStatusText = (status) => {
  return t(STATUS_MAP[status] || 'unknown')
}

/**
 * 根据状态获取对应的标签类型
 * 用于设置 el-tag 组件的 type 属性，实现不同状态显示不同颜色
 * @param {string} status - 状态码（'0'、'1'、'2'）
 * @returns {string} 对应的标签类型
 */
const getStatusTagType = (status) => {
  const statusMap = {
    '1': 'success',  // 启用 - 绿色
    '0': 'danger',   // 禁用 - 红色
    '2': 'warning'   // 锁定 - 橙色
  }
  return statusMap[status] || 'info'
}

/**
 * 服务端中文状态与页面状态码的映射
 */
const STATUS_CODE_MAP = {
  '启用': '1',
  '禁用': '0',
  '锁定': '2'
}

/**
 * 将服务端用户字段转换为页面使用的字段
 * username          -> accountName
 * lastLoginDatetime -> lastLogin
 * 中文状态           -> 状态码
 */
const normalizeUser = (user) => {
  const originalStatus = user.status ?? ''

  return {
    // 保留 id、username、lastLoginDatetime 等服务端原始字段
    ...user,

    // 页面现有账户操作仍使用 accountName
    accountName: user.username ?? '',

    // 转换状态，保证状态筛选、状态文字和标签颜色正常工作
    status: STATUS_CODE_MAP[originalStatus] ?? String(originalStatus),

    realName: user.realName ?? '',
    email: user.email ?? '',
    employeeId: user.employeeId ?? '',
    position: user.position ?? '',
    role: user.role ?? '',
    lastLoginAt: user.lastLoginAt ?? user.lastLoginDatetime ?? '',

    // 用户通过 deptId 与部门树节点关联，统一转换为字符串便于比较
    deptId: user.deptId === null || user.deptId === undefined
      ? null
      : String(user.deptId)
  }
}

/**
 * ============================================================
 * 第一部分：组织结构部分
 * ============================================================
 * 包含组织树的展示、节点操作（创建、修改、删除）等相关变量和方法
 */

// ==================== 组织结构数据存储 ====================

/**
 * 组织树数据
 * 存储从后端接口获取的组织架构树形数据
 * 数据结构：树形数组，每个节点包含 org_code、org_name、level、sort_order、children 等字段
 */
const orgTreeData = ref([])

/**
 * 树组件配置属性
 * 用于配置 el-tree 组件的字段映射
 */
const defaultProps = {
  children: 'children',  // 子节点字段名
  label: 'org_name'      // 节点显示文本字段名
}

/**
 * 树选择器配置属性
 * 用于配置 el-tree-select 组件的字段映射
 */
const treeSelectProps = {
  children: 'children',  // 子节点字段名
  label: 'org_name',     // 节点显示文本字段名
  value: 'org_name'      // 节点值字段名
}

/**
 * 创建用户的部门选择器配置
 * 页面显示部门名称，v-model 保存部门 ID，提交时直接作为 deptId
 */
const createUserTreeSelectProps = {
  children: 'children',
  label: 'org_name',
  value: 'org_code'
}

/**
 * 当前树高亮的节点 key
 * 用于控制 el-tree 组件中高亮显示的节点
 */
const currentNodeKey = ref(null)

/**
 * 当前选中的组织节点
 * 存储用户当前点击选中的组织节点完整数据对象
 */
const currentOrgNode = ref(null)

// ==================== 组织结构计算属性 ====================

/**
 * 是否为根节点（全局）
 * 计算属性，判断当前选中的组织节点是否为根节点（全局）
 * @returns {boolean} 是否为根节点
 */
const isRootNode = computed(() => {
  // 根节点（Global）在响应中没有 parentId 字段，即为 undefined
  const parentId = currentOrgNode.value?.parentId
  return parentId === undefined || parentId === null
})

// ==================== 组织结构工具函数 ====================

/**
 * 转换后端字段并递归排序组织树
 * 后端使用 id、name、sortOrder，当前页面内部使用 org_code、org_name、sort_order
 * @param {Array} nodes - 组织树节点数组
 * @returns {Array} 排序后的组织树数组
 */
const sortOrgTree = (nodes) => {
  if (!Array.isArray(nodes)) return []

  return nodes
    .slice()
    .sort((a, b) => (a?.sortOrder ?? 0) - (b?.sortOrder ?? 0))
    .map(node => ({
      // 保留后端返回的原始字段
      ...node,

      // 转换为当前页面模板和交互逻辑使用的字段
      org_code: node.id,
      org_name: node.name,
      sort_order: node.sortOrder,

      // 递归转换并排序子节点
      children: sortOrgTree(node?.children || [])
    }))
}

/**
 * 递归获取所有部门名称列表
 * 用于创建用户时验证所选部门是否存在于组织架构中
 * @param {Array} nodes - 组织树节点数组
 * @returns {Array} 所有部门名称的数组
 */
const getAllOrgNames = (nodes) => {
  if (!Array.isArray(nodes)) return []
  let names = []
  for (const node of nodes) {
    names.push(node.org_name)
    if (node.children && node.children.length > 0) {
      names = names.concat(getAllOrgNames(node.children))
    }
  }
  return names
}

/**
 * 递归获取所有部门 ID
 * @param {Array} nodes - 组织树节点数组
 * @returns {string[]} 所有部门 ID 的字符串数组
 */
const getAllOrgIds = (nodes) => {
  if (!Array.isArray(nodes)) return []

  return nodes.flatMap(node => {
    const deptId = node.id ?? node.org_code
    const currentIds = deptId === undefined || deptId === null ? [] : [String(deptId)]
    return currentIds.concat(getAllOrgIds(node.children || []))
  })
}

/**
 * 根据部门名称递归查找部门 ID
 * 用于用户详情只返回 deptName 时初始化修改表单
 * @param {Array} nodes - 组织树节点数组
 * @param {string} orgName - 部门名称
 * @returns {string|null} 部门 ID，未找到时返回 null
 */
const findOrgIdByName = (nodes, orgName) => {
  if (!Array.isArray(nodes) || !orgName) return null

  for (const node of nodes) {
    if (node.org_name === orgName) {
      const deptId = node.id ?? node.org_code
      return deptId === undefined || deptId === null ? null : String(deptId)
    }

    const childDeptId = findOrgIdByName(node.children || [], orgName)
    if (childDeptId !== null) return childDeptId
  }

  return null
}

/**
 * 递归获取当前部门及其所有子部门的 ID
 * @param {Object} node - 组织树节点对象
 * @returns {string[]} 当前节点及所有子节点的部门 ID 数组
 */
const getAllDeptIds = (node) => {
  if (!node) return []

  const deptId = node.id ?? node.org_code
  const deptIds = deptId === undefined || deptId === null ? [] : [String(deptId)]

  if (Array.isArray(node.children)) {
    node.children.forEach(child => {
      deptIds.push(...getAllDeptIds(child))
    })
  }

  return deptIds
}

// ==================== 组织结构事件处理 ====================

/**
 * 点击树节点事件处理
 * 当用户点击组织树的某个节点时触发
 * @param {Object} data - 被点击的节点数据对象
 * @param {Object} node - 树组件的节点实例对象
 */
const handleNodeClick = (data, node) => {
  currentOrgNode.value = data
  currentPage.value = 1
  selectedRows.value = []
  outputLogs(
    'at ContentUserManagement.vue',
    `选中组织节点: ${data.org_name} (org_code=${data.org_code}, level=${data.level}, sort_order=${data.sort_order})`
  )
}

/**
 * 获取当前选中组织的 label
 * @returns {string|null} 选中组织的名称，未选中返回 null
 */
const getSelectedOrgLabel = () => {
  if (!currentOrgNode.value) {
    ElMessage.warning(t('selectOrgNode'))
    return null
  }
  return currentOrgNode.value.org_name
}

// ==================== 组织结构操作 - 创建部门 ====================

/**
 * 创建组织对话框显示状态及提交状态
 */
const createOrg = ref(false)
const creatingOrg = ref(false)

/**
 * 创建子部门表单数据
 * parentId 不单独显示，提交时直接从当前选中节点读取，避免名称重复导致父节点不明确
 */
const createOrgform = ref({
  parentNode: '',
  newOrgName: '',
  description: '',
  level: ''
})

/**
 * 打开创建子部门对话框
 * 当前选中的部门就是新部门的父部门
 */
const openCreateOrgDialogBox = () => {
  const label = getSelectedOrgLabel()
  if (!label) return

  const parentNode = currentOrgNode.value
  const parentLevel = Number(parentNode.level)

  createOrgform.value = {
    parentNode: label,
    newOrgName: '',
    description: '',
    level: Number.isFinite(parentLevel) ? parentLevel + 1 : ''
  }

  outputLogs(
    'at ContentUserManagement.vue',
    `打开创建子部门对话框：(parentId="${parentNode.id ?? parentNode.org_code}", parentName="${label}", newLevel=${createOrgform.value.level})`
  )
  createOrg.value = true
  ElMessage.info(t('prepareCreateSubDepartment', { label }))
}

/**
 * 发送创建子部门请求
 * 请求体字段与 /api/v1/dept/create 接口保持一致
 */
const sendCreateDepartmentRequest = async () => {
  if (creatingOrg.value) return

  const parentNode = currentOrgNode.value
  if (!parentNode) {
    ElMessage.warning(t('selectParentDepartment'))
    return
  }

  const newName = createOrgform.value.newOrgName.trim()
  if (!newName) {
    ElMessage.warning(t('newDepartmentNamePlaceholder'))
    return
  }

  // 同一父部门下不允许出现同名子部门
  const siblingNames = (parentNode.children || []).map(child => child.org_name)
  if (siblingNames.includes(newName)) {
    ElMessage.warning(t('duplicateDepartmentName'))
    return
  }

  const parentId = parentNode.id ?? parentNode.org_code
  const parentLevel = Number(parentNode.level)

  if (parentId === undefined || parentId === null || parentId === '') {
    ElMessage.error(t('parentDepartmentIdError'))
    return
  }
  if (!Number.isFinite(parentLevel)) {
    ElMessage.error(t('parentDepartmentLevelError'))
    return
  }

  // 自动追加到同层级末尾：现有子部门的最大 sortOrder + 1；没有子部门时为 1
  const sortOrder = (parentNode.children || []).reduce((maxSortOrder, child) => {
    const childSortOrder = Number(child.sortOrder ?? child.sort_order ?? 0)
    return Number.isFinite(childSortOrder)
      ? Math.max(maxSortOrder, childSortOrder)
      : maxSortOrder
  }, 0) + 1

  // 新部门是当前节点的子节点，因此层级为父部门层级 + 1
  const payload = {
    name: newName,
    description: createOrgform.value.description.trim(),
    parentId: Number(parentId),
    parentName: parentNode.name ?? parentNode.org_name,
    level: parentLevel + 1,
    sortOrder: sortOrder
  }

  outputLogs('at ContentUserManagement.vue', '发起创建子部门请求')
  outputLogs('at ContentUserManagement.vue', `请求参数: ${JSON.stringify(payload)}`)

  creatingOrg.value = true
  try {
    // createDepartment 应将该对象作为 JSON 请求体直接 POST 到 /api/v1/dept/create
    const response = await createDepartment(payload)

    outputLogs('at ContentUserManagement.vue', '获取创建子部门响应')
    outputLogs('at ContentUserManagement.vue', `响应数据: ${JSON.stringify(response.data)}`)

    if (response.data.code === 200) {
      ElMessage.success(response.data.description || t('createSuccess'))
      createOrg.value = false
      await fetchOrgTree()
    } else {
      ElMessage.error(response.data.description || t('createFailed'))
    }
  } catch (error) {
    handleRequestError(error, 'createFailedRetry')
  } finally {
    creatingOrg.value = false
  }
}
/**
 * 获取组织树数据
 */
const fetchOrgTree = async () => {
  try {
    const response = await getOrgTree()

    if (response.data.code === 200) {
      // 后端树数据位于 datas 字段中
      orgTreeData.value = sortOrgTree(response.data.datas || [])
      console.log('转换后的组织树：', orgTreeData.value)
      outputLogs("at ContentUserManagement.vue", "组织树数据刷新成功")
    } else {
      ElMessage.error(response.data.description || t('fetchOrgTreeFailed'))
    }
  } catch (error) {
    outputLogs("at ContentUserManagement.vue", `获取组织树失败: ${error.message}`)
    handleRequestError(error, 'fetchOrgTreeFailedRetry')
  }
}
// ==================== 组织结构操作 - 修改组织 ====================

const modifyOrg = ref(false)
const modifyingOrg = ref(false)

const modifyOrgform = ref({
  orgId: '',          // 当前选中部门的 ID
  oldOrgName: '',     // 原部门名称
  oldDescription: '', // 原部门描述
  newOrgName: '',     // 新部门名称
  newDescription: ''  // 新部门描述
})

/**
 * 打开修改部门对话框
 * 获取并保存当前选中部门的 id、name
 */
const openModifyOrgDialogBox = () => {
  const selectedNode = currentOrgNode.value

  if (!selectedNode) {
    ElMessage.warning(t('selectDepartment'))
    return
  }

  if (isRootNode.value) {
    ElMessage.warning(t('rootNodeModifyForbidden'))
    return
  }

  const orgId = selectedNode.id ?? selectedNode.org_code
  const orgName = selectedNode.name ?? selectedNode.org_name

  if (orgId === undefined || orgId === null || orgId === '') {
    ElMessage.error(t('currentDepartmentIdError'))
    return
  }

  modifyOrgform.value = {
    orgId: String(orgId),
    oldOrgName: orgName,
    oldDescription: selectedNode.description || '',
    newOrgName: '',
    newDescription: selectedNode.description || ''
  }

  outputLogs(
    'at ContentUserManagement.vue',
    `打开修改部门对话框：id="${orgId}"，name="${orgName}"`
  )

  modifyOrg.value = true
}

/**
 * 发送修改部门名称请求
 */
const sendModifyOrgRequest = async () => {
  if (modifyingOrg.value) return

  const { orgId, oldOrgName, oldDescription } = modifyOrgform.value
  const newOrgName = modifyOrgform.value.newOrgName.trim()

  if (!orgId) {
    ElMessage.error(t('missingDepartmentId'))
    return
  }

  if (!newOrgName) {
    ElMessage.warning(t('newDepartmentNamePlaceholder'))
    return
  }

  if (newOrgName === oldOrgName) {
    ElMessage.warning(t('sameDepartmentName'))
    return
  }

  const newDescription = modifyOrgform.value.newDescription.trim()

  outputLogs(
    'at ContentUserManagement.vue',
    `发起修改部门请求：${JSON.stringify({
      deptId: orgId,
      deptName: oldOrgName,
      deptDescription: oldDescription,
      newDeptName: newOrgName,
      newDeptDescription: newDescription
    })}`
  )

  modifyingOrg.value = true

  try {
    const response = await updateDeptName(orgId, newOrgName, newDescription)

    outputLogs(
      'at ContentUserManagement.vue',
      `修改部门响应：${JSON.stringify(response.data)}`
    )

    if (response.data.code === 200) {
      ElMessage.success(response.data.description || t('modifySuccess'))
      modifyOrg.value = false

      // 同步更新当前节点名称，避免刷新树之前右侧用户筛选仍使用旧名称
      if (currentOrgNode.value) {
        currentOrgNode.value = {
          ...currentOrgNode.value,
          name: newOrgName,
          org_name: newOrgName,
          description: newDescription
        }
      }

      // 重新获取组织树，显示修改后的部门名称
      await fetchOrgTree()
    } else {
      ElMessage.error(response.data.description || t('modifyFailed'))
    }
  } catch (error) {
    outputLogs(
      'at ContentUserManagement.vue',
      `修改部门失败：${error.message}`
    )
    handleRequestError(error, 'modifyFailedRetry')
  } finally {
    modifyingOrg.value = false
  }
}
// ==================== 组织结构操作 - 删除组织 ====================

/**
 * 打开删除部门确认框
 */
const openDeleteOrgDialogBox = async () => {
  const selectedNode = currentOrgNode.value

  if (!selectedNode) {
    ElMessage.warning(t('selectDepartment'))
    return
  }

  // 根节点不允许删除
  if (selectedNode.parentId === undefined || selectedNode.parentId === null) {
    ElMessage.warning(t('rootNodeDeleteForbidden'))
    return
  }

  // 在打开确认框时保存部门信息，避免等待确认期间当前选中节点发生变化
  const orgId = selectedNode.id ?? selectedNode.org_code
  const orgName = selectedNode.name ?? selectedNode.org_name

  if (orgId === undefined || orgId === null || orgId === '') {
    ElMessage.error(t('currentDepartmentIdError'))
    return
  }

  outputLogs(
    'at ContentUserManagement.vue',
    `打开删除部门确认框：id="${orgId}"，name="${orgName}"`
  )

  try {
    await ElMessageBox.confirm(
      t('confirmDeleteDepartment', { name: orgName }),
      t('confirmDelete'),
      {
        confirmButtonText: t('yes'),
        cancelButtonText: t('no'),
        type: 'warning',
        customClass: ['group-message-box', use_Theme.theme ? 'is-light' : 'is-dark']
      }
    )
  } catch {
    outputLogs('at ContentUserManagement.vue', '取消删除部门')
    return
  }

  // 用户点击“是”，调用删除部门接口
  outputLogs(
    'at ContentUserManagement.vue',
    `发起删除部门请求：${JSON.stringify({ id: String(orgId) })}`
  )

  try {
    const response = await deleteDept(String(orgId))

    outputLogs(
      'at ContentUserManagement.vue',
      `删除部门响应：${JSON.stringify(response.data)}`
    )

    if (response.data.code === 200) {
      ElMessage.success(response.data.description || t('operationSuccess'))

      // 被删除的部门不能再作为当前选中部门
      currentOrgNode.value = null
      currentNodeKey.value = null
      selectedRows.value = []
      currentPage.value = 1

      // 重新获取组织树，移除已删除的部门
      await fetchOrgTree()
    } else {
      ElMessage.error(response.data.description || t('deleteFailed'))
    }
  } catch (error) {
    outputLogs(
      'at ContentUserManagement.vue',
      `删除部门失败：${error.message}`
    )
    handleRequestError(error, 'deleteFailedRetry')
  }
}


/**
 * ============================================================
 * 第二部分：用户详情部分
 * ============================================================
 * 包含用户列表展示、筛选、分页、用户操作等相关变量和方法
 */

// ==================== 用户详情数据存储 ====================

/**
 * 原始用户数据
 * 存储从后端接口获取的完整用户列表数据
 */
const rawUserData = ref([])

/**
 * 当前选中的行数据
 * 存储表格中当前被用户选中的行数据数组
 */
const selectedRows = ref([])

// ==================== 用户详情分页相关 ====================

/**
 * 当前页码
 * 存储用户列表当前显示的页码，默认为第 1 页
 */
const currentPage = ref(1)

/**
 * 每页显示条数
 * 存储用户列表每页显示的数据条数，默认为 10 条
 */
const pageSize = ref(10)

/**
 * 页码变化事件处理
 * @param {number} page - 新的页码
 */
const handlePageChange = (page) => {
  currentPage.value = page
  outputLogs('at ContentUserManagement.vue', `切换到第 ${page} 页`)
}

/**
 * 每页条数变化事件处理
 * @param {number} size - 新的每页显示条数
 */
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  outputLogs('at ContentUserManagement.vue', `每页显示 ${size} 条`)
}

// ==================== 用户详情筛选与查询 ====================

/**
 * 状态筛选
 * 存储用户勾选的状态筛选条件
 */
const statusFilter = ref(['1', '0', '2'])

/**
 * 查询关键词
 * 存储用户在搜索框中输入的查询关键词
 */
const searchKeyword = ref('')

/**
 * 执行查询
 */
const handleSearch = () => {
  currentPage.value = 1
  outputLogs('at ContentUserManagement.vue', `执行查询，关键词: ${searchKeyword.value}`)
}

/**
 * 导出当前筛选后的所有用户为 CSV
 * 包含 BOM，Excel 直接打开中文不乱码
 */
const handleExport = () => {
  const users = filteredUserData.value
  if (users.length === 0) {
    ElMessage.warning(t('noDataToExport'))
    return
  }

  // CSV 单元格转义：包含 , " 换行时用双引号包裹，内部双引号翻倍
  const escapeCsv = (value) => {
    const str = value === null || value === undefined ? '' : String(value)
    return /[",\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str
  }

  const headers = [
    t('account'), t('status'), t('realName'), 'email',
    t('employeeId'), t('position'), t('role'), t('lastLoginAt')
  ]

  const rows = users.map(u => [
    u.accountName,
    getStatusText(u.status),
    u.realName,
    u.email,
    u.employeeId,
    u.position,
    u.role,
    u.lastLoginAt
  ].map(escapeCsv).join(','))

  // \uFEFF BOM + 表头 + 数据行
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `users_${new Date().toISOString().slice(0, 19).replaceAll(':', '-')}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  outputLogs('at ContentUserManagement.vue', `导出用户 ${users.length} 条`)
  ElMessage.success(t('exportSuccess', { count: users.length }))
}

// ==================== 用户详情计算属性 ====================

/**
 * 是否选中了 root 用户
 * @returns {boolean} 是否选中了 root 用户
 */
const hasRootUserSelected = computed(() => {
  return selectedRows.value.some(row => row.accountName === 'root')
})

/**
 * 过滤后的用户数据
 * @returns {Array} 过滤后的用户数组
 */
const filteredUserData = computed(() => {
  if (!currentOrgNode.value) return []

  let result = []

  // 1. 点击 Global 根节点（无 parentId 字段，即为根）：显示所有用户
  if (currentOrgNode.value.parentId === undefined || currentOrgNode.value.parentId === null) {
    result = rawUserData.value
  } else {
    // 2. 点击其他部门：通过 deptId 显示当前部门及其所有子部门的用户
    const deptIds = new Set(getAllDeptIds(currentOrgNode.value))
    result = rawUserData.value.filter(user =>
      user.deptId !== null &&
      user.deptId !== undefined &&
      deptIds.has(String(user.deptId))
    )
  }

  // 状态筛选
  if (statusFilter.value.length > 0) {
    result = result.filter(u => statusFilter.value.includes(u.status))
  } else {
    return []
  }

  // 关键词查询
  if (searchKeyword.value.trim()) {
    const keyword = searchKeyword.value.trim().toLowerCase()
    result = result.filter(u =>
      u.accountName.toLowerCase().includes(keyword) ||
      u.realName.toLowerCase().includes(keyword)
    )
  }

  return result
})

/**
 * 总条数
 * @returns {number} 过滤后的用户总数
 */
const total = computed(() => filteredUserData.value.length)

/**
 * 分页后的数据
 * @returns {Array} 当前页显示的用户数组
 */
const pagedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredUserData.value.slice(start, start + pageSize.value)
})

// ==================== 用户详情多选相关 ====================

/**
 * 表格选择变化事件处理
 * @param {Array} val - 当前选中的行数据数组
 */
const handleSelectionChange = (val) => {
  selectedRows.value = val
  const accounts = val.map(item => item.accountName)
  outputLogs('at ContentUserManagement.vue', `当前选中 ${val.length} 条，accounts: [${accounts.join(', ')}]`)
}

/**
 * 获取选中项的 accountName 列表
 * @returns {Array} 选中行的 accountName 数组
 */
const getSelectedAccounts = () => {
  return selectedRows.value.map(row => row.accountName)
}

/**
 * 校验是否选中
 * @param {number} min - 最少需要选择的条数
 * @param {number|null} max - 最多可以选择的条数
 * @returns {boolean} 是否满足选择条件
 */
const validateSelection = (min = 1, max = null) => {
  const count = selectedRows.value.length
  if (count < min) {
    ElMessage.warning(t('minSelection', { count: min }))
    return false
  }
  if (max && count > max) {
    ElMessage.warning(t('maxSelection', { count: max }))
    return false
  }
  return true
}

// ==================== 用户详情公共请求工具 ====================

/**
 * 刷新用户列表
 */
const refreshUserList = async () => {
  try {
    const userListResponse = await getUserList()
    if (userListResponse.data.code === 200) {
      const userList = Array.isArray(userListResponse.data.datas)
        ? userListResponse.data.datas
        : []
      rawUserData.value = userList.map(normalizeUser)
    } else {
      ElMessage.warning(userListResponse.data.description || t('refreshUserListFailed'))
    }
  } catch (refreshError) {
    outputLogs('at ContentUserManagement.vue', `刷新用户列表失败: ${refreshError.message}`)
    handleRequestError(refreshError, 'refreshUserListFailedRetry')
  }
}

/**
 * 统一处理请求异常
 * 401 的清理状态 + 跳转登录页由 api/http.js 统一处理，
 * 这里只根据它打的 code === 401 标记弹提示，不再自行判断 error.response.status
 */
const handleRequestError = (error, errorKey) => {
  outputLogs('at ContentUserManagement.vue', `${errorKey}: ${error.message}`)

  if (error.code === 401) {
    ElMessage.error(t('sessionExpired'))
  } else if (!error.response) {
    ElMessage.error(t('networkError'))
  } else {
    ElMessage.error(
      error.response.data?.description ||
      error.response.data?.message ||
      t(errorKey)
    )
  }
}

/**
 * 密码策略（服务端 /api/v1/system/passwordPolicy/query 返回的正则表达式字符串）
 * 进入页面时查询一次，创建用户与重置密码的密码校验共用
 */
const passwordPolicy = ref('')

/**
 * 从密码策略正则中提取可读的规则提示
 * 支持 \S{n,m} / \S{n,} / \S{n} / .{n,m} 等量词写法；
 * 策略为空或无法解析时返回空串，回退默认规则
 */
const passwordPolicyMessage = computed(() => {
  const policy = passwordPolicy.value
  if (!policy) return ''

  const parts = []

  // 必含字符类型：对应正则中的 (?=.*[A-Z]) / (?=.*[a-z]) / (?=.*\d) / (?=.*[^A-Za-z0-9]) 断言
  if (policy.includes('(?=.*[A-Z])')) {
    parts.push(t('passwordPolicyRequireUpper'))
  }
  if (policy.includes('(?=.*[a-z])')) {
    parts.push(t('passwordPolicyRequireLower'))
  }
  if (policy.includes('(?=.*\\d)')) {
    parts.push(t('passwordPolicyRequireDigit'))
  }
  if (policy.includes('(?=.*[^A-Za-z0-9])')) {
    parts.push(t('passwordPolicyRequireSpecial'))
  }

  // 长度限制：\S{n,m} / \S{n,} / \S{n} / .{n,m} 等量词写法
  const quantifier = policy.match(/\\S\{(\d+)(?:,(\d*))?\}/) || policy.match(/\.\{(\d+)(?:,(\d*))?\}/)
  if (quantifier) {
    const min = quantifier[1]
    const max = quantifier[2]
    if (max) {
      parts.push(t('passwordPolicyLength', { min, max }))
    } else if (policy.includes(',')) {
      parts.push(t('passwordPolicyMinLength', { min }))
    } else {
      parts.push(t('passwordPolicyExactLength', { min }))
    }
  }

  // 不允许空白字符：\S
  if (policy.includes('\\S')) {
    parts.push(t('noWhitespace'))
  }

  return parts.join('，')
})

/**
 * 密码策略校验
 * 校验失败时的提示与 passwordPolicyMessage 保持一致；
 * passwordPolicy 为空或正则非法时跳过，回退到默认长度规则
 */
const validatePasswordPolicy = (rule, value, callback) => {
  if (!value) {
    callback()
    return
  }
  const policy = passwordPolicy.value
  if (policy) {
    try {
      if (!new RegExp(policy).test(value)) {
        callback(new Error(passwordPolicyMessage.value || t('passwordPolicyMismatch')))
        return
      }
    } catch (e) {
      outputLogs('at ContentUserManagement.vue', `密码策略正则解析失败: ${policy}`)
    }
  }
  callback()
}

// ==================== 用户详情操作 - 创建用户 ====================

/**
 * 创建用户对话框显示状态
 */
const createUser = ref(false)

/**
 * 创建用户表单引用
 */
const createUserFormRef = ref(null)

/**
 * 提交状态
 */
const submitting = ref(false)

/**
 * 创建用户表单数据
 */
const createUserform = ref({
  accountName: '',
  password: '',
  confirmPassword: '',
  realName: '',
  gender: '未知',
  deptId: '',
  employee_id: '',
  position: '',
  email: '',
  phone: '',
  birthday: ''
})

/**
 * 创建用户表单验证规则
 * 邮箱改为非必填，但如果填写了则验证格式
 * 密码同时受服务端密码策略（正则）约束
 */
const createUserRules = computed(() => ({
  accountName: [
    { required: true, message: t('accountNamePlaceholder'), trigger: 'blur' },
    { min: 3, max: 20, message: t('accountNameLength'), trigger: 'blur' }
  ],
  password: [
    { required: true, message: t('accountPasswordRequired'), trigger: 'blur' },
    // 获取到密码策略后以策略为准，校验提示与输入框下方提示保持一致；否则回退默认长度规则
    ...(passwordPolicy.value
      ? [{ validator: validatePasswordPolicy, trigger: 'blur' }]
      : [{ min: 6, max: 20, message: t('passwordLength'), trigger: 'blur' }])
  ],
  confirmPassword: [
    { required: true, message: t('confirmPasswordPlaceholder'), trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== createUserform.value.password) {
          callback(new Error(t('passwordMismatch')))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  realName: [
    { required: true, message: t('realNamePlaceholder'), trigger: 'blur' }
  ],
  gender: [
    { required: true, message: t('genderRequired'), trigger: 'change' }
  ],
  // 邮箱非必填，填写后校验格式
  email: [
    { type: 'email', message: t('emailInvalid'), trigger: 'blur' }
  ],
  // 手机号非必填，填写后校验格式
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: t('phoneInvalid'), trigger: 'blur' }
  ],
  deptId: [
    { required: true, message: t('departmentPlaceholder'), trigger: 'change' },
    {
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error(t('departmentPlaceholder')))
          return
        }
        const allOrgIds = getAllOrgIds(orgTreeData.value)
        if (!allOrgIds.includes(String(value))) {
          callback(new Error(t('departmentNotExist')))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}))

/**
 * 处理部门选择
 * @param {Object} data - 选中的部门节点数据对象
 */
const handleOrgSelect = (data) => {
  if (!data) {
    createUserform.value.deptId = ''
    return
  }

  const deptId = data.id ?? data.org_code ?? ''
  createUserform.value.deptId = String(deptId)
  outputLogs(
    'at ContentUserManagement.vue',
    `选择部门: ${data.org_name} (deptId=${createUserform.value.deptId})`
  )
}

/**
 * 打开创建用户对话框
 */
const openCreateUserDialogBox = () => {
  createUserform.value = {
    accountName: '',
    password: '',
    confirmPassword: '',
    realName: '',
    gender: '未知',
    deptId: '',
    employee_id: '',
    position: '',
    email: '',
    phone: '',
    birthday: ''
  }
  if (createUserFormRef.value) {
    createUserFormRef.value.clearValidate()
  }
  outputLogs('at ContentUserManagement.vue','打开创建用户对话框：')
  createUser.value = true
  ElMessage.info(t('openCreateUserDialog'))
}

/**
 * 发送创建用户请求
 * 校验账户名称是否已存在
 */
const sendCreateUserRequest = async () => {
  if (submitting.value || !createUserFormRef.value) return

  try {
    await createUserFormRef.value.validate()
  } catch {
    ElMessage.warning(t('completeForm'))
    return
  }

  const username = createUserform.value.accountName.trim()
  const allAccounts = rawUserData.value.map(user => user.accountName)
  if (allAccounts.includes(username)) {
    ElMessage.warning(t('accountExists'))
    return
  }

  const deptId = String(createUserform.value.deptId ?? '')
  const allOrgIds = getAllOrgIds(orgTreeData.value)
  if (!deptId || !allOrgIds.includes(deptId)) {
    ElMessage.error(t('departmentNotExist'))
    return
  }

  const payload = {
    username,
    password: createUserform.value.password,
    deptId,
    email: createUserform.value.email.trim(),
    phone: createUserform.value.phone.trim(),
    realName: createUserform.value.realName.trim(),
    gender: createUserform.value.gender,
    birthday: createUserform.value.birthday || '',
    employeeId: createUserform.value.employee_id.trim(),
    position: createUserform.value.position.trim()
  }

  outputLogs('at ContentUserManagement.vue', '发起创建用户请求')
  outputLogs(
    'at ContentUserManagement.vue',
    `请求参数: ${JSON.stringify({ ...payload, password: '******' })}`
  )

  submitting.value = true
  try {
    const response = await createUserApi(payload)

    outputLogs('at ContentUserManagement.vue', '获取创建用户响应')
    outputLogs('at ContentUserManagement.vue', `响应数据: ${JSON.stringify(response.data)}`)

    if (response.data.code !== 200) {
      ElMessage.error(response.data.description || t('createFailed'))
      return
    }

    ElMessage.success(response.data.description || t('createSuccess'))
    createUser.value = false

    // 创建成功后刷新用户列表；刷新失败不影响已经完成的创建操作
    await refreshUserList()
  } catch (error) {
    handleRequestError(error, 'createFailedRetry')
  } finally {
    submitting.value = false
  }
}

// ==================== 用户详情操作 - 修改用户 ====================

/**
 * 修改用户对话框显示状态
 */
const modifyUser = ref(false)

/**
 * 修改用户表单引用
 */
const modifyUserFormRef = ref(null)

/**
 * 修改用户提交状态
 */
const modifySubmitting = ref(false)

/**
 * 修改用户表单数据
 */
const modifyUserform = ref({
  id: '',
  userName: '',
  accountName: '',
  realName: '',
  gender: '未知',
  orgName: '',
  deptName: '',
  deptId: '',
  employee_id: '',
  position: '',
  email: '',
  phone: '',
  birthday: ''
})

/**
 * 修改用户表单验证规则
 */
const modifyUserRules = computed(() => ({
  accountName: [
    { required: true, message: t('accountNamePlaceholder'), trigger: 'blur' },
    { min: 3, max: 20, message: t('accountNameLength'), trigger: 'blur' }
  ],
  realName: [
    { required: true, message: t('realNamePlaceholder'), trigger: 'blur' }
  ],
  gender: [
    { required: true, message: t('genderRequired'), trigger: 'change' }
  ],
  // 邮箱非必填，填写后校验格式
  email: [
    { type: 'email', message: t('emailInvalid'), trigger: 'blur' }
  ],
  // 手机号非必填，填写后校验格式
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: t('phoneInvalid'), trigger: 'blur' }
  ],
  orgName: [
    { required: true, message: t('departmentPlaceholder'), trigger: 'change' },
    {
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error(t('departmentPlaceholder')))
          return
        }
        const allOrgNames = getAllOrgNames(orgTreeData.value)
        if (!allOrgNames.includes(value)) {
          callback(new Error(t('departmentNotExist')))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}))

/**
 * 处理修改用户对话框中的部门选择
 * @param {Object} data - 选中的部门节点数据对象
 */
const handleModifyOrgSelect = (data) => {
  if (!data) {
    modifyUserform.value.orgName = ''
    modifyUserform.value.deptId = ''
    return
  }

  const deptId = data.id ?? data.org_code ?? ''
  modifyUserform.value.orgName = data.org_name
  modifyUserform.value.deptId = String(deptId)
  outputLogs(
    'at ContentUserManagement.vue',
    `修改用户-选择部门: ${data.org_name} (deptId=${modifyUserform.value.deptId})`
  )
}

// ========== 用户详情操作 - 查看详情 ==========

/**
 * 用户详情弹窗显示状态与加载状态
 */
const userDetailVisible = ref(false)
const userDetailLoading = ref(false)

/**
 * 用户详情表单数据（全部只读展示）
 */
const userDetailForm = ref({
  accountName: '',
  realName: '',
  gender: '未知',
  birthday: '',
  employee_id: '',
  phone: '',
  email: '',
  deptName: '',
  position: ''
})

/**
 * 显示用户详情
 * 请求 /api/v1/user/detail 获取最新数据，弹窗只读展示
 * @param {Object} row - 表格行数据
 */
const handleShowUserDetail = async (row) => {
  if (!row || !row.accountName) return

  outputLogs('at ContentUserManagement.vue', `点击查看用户详情: (accountName = ${row.accountName})`)

  userDetailLoading.value = true
  userDetailVisible.value = true
  try {
    const response = await getUserDetail(row.id )

    if (response.data.code !== 200) {
      ElMessage.error(response.data.message || response.data.description || t('fetchUserDetailFailed'))
      userDetailVisible.value = false
      return
    }

    const userDetail = response.data.datas
    userDetailForm.value = {
      accountName: userDetail.username || row.accountName || '',
      realName: userDetail.realName || '',
      gender: userDetail.gender || '未知',
      birthday: userDetail.birthday || '',
      employee_id: userDetail.employeeId || '',
      phone: userDetail.phone || '',
      email: userDetail.email || '',
      deptName: userDetail.deptName || '',
      position: userDetail.position || ''
    }

    outputLogs('at ContentUserManagement.vue', `获取用户详情成功: ${JSON.stringify(userDetail)}`)
  } catch (error) {
    outputLogs('at ContentUserManagement.vue', `获取用户详情失败: ${error.message}`)
    handleRequestError(error, 'fetchUserDetailFailedRetry')
    userDetailVisible.value = false
  } finally {
    userDetailLoading.value = false
  }
}

/**
 * 修改用户信息
 * 打开修改用户对话框并填充选中用户的数据
 */
const openModifyUserDialogBox = async () => {
  if (!validateSelection(1, 1)) return

  const selectedUser = selectedRows.value[0]
  const accountName = selectedUser.accountName

  outputLogs('at ContentUserManagement.vue', `准备修改账户信息: (accountName = ${accountName})`)

  // 创建 Loading 实例
  let loadingInstance = null
  outputLogs('at ContentUserManagement.vue', `发起请求，获取用户详情: (accountName = ${accountName})`)
  try {
    // 显示 Loading 加载动画
    loadingInstance = ElLoading.service({
      lock: true,
      text: t('fetchUserDetailLoading'),
      background: 'rgba(0, 0, 0, 0.7)',
    })

    // 调用接口获取用户详情
    const response = await getUserDetail(selectedUser.id )

    // 关闭 Loading
    loadingInstance.close()

    // 检查响应状态
    if (response.data.code === 200) {

      const userDetail = response.data.datas
      // 填充表单数据
      modifyUserform.value = {
        id: userDetail.id ?? selectedUser.id ?? '',
        userName: userDetail.username || '',
        accountName: userDetail.username || '',
        realName: userDetail.realName || '',
        gender: userDetail.gender || '未知',
        orgName: userDetail.deptName || '',
        deptName: userDetail.deptName || '',
        deptId: userDetail.deptId !== null && userDetail.deptId !== undefined && userDetail.deptId !== ''
          ? String(userDetail.deptId)
          : (findOrgIdByName(orgTreeData.value, userDetail.deptName || '') ?? ''),
        employee_id: userDetail.employeeId || '',
        position: userDetail.position || '',
        email: userDetail.email || '',
        phone: userDetail.phone || '',
        birthday: userDetail.birthday || ''
      }

      // 清除表单验证状态
      if (modifyUserFormRef.value) {
        modifyUserFormRef.value.clearValidate()
      }

      // 打开对话框
      modifyUser.value = true
      ElMessage.info(t('prepareModifyAccount', { account: accountName }))

      outputLogs('at ContentUserManagement.vue', `获取用户详情成功: ${JSON.stringify(userDetail)}`)
    } else {
      ElMessage.error(response.data.message || t('fetchUserDetailFailed'))
      outputLogs("at ContentUserManagement.vue",t('fetchUserDetailFailed'))
    }
  } catch (error) {
    // 关闭 Loading（如果还在显示）
    if (loadingInstance) {
      loadingInstance.close()
    }

    outputLogs("at ContentUserManagement.vue", `获取用户详情失败: ${error.message}`)
    handleRequestError(error, 'fetchUserDetailFailedRetry')
  }
}

/**
 * 发送修改用户请求
 */
const sendModifyUserRequest = async () => {
  if (modifySubmitting.value || !modifyUserFormRef.value) return

  try {
    await modifyUserFormRef.value.validate()
  } catch {
    ElMessage.warning(t('completeForm'))
    return
  }

  // 校验部门名称，并取得最终提交的部门 ID
  const allOrgNames = getAllOrgNames(orgTreeData.value)
  if (!allOrgNames.includes(modifyUserform.value.orgName)) {
    ElMessage.error(t('departmentNotExist'))
    return
  }
  // 与最终选择的部门保持同步
  modifyUserform.value.deptName = modifyUserform.value.orgName

  const resolvedDeptId = modifyUserform.value.deptId ||
    findOrgIdByName(orgTreeData.value, modifyUserform.value.orgName)
  const deptId = resolvedDeptId === null || resolvedDeptId === undefined
    ? ''
    : String(resolvedDeptId)

  if (!deptId || !getAllOrgIds(orgTreeData.value).includes(deptId)) {
    ElMessage.error(t('selectedDepartmentIdError'))
    return
  }

  const payload = {
    id: modifyUserform.value.id,
    email: modifyUserform.value.email.trim(),
    phone: modifyUserform.value.phone.trim(),
    realName: modifyUserform.value.realName.trim(),
    gender: modifyUserform.value.gender,
    birthday: modifyUserform.value.birthday || '',
    employeeId: modifyUserform.value.employee_id.trim(),
    position: modifyUserform.value.position.trim(),
    deptId,
    deptName: modifyUserform.value.deptName
  }

  modifySubmitting.value = true
  outputLogs('at ContentUserManagement.vue', '发起修改用户请求')
  outputLogs('at ContentUserManagement.vue', `请求参数: ${JSON.stringify(payload)}`)

  try {
    const response = await updateUserDetail(payload)

    outputLogs('at ContentUserManagement.vue', '获取修改用户响应')
    outputLogs('at ContentUserManagement.vue', `响应数据: ${JSON.stringify(response.data)}`)

    if (response.data.code !== 200) {
      ElMessage.error(response.data.description || response.data.message || t('modifyFailed'))
      return
    }

    ElMessage.success(response.data.description || t('modifySuccess'))
    modifyUser.value = false
    selectedRows.value = []

    // 修改成功后刷新用户列表；刷新失败不影响已经完成的修改操作
    await refreshUserList()
  } catch (error) {
    handleRequestError(error, 'modifyFailedRetry')
  } finally {
    modifySubmitting.value = false
  }
}

// ==================== 用户详情操作 - 启用账户 ====================

/**
 * 启用账户
 */
const handleEnable = async () => {
  if (!validateSelection(1)) return

  const selected = [...selectedRows.value]
  const accounts = selected.map(row => row.accountName)
  outputLogs('at ContentUserManagement.vue', `点击【启用】按钮，选中账户: [${accounts.join(', ')}]`)

  try {
    for (const row of selected) {
      const response = await enableUser(row.id)
      if (response.data.code !== 200) {
        ElMessage.error(t('enableAccountFailed', { account: row.accountName, reason: response.data.description || t('operationFailed') }))
        return
      }
    }
    ElMessage.success(t('enableSuccess'))
    selectedRows.value = []
    await refreshUserList()
  } catch (error) {
    handleRequestError(error, 'enableFailedRetry')
  }
}

// ==================== 用户详情操作 - 禁用账户 ====================

/**
 * 禁用账户
 */
const handleDisable = async () => {
  if (!validateSelection(1)) return

  if (hasRootUserSelected.value) {
    ElMessage.warning(t('rootDisableForbidden'))
    return
  }

  const selected = [...selectedRows.value]
  const accounts = selected.map(row => row.accountName)
  outputLogs('at ContentUserManagement.vue', `点击【禁用】按钮，选中账户: [${accounts.join(', ')}]`)

  try {
    for (const row of selected) {
      const response = await disableUser(row.id)
      if (response.data.code !== 200) {
        ElMessage.error(t('disableAccountFailed', { account: row.accountName, reason: response.data.description || t('operationFailed') }))
        return
      }
    }
    ElMessage.success(t('disableSuccess'))
    selectedRows.value = []
    await refreshUserList()
  } catch (error) {
    handleRequestError(error, 'disableFailedRetry')
  }
}

// ==================== 用户详情操作 - 解锁账户 ====================

/**
 * 解锁账户
 */
const handleUnlock = async () => {
  if (!validateSelection(1)) return

  const selected = [...selectedRows.value]
  const accounts = selected.map(row => row.accountName)
  outputLogs('at ContentUserManagement.vue', `点击【解锁】按钮，选中账户: [${accounts.join(', ')}]`)

  try {
    for (const row of selected) {
      const response = await unlockUser(row.id)
      if (response.data.code !== 200) {
        ElMessage.error(t('unlockAccountFailed', { account: row.accountName, reason: response.data.description || t('operationFailed') }))
        return
      }
    }
    ElMessage.success(t('unlockSuccess'))
    selectedRows.value = []
    await refreshUserList()
  } catch (error) {
    handleRequestError(error, 'unlockFailedRetry')
  }
}

// ==================== 用户详情操作 - 重置密码 ====================

/**
 * 重置密码对话框显示状态
 */
const resetPwd = ref(false)

/**
 * 重置密码表单引用
 */
const resetPwdFormRef = ref(null)

/**
 * 重置密码提交状态
 */
const resetPwdSubmitting = ref(false)

/**
 * 重置密码表单数据
 */
const resetPwdform = ref({
  id: '',
  accountName: '',
  password: '',
  confirmPassword: ''
})

/**
 * 重置密码表单验证规则
 * 密码同时受服务端密码策略（正则）约束
 */
const resetPwdRules = computed(() => ({
  password: [
    { required: true, message: t('newPasswordPlaceholder'), trigger: 'blur' },
    // 获取到密码策略后以策略为准，校验提示与创建用户界面保持一致；否则回退默认长度规则
    ...(passwordPolicy.value
      ? [{ validator: validatePasswordPolicy, trigger: 'blur' }]
      : [{ min: 6, max: 20, message: t('passwordLength'), trigger: 'blur' }])
  ],
  confirmPassword: [
    { required: true, message: t('confirmNewPasswordPlaceholder'), trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== resetPwdform.value.password) {
          callback(new Error(t('passwordMismatch')))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}))

/**
 * 打开重置密码对话框
 * 仅支持单选：一次只重置一个账户的密码
 */
const handleResetPassword = () => {
  if (!validateSelection(1, 1)) return

  const selectedUser = selectedRows.value[0]

  resetPwdform.value = {
    id: selectedUser.id ?? '',
    accountName: selectedUser.accountName,
    password: '',
    confirmPassword: ''
  }

  if (resetPwdFormRef.value) {
    resetPwdFormRef.value.clearValidate()
  }

  outputLogs(
    'at ContentUserManagement.vue',
    `打开重置密码对话框：accountName=${selectedUser.accountName}`
  )
  resetPwd.value = true
}

/**
 * 发送重置密码请求
 * 请求体：{ id: 用户 ID, password: 新密码 }
 */
const sendResetPasswordRequest = async () => {
  if (resetPwdSubmitting.value || !resetPwdFormRef.value) return

  try {
    await resetPwdFormRef.value.validate()
  } catch {
    ElMessage.warning(t('completeForm'))
    return
  }

  const newPassword = resetPwdform.value.password

  outputLogs(
    'at ContentUserManagement.vue',
    `发起重置密码请求：${JSON.stringify({ id: resetPwdform.value.id, password: '******' })}`
  )

  resetPwdSubmitting.value = true
  try {
    const response = await resetPassword(resetPwdform.value.id, resetPwdform.value.accountName, newPassword)

    outputLogs(
      'at ContentUserManagement.vue',
      `重置密码响应：${JSON.stringify(response.data)}`
    )

    if (response.data.code !== 200) {
      ElMessage.error(response.data.description || t('resetPasswordFailed'))
      return
    }

    ElMessage.success(response.data.description || t('operationSuccess'))
    resetPwd.value = false
    selectedRows.value = []
  } catch (error) {
    handleRequestError(error, 'resetPasswordFailedRetry')
  } finally {
    resetPwdSubmitting.value = false
  }
}

// ==================== 用户详情操作 - 删除账户 ====================

/**
 * 删除账户
 */
const handleDelete = () => {
  if (!validateSelection(1)) return

  if (hasRootUserSelected.value) {
    ElMessage.warning(t('rootDeleteForbidden'))
    return
  }

  const selected = [...selectedRows.value]
  const accounts = selected.map(row => row.accountName)
  outputLogs('at ContentUserManagement.vue', `点击【删除】按钮，选中账户: [${accounts.join(', ')}]`)

  ElMessageBox.confirm(
    t('confirmDeleteAccounts', { accounts: accounts.join('\n') }),
    t('confirmDelete'),
    {
      confirmButtonText: t('confirm'),
      cancelButtonText: t('cancel'),
      type: 'warning',
      customClass: ['group-message-box', use_Theme.theme ? 'is-light' : 'is-dark']
    }
  ).then(async () => {
    outputLogs('at ContentUserManagement.vue', `确认删除账户: [${accounts.join(', ')}]`)
    try {
      for (const row of selected) {
        const response = await deleteUser(row.id)
        if (response.data.code !== 200) {
          ElMessage.error(t('deleteAccountFailed', { account: row.accountName, reason: response.data.description || t('operationFailed') }))
          return
        }
      }
      ElMessage.success(t('deleteSuccess'))
      selectedRows.value = []
      await refreshUserList()
    } catch (error) {
      handleRequestError(error, 'deleteFailedRetry')
    }
  }).catch(() => {
    outputLogs('at ContentUserManagement.vue', '取消删除')
  })
}


/**
 * ============================================================
 * 第三部分：数据初始化部分
 * ============================================================
 * 包含页面初始化时获取组织树数据、用户列表数据和密码策略的方法
 */

/**
 * 初始化页面数据
 * 页面加载完成后执行，获取组织树数据、用户列表数据和密码策略
 */
onMounted(async () => {
  // 创建 Loading 实例
  let loadingInstance = null

  try {
    // 显示页面加载 Loading
    loadingInstance = ElLoading.service({
      lock: true,
      text: t('pageDataLoading'),
      background: 'rgba(0, 0, 0, 0.7)',
    })

    outputLogs('at ContentUserManagement.vue', '1、开始初始化页面数据')

    // 获取组织结构数据
    outputLogs('at ContentUserManagement.vue', '2、开始获取组织结构数据')
    const orgTreeDatas = await getOrgTree()
    orgTreeData.value = sortOrgTree(orgTreeDatas.data.datas || [])
    console.log('组织结构数据:', orgTreeData.value)
    outputLogs('at ContentUserManagement.vue', '3、组织结构数据获取成功')

    // 获取密码策略
    outputLogs('at ContentUserManagement.vue', '4、开始获取密码策略')
    try {
      const policyResponse = await getPasswordPolicy()
      if (policyResponse.data.code === 200 && policyResponse.data.datas) {
        passwordPolicy.value = String(policyResponse.data.datas)
        outputLogs('at ContentUserManagement.vue', `密码策略: ${passwordPolicy.value}`)
      } else {
        outputLogs('at ContentUserManagement.vue', '密码策略为空或查询失败，使用默认密码规则')
      }
    } catch (policyError) {
      outputLogs('at ContentUserManagement.vue', `获取密码策略失败: ${policyError.message}`)
      ElMessage.warning(t('fetchPasswordPolicyFailed'))
    }

    // 获取用户列表数据
    outputLogs('at ContentUserManagement.vue', '5、开始获取用户列表数据')
    await refreshUserList()
    outputLogs('at ContentUserManagement.vue', '6、页面数据初始化完成')

    // 关闭 Loading
    loadingInstance.close()
  } catch (error) {
    // 关闭 Loading
    if (loadingInstance) {
      loadingInstance.close()
    }

    outputLogs('at ContentUserManagement.vue', `初始化页面数据失败: ${error.message}`)
    handleRequestError(error, 'unknownError')
  }
})
</script>

<style scoped>
/* ========== 主题变量：与登录页 Login.vue 同一套色板 ==========
   深色 = Harbor 深蓝（默认），浅色 = 纯白底 + 蓝色点缀 */
.user-management {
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

  /* Element Plus 主色整体替换：按钮/分页/复选框/输入框等全部跟随主题 */
  --el-color-primary: #337ec2;
  --el-color-primary-dark-2: #2c6eae;
  --el-color-primary-light-3: #4b97d6;
  --el-color-primary-light-5: #6fa8d8;
  --el-color-primary-light-7: #93bde3;
  --el-color-primary-light-8: #a8c9e8;
  --el-color-primary-light-9: #d6e5f2;

  /* 查询输入框配色（筛选栏显式规则使用） */
  --input-bg: rgba(255, 255, 255, 0.06);
  --input-border: rgba(147, 167, 180, 0.35);

  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: var(--page-bg);
  box-sizing: border-box;
  width: 100%;
  transition: background-color 0.3s;
}

.user-management.is-light {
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

  --input-bg: #ffffff;
  --input-border: #dcdfe6;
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

/* ========== 右侧面板 ========== */
.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

.right-panel .panel-header {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 10px 12px;
  border-bottom: 1px solid var(--border);
  background-color: var(--header-bg);
  flex-shrink: 0;
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s;
}

.right-panel .panel-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
}

/* ========== 操作按钮区域 ========== */
.action-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background-color: var(--panel-bg);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s;
}

.action-bar .el-button {
  border-radius: 0;
  padding: 0 10px;
  height: 28px;
}

/* ========== 筛选栏 ========== */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background-color: var(--panel-bg);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  box-sizing: border-box;
  flex-wrap: wrap;
  transition: background-color 0.3s, border-color 0.3s;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-item {
  gap: 6px;
}

.filter-label {
  font-size: 13px;
  color: var(--muted);
  white-space: nowrap;
}

/* 查询输入框：显式指定底色/边框/文字，变量驱动，深浅都受控 */
.filter-bar :deep(.el-input__wrapper) {
  background-color: var(--input-bg);
  box-shadow: 0 0 0 1px var(--input-border) inset;
  border-radius: 4px;
}

.filter-bar :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px var(--accent) inset;
}

.filter-bar :deep(.el-input__inner) {
  color: var(--text);
}

.filter-bar :deep(.el-input__inner::placeholder) {
  color: var(--muted);
}

/* ========== 表格区域（自适应关键） ========== */
.table-area {
  flex: 1;
  overflow: hidden;
  box-sizing: border-box;
  width: 100%;
  background-color: var(--panel-bg);
}

/* el-table 颜色整体接管：变量 + 显式规则双保险，深色下不再是白底黑字 */
.table-area :deep(.el-table) {
  /* 边框线 + 斑马行底色（EP 条纹行消费的是 --el-fill-color-lighter，须不透明） */
  --el-table-border-color: var(--border);
  --el-fill-color-lighter: var(--row-alt-bg);

  background-color: var(--panel-bg);
  border-radius: 0;
  width: 100% !important;
  transition: background-color 0.3s;
}

/* 表头单元格：el 默认底色写死，必须显式覆盖 */
.table-area :deep(.el-table__header-wrapper th.el-table__cell) {
  background-color: var(--header-bg) !important;
  color: var(--text);
  font-weight: 600;
  height: 38px;
  padding: 0;
}

/* 表格各层容器底色（内层 wrapper 默认白色） */
.table-area :deep(.el-table__inner-wrapper),
.table-area :deep(.el-table__header-wrapper),
.table-area :deep(.el-table__body-wrapper) {
  background-color: var(--panel-bg);
}

/* 数据行单元格底色 */
.table-area :deep(.el-table__body tr.el-table__row td.el-table__cell) {
  background-color: var(--panel-bg);
  color: var(--text);
}

/* 斑马行：EP 条纹实现各版本不一（写死 #FAFAFA / 变量 / nth-child），
   用 > td 子选择器 + !important 确保压过 el 默认规则 */
.table-area :deep(.el-table__body tr.el-table__row--striped > td.el-table__cell),
.table-area :deep(.el-table__body tr:nth-child(even) > td.el-table__cell) {
  background-color: var(--row-alt-bg) !important;
}

/* 行悬停 + 键盘高亮行 */
.table-area :deep(.el-table__body tr.hover-row td.el-table__cell),
.table-area :deep(.el-table__body tr.el-table__row:hover td.el-table__cell) {
  background-color: var(--row-alt-bg);
}

/* 点击高亮行（highlight-current-row）：基础 td 规则优先级更高，必须显式补 */
.table-area :deep(.el-table__body tr.current-row td.el-table__cell) {
  background-color: var(--row-active-bg);
}

.table-area :deep(.el-table__row) {
  height: 40px;
}

.table-area :deep(.el-tag) {
  border-radius: 0;
}

/* 单元格内容截断 + 悬浮提示 */
.table-area :deep(.el-table__cell) {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ========== 分页栏 ========== */
.pagination-bar {
  height: 44px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 12px;
  background-color: var(--panel-bg);
  border-top: 1px solid var(--border);
  box-sizing: border-box;
  transition: background-color 0.3s, border-color 0.3s;
}

.pagination-bar :deep(.el-pagination) {
  --el-pagination-button-width: 28px;
  --el-pagination-button-height: 28px;
  --el-pagination-hover-color: var(--link);
  --el-text-color-primary: var(--text);
  --el-text-color-regular: var(--muted);
  --el-border-color: var(--border);
  --el-fill-color-blank: var(--header-bg);
  --el-disabled-bg-color: var(--header-bg);
  --el-input-bg-color: var(--header-bg);
  --el-input-border-color: var(--border);
  --el-input-hover-border-color: var(--muted);
  --el-input-focus-border-color: var(--accent);
}

/* 翻页按钮 + 页码数字底色 */
.pagination-bar :deep(.el-pagination .btn-prev),
.pagination-bar :deep(.el-pagination .btn-next),
.pagination-bar :deep(.el-pagination .el-pager li) {
  background-color: var(--header-bg);
  color: var(--text);
}

/* jumper 输入框显式接管 */
.pagination-bar :deep(.el-pagination .el-input__wrapper) {
  background-color: var(--header-bg);
  box-shadow: 0 0 0 1px var(--border) inset;
}

.pagination-bar :deep(.el-pagination .el-input__inner) {
  color: var(--text);
}

.pagination-bar :deep(.el-pagination .el-pager li.is-active) {
  color: var(--link);
}

.pagination-bar :deep(.el-pagination__total),
.pagination-bar :deep(.el-pagination__jump) {
  color: var(--muted);
}

/* ========== 树形区域 ========== */
.tree-wrapper {
  flex: 1;
  padding: 8px;
  overflow-y: auto;
  box-sizing: border-box;
}

.org-tree {
  --el-tree-node-hover-bg-color: var(--hover-bg);
  --el-tree-text-color: var(--text);
  --el-tree-expand-icon-color: var(--muted);
  background-color: transparent;
}

.org-tree :deep(.el-tree-node__content) {
  height: 32px;
  border-radius: 0;
}

.org-tree :deep(.el-tree-node__content:hover) {
  background-color: var(--hover-bg);
}

.org-tree :deep(.el-tree-node.is-current > .el-tree-node__content) {
  background-color: var(--active-bg);
  color: var(--link);
}

.tree-node-label {
  font-size: 13px;
  /* 撑满整行：让 el-tooltip 的触发区域覆盖整个节点行，而不是只有文字部分 */
  flex: 1;
  height: 32px;
  display: flex;
  align-items: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* ========== 创建/修改/重置密码对话框内部（插槽元素，scoped 生效） ========== */
.form-section {
  background: var(--dlg-bg);
  border: 1px solid var(--dlg-border);
  border-radius: 4px;
  padding: 16px;
  margin-bottom: 16px;
}

.form-section:last-child {
  margin-bottom: 0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--dlg-text);
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--dlg-border);
}

.section-title .el-icon {
  color: var(--dlg-link);
  font-size: 18px;
}

.section-content {
  padding: 0 8px;
}

.tree-select-node {
  display: flex;
  align-items: center;
  gap: 6px;
}

.tree-select-node .el-icon {
  font-size: 14px;
  color: var(--dlg-link);
}

/* 对话框底部按钮 */
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.dialog-footer .el-button {
  border-radius: 6px;
  padding: 10px 24px;
  font-weight: 500;
}

/* 密码策略提示：位于输入框下方，跟随对话框主题色 */
.field-hint {
  font-size: 12px;
  color: var(--dlg-muted);
  line-height: 1.4;
  margin-top: 4px;
}
</style>

<!-- ========== 对话框外壳：teleport 到 body，scoped 够不到，必须用全局块 ========== -->
<style>
.create-user-dialog {
  /* 深色（默认） */
  --dlg-bg: #14222e;
  --dlg-header-bg: #14222e;   /* 与对话框底色一致：标题行融入底色，仅靠边框线分隔 */
  --dlg-border: #35424e;   /* 实心边框色 = rgba(147,167,180,0.22) 在深色底上的合成色 */
  --dlg-text: #e8eef2;
  --dlg-muted: #93a7b4;
  --dlg-label: #c9d6df;
  --dlg-link: #4a9df0;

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

  /* 黑框修复：弹窗根元素 padding 区域与主题统一 */
  --el-dialog-bg-color: var(--dlg-bg);
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28);
}

.create-user-dialog.is-light {
  --dlg-bg: #ffffff;
  --dlg-header-bg: #ffffff;
  --dlg-border: #dcdfe6;
  --dlg-text: #303133;
  --dlg-muted: #909399;
  --dlg-label: #475569;
  --dlg-link: #3f7dab;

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
}

/* 头部：与对话框底色一致，仅靠边框线分隔 */
.create-user-dialog .el-dialog__header {
  background-color: var(--dlg-header-bg);
  padding: 16px 20px;
  border-bottom: 1px solid var(--dlg-border);
  margin-right: 0;
}

.create-user-dialog .el-dialog__title {
  color: var(--dlg-text);
  font-weight: 600;
  font-size: 16px;
}

.create-user-dialog .el-dialog__headerbtn {
  top: 16px;
}

.create-user-dialog .el-dialog__headerbtn .el-dialog__close {
  color: var(--dlg-muted);
}

.create-user-dialog .el-dialog__body {
  padding: 24px;
  background-color: var(--dlg-bg);
}

.create-user-dialog .el-dialog__footer {
  padding: 16px 24px;
  border-top: 1px solid var(--dlg-border);
  background-color: var(--dlg-bg);
}

.create-user-dialog .el-form-item__label {
  font-weight: 500;
  color: var(--dlg-label);
}

.create-user-dialog .el-input__wrapper {
  border-radius: 4px;
}

/* 树选择器（宽度已由模板内联 style="width: 100%" 控制） */
.create-user-dialog .el-tree-select .el-select__wrapper {
  border-radius: 4px;
}

/* ========== 组织对话框（创建子部门 / 修改组织结构）：teleport 到 body ========== */
.org-dialog {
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

  /* 黑框修复：弹窗根元素 padding 区域与主题统一 */
  --el-dialog-bg-color: var(--dlg-bg);
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28);
}

.org-dialog.is-light {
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
}

.org-dialog .el-dialog__header {
  background-color: var(--dlg-header-bg);
  border-bottom: 1px solid var(--dlg-border);
  margin-right: 0;
}

.org-dialog .el-dialog__title {
  color: var(--dlg-text);
  font-weight: 600;
}

.org-dialog .el-dialog__headerbtn .el-dialog__close {
  color: var(--dlg-muted);
}

.org-dialog .el-dialog__body {
  background-color: var(--dlg-bg);
}

.org-dialog .el-dialog__footer {
  border-top: 1px solid var(--dlg-border);
  background-color: var(--dlg-bg);
}

.org-dialog .el-form-item__label {
  color: var(--dlg-label);
}

/* ========== MessageBox 确认弹窗（删除账户）：teleport 到 body ========== */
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
