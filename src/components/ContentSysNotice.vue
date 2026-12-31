<template>
  <!-- 内容区域 -->
  <div class="content-wrapper" :class="use_Theme.theme ? 'is-light' : 'is-dark'">
    <div class="content-card">
      <!-- 发布公告 -->
      <div class="notice-form">
        <div class="section-header">
          <span class="section-title">发布公告</span>
          <span class="section-hint">公告将推送给所有用户，登录页与站内均可见</span>
        </div>
        <div class="section-body">
          <el-form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-position="top"
            size="default"
            class="notice-form-fields"
          >
            <el-form-item label="公告标题" prop="title">
              <el-input
                v-model="form.title"
                placeholder="例如：系统维护通知"
                maxlength="50"
                show-word-limit
              />
            </el-form-item>
            <el-form-item label="公告内容" prop="content">
              <el-input
                v-model="form.content"
                type="textarea"
                :rows="3"
                placeholder="例如：本周六 22:00 - 24:00 系统进行维护，期间无法登录，请提前保存工作内容。"
                maxlength="200"
                show-word-limit
              />
            </el-form-item>
            <el-form-item label="公告级别">
              <el-radio-group v-model="form.level">
                <el-radio-button value="info">通知</el-radio-button>
                <el-radio-button value="warning">警告</el-radio-button>
                <el-radio-button value="danger">紧急</el-radio-button>
              </el-radio-group>
              <span class="level-hint">对应用户端横幅颜色：蓝 / 橙 / 红</span>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="publishing" @click="handlePublish">发布</el-button>
              <el-button @click="handleClear">清空</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>

      <!-- 历史公告列表 -->
      <div class="notice-list">
        <div class="section-header">
          <span class="section-title">历史公告（{{ notices.length }}）</span>
        </div>
        <div class="section-body" v-loading="listLoading">
          <el-table :data="notices" size="small" class="notice-table" empty-text="暂无公告">
            <el-table-column label="标题" min-width="140">
              <template #default="{ row }">
                <span class="notice-title">{{ row.title }}</span>
              </template>
            </el-table-column>
            <el-table-column label="内容" min-width="220">
              <template #default="{ row }">
                <el-tooltip :content="row.content" placement="top" :show-after="300">
                  <span class="notice-content">{{ row.content }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column label="级别" width="80" align="center">
              <template #default="{ row }">
                <el-tag :type="levelTagType(row.level)" size="small" effect="light">
                  {{ levelLabel(row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="90" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small" effect="plain">
                  {{ row.status === 1 ? '已发布' : '已下线' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="发布时间" width="160">
              <template #default="{ row }">
                <span class="notice-time">{{ row.publishTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="140" align="center">
              <template #default="{ row }">
                <el-button link size="small" @click="toggleStatus(row)">
                  {{ row.status === 1 ? '下线' : '上线' }}
                </el-button>
                <el-button link type="danger" size="small" @click="removeNotice(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useThemeStore } from '@/stores/themeStore'
//import request from '@/utils/request'   // TODO: 换成你项目里的 axios 实例/请求封装

const use_Theme = useThemeStore()

/* ================= 测试数据（接口未就绪前使用） ================= */
const TEST_NOTICES = [
  { id: 1, title: '系统维护通知', content: '本周六 22:00 - 24:00 系统进行维护，期间无法登录，请提前保存工作内容。', level: 'warning', status: 1, publishTime: '2026-12-06 18:30:00' },
  { id: 2, title: '版本更新公告', content: 'MirrorHub 2.4.0 已发布，新增批量导入功能，详见更新日志。', level: 'info', status: 1, publishTime: '2026-12-08 10:00:00' },
  { id: 3, title: '安全提醒', content: '检测到异常登录尝试，请所有用户尽快修改初始密码。', level: 'danger', status: 0, publishTime: '2026-12-10 09:15:00' }
]

/* ================= 状态 ================= */
const formRef = ref()
const publishing = ref(false)
const listLoading = ref(false)
const notices = ref([])

const form = reactive({
  title: '',
  content: '',
  level: 'warning'   // 默认警告（对应截图橙色横幅）
})

const rules = {
  title: [{ required: true, message: '请输入公告标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入公告内容', trigger: 'blur' }]
}

/* ================= 展示辅助 ================= */
function levelLabel(level) {
  return { info: '通知', warning: '警告', danger: '紧急' }[level] || '通知'
}

function levelTagType(level) {
  return { info: 'primary', warning: 'warning', danger: 'danger' }[level] || 'info'
}

function now() {
  const d = new Date()
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

/* ================= 数据加载 ================= */
async function loadNotices() {
  /* 接口就绪后恢复：
  listLoading.value = true
  try {
    const res = await request.get('/notices')
    if (res.code === 200) {
      notices.value = res.datas || []
    } else {
      ElMessage.error(res.message || '获取公告列表失败')
    }
  } catch (e) {
    ElMessage.error('获取公告列表失败')
  } finally {
    listLoading.value = false
  }
  */
  listLoading.value = true
  await new Promise(resolve => setTimeout(resolve, 300))  // 模拟加载延迟
  notices.value = TEST_NOTICES
  listLoading.value = false
}

/* ================= 发布 ================= */
async function handlePublish() {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  publishing.value = true
  try {
    // TODO: 换成实际接口
    // const res = await request.post('/notices', { ...form })
    notices.value.unshift({
      id: Date.now(),
      title: form.title,
      content: form.content,
      level: form.level,
      status: 1,
      publishTime: now()
    })
    ElMessage.success('公告已发布')
    handleClear()
  } catch (e) {
    ElMessage.error('发布失败')
  } finally {
    publishing.value = false
  }
}

function handleClear() {
  form.title = ''
  form.content = ''
  form.level = 'warning'
  formRef.value?.clearValidate()
}

/* ================= 上下线 / 删除 ================= */
async function toggleStatus(notice) {
  const target = notice.status === 1 ? 0 : 1
  // TODO: 换成实际接口
  // await request.put(`/notices/${notice.id}/status`, { status: target })
  notice.status = target
  ElMessage.success(target === 1 ? '已上线' : '已下线')
}

async function removeNotice(notice) {
  try {
    await ElMessageBox.confirm(`确定删除公告「${notice.title}」吗？`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }
  // TODO: 换成实际接口
  // await request.delete(`/notices/${notice.id}`)
  notices.value = notices.value.filter(n => n.id !== notice.id)
  ElMessage.success('已删除')
}

onMounted(() => {
  loadNotices()
})
</script>

<style scoped>
.content-wrapper {
  --card-bg: #14222e;           /* 登录页 --panel-bg */
  --border: rgba(147, 167, 180, 0.22);
  --text: #e8eef2;
  --muted: #93a7b4;
  --hover-bg: rgba(147, 167, 180, 0.12);
  --active-bg: rgba(64, 158, 255, 0.18);

  flex: 1;
  overflow-y: auto;
  box-sizing: border-box;
  transition: background-color 0.3s;
}

.content-wrapper.is-light {
  --card-bg: #ffffff;
  --border: #dcdfe6;            /* 登录页 --line-color */
  --text: #303133;
  --muted: #909399;
}

.content-card {
  height: 100%;
  background-color: var(--card-bg);
  border-radius: 0px;
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  transition: background-color 0.3s, border-color 0.3s;
  box-sizing: border-box;
}

/* ========== 区块通用 ========== */
.section-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}

.section-hint {
  font-size: 12px;
  color: var(--muted);
}

.section-body {
  padding: 16px 20px;
}

/* ========== 发布表单 ========== */
.notice-form {
  flex-shrink: 0;
  border-bottom: 1px solid var(--border);
}

.notice-form-fields {
  max-width: 640px;
}

.level-hint {
  margin-left: 12px;
  font-size: 12px;
  color: var(--muted);
}

/* 表单主题适配 */
.notice-form :deep(.el-form-item__label) {
  color: var(--text);
}

/* ========== 历史列表 ========== */
.notice-list {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.notice-list .section-body {
  flex: 1;
  overflow: auto;
}

.notice-title {
  color: var(--text);
  font-weight: 500;
}

.notice-content {
  display: inline-block;
  max-width: 100%;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
}

.notice-time {
  color: var(--muted);
  font-family: Consolas, Monaco, monospace;
  font-size: 12px;
}

/* 表格主题适配 */
.notice-table :deep(.el-table) {
  background-color: transparent;
}

.notice-table :deep(.el-table tr) {
  background-color: transparent;
}

.notice-table :deep(.el-table th.el-table__cell) {
  background-color: transparent;
  color: var(--muted);
  border-bottom-color: var(--border);
  font-weight: 600;
}

.notice-table :deep(.el-table td.el-table__cell) {
  background-color: transparent;
  color: var(--text);
  border-bottom-color: var(--border);
}

.notice-table :deep(.el-table__inner-wrapper::before) {
  background-color: var(--border);
}

.notice-table :deep(.el-table__body tr:hover > td.el-table__cell) {
  background-color: var(--hover-bg) !important;
}
</style>