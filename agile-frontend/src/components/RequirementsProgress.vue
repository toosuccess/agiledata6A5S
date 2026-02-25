<script setup>
import { ref, onMounted, computed } from 'vue'
import api from '../utils/api'

const loading = ref(false)
const error = ref('')
const requirementsList = ref([])
const selectedRequirements = ref([])
const filteredRequirements = ref([])
const searchQuery = ref('')
const selectedStatuses = ref([])
const selectedStoryStatuses = ref([])

// 任务明细相关变量
const showTaskDetails = ref(false)
const taskDetails = ref([])
const currentAssignee = ref('')
const currentRequirementId = ref('')
const currentRequirementName = ref('')

// 计算唯一的需求列表（用于下拉选择）
const uniqueRequirements = computed(() => {
  const seen = new Set()
  return requirementsList.value.filter(item => {
    const key = `${item.requirementId}-${item.requirementName}`
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
})

// 加载数据
const loadData = async (requirementId = null) => {
  loading.value = true
  error.value = ''
  
  try {
    const data = await api.getRequirementsGanttList(requirementId)
    requirementsList.value = data
    filterRequirements()
  } catch (err) {
    console.error('加载数据失败:', err)
    error.value = '加载数据失败，请重试'
  } finally {
    loading.value = false
  }
}

// 过滤需求
const filterRequirements = () => {
  const query = searchQuery.value.toLowerCase().trim()
  
  if (!query && selectedStatuses.value.length === 0 && selectedRequirements.value.length === 0 && selectedStoryStatuses.value.length === 0) {
    filteredRequirements.value = requirementsList.value
    return
  }
  
  filteredRequirements.value = requirementsList.value.filter(item => {
    // 需求选择过滤
    const requirementMatch = selectedRequirements.value.length === 0 || 
      selectedRequirements.value.includes(item.requirementId)
    
    // 文本搜索过滤
    const textMatch = !query || (
      item.requirementName.toLowerCase().includes(query) ||
      item.assignedTo.toLowerCase().includes(query) ||
      item.executionName.toLowerCase().includes(query) ||
      item.requirementId.toString().includes(query) ||
      item.workType.toLowerCase().includes(query)
    )
    
    // 状态搜索过滤
    const statusMatch = selectedStatuses.value.length === 0 || 
      selectedStatuses.value.includes(item.requirementStatus)
    
    // 需求状态搜索过滤
    const isCompleted = item.storyStatus === '完成' || isRequirementCompleted(item.requirementId)
    let storyStatusMatch = true
    
    if (selectedStoryStatuses.value.length > 0) {
      storyStatusMatch = selectedStoryStatuses.value.some(status => {
        if (status === '完成') {
          return isCompleted
        } else if (status === '未完成') {
          return !isCompleted
        }
        return false
      })
    }
    
    return requirementMatch && textMatch && statusMatch && storyStatusMatch
  })
}

// 重置过滤
const resetSearch = () => {
  searchQuery.value = ''
  selectedStatuses.value = []
  selectedRequirements.value = []
  selectedStoryStatuses.value = []
  filterRequirements()
}

// 计算工期（天数）
const calculateDuration = (startDate, endDate) => {
  if (!startDate || !endDate) return 0
  
  const start = new Date(startDate)
  const end = new Date(endDate)
  const diffTime = Math.abs(end - start)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays + 1 // 包含开始和结束日期
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toISOString().split('T')[0].replace(/-/g, '/')
}

// 计算进度百分比
const getProgressPercentage = (progress) => {
  if (!progress) return 0
  return Math.round(progress * 100)
}

// 根据需求ID生成背景颜色
const getRowBackgroundColor = (requirementId) => {
  // 定义一组柔和的背景颜色
  const colors = [
    '#ffffff', // 白色
    '#f8f9fa', // 非常浅的灰色
    '#e9ecef', // 浅灰色
    '#dee2e6', // 中灰色
    '#e3f2fd', // 浅蓝色
    '#e8f5e8', // 浅绿色
    '#fff3e0', // 浅橙色
    '#f3e5f5'  // 浅紫色
  ]
  
  // 使用需求ID作为种子生成颜色索引
  const hash = requirementId.toString().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const colorIndex = hash % colors.length
  
  return colors[colorIndex]
}

// 检查需求下所有任务是否都已完成
const isRequirementCompleted = (requirementId) => {
  const requirementTasks = requirementsList.value.filter(task => task.requirementId === requirementId)
  return requirementTasks.length > 0 && requirementTasks.every(task => task.storyStatus === '完成')
}

// 查看任务明细
const viewTaskDetails = async (assignee, requirementId, requirementName) => {
  currentAssignee.value = assignee
  currentRequirementId.value = requirementId
  currentRequirementName.value = requirementName
  
  try {
    // 调用后端 API 查询该员工在该需求下的任务
    const tasks = await api.getTaskList(assignee, requirementId)
    taskDetails.value = tasks
  } catch (error) {
    console.error('获取任务明细失败:', error)
    taskDetails.value = []
  }
  
  showTaskDetails.value = true
}

// 关闭任务明细
const closeTaskDetails = () => {
  showTaskDetails.value = false
  taskDetails.value = []
  currentAssignee.value = ''
  currentRequirementId.value = ''
  currentRequirementName.value = ''
}

// 组件挂载时加载数据
onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="requirements-progress">
    <!-- 搜索和重置按钮 -->
    <div class="actions">
      <!-- 需求多选下拉 -->
      <el-select
        v-model="selectedRequirements"
        multiple
        filterable
        default-first-option
        placeholder="选择需求（可多选）"
        style="width: 600px; margin-right: 10px;"
        @change="filterRequirements"
      >
        <el-option
          v-for="req in uniqueRequirements"
          :key="req.requirementId"
          :label="`${req.requirementId} ${req.requirementName}`"
          :value="req.requirementId"
        />
      </el-select>
      
      <!-- 需求状态查询 -->
      <el-select
        v-model="selectedStoryStatuses"
        multiple
        placeholder="选择需求状态（可多选）"
        style="width: 200px; margin-right: 10px;"
        @change="filterRequirements"
      >
        <el-option label="完成" value="完成" />
        <el-option label="未完成" value="未完成" />
      </el-select>
      
      <!-- 状态搜索 -->
      <el-select
        v-model="selectedStatuses"
        multiple
        placeholder="选择状态（可多选）"
        style="width: 200px; margin-right: 10px;"
        @change="filterRequirements"
      >
        <el-option label="正常" value="正常" />
        <el-option label="缓慢" value="缓慢" />
        <el-option label="滞后" value="滞后" />
        <el-option label="延期" value="延期" />
      </el-select>
      
      <!-- 文本搜索 -->
      <el-input
        v-model="searchQuery"
        placeholder="搜索：负责人 / 迭代 / 任务类型 …"
        style="width: 250px; margin-right: 10px;"
        @input="filterRequirements"
      >
        <template #prefix>
          <i class="el-icon-search"></i>
        </template>
      </el-input>
      
      <el-button type="primary" @click="resetSearch">重置</el-button>
    </div>

    <!-- 错误提示 -->
    <el-alert 
      v-if="error" 
      :title="error" 
      type="error" 
      show-icon 
      style="margin-bottom: 16px;"
    />

    <!-- 数据加载中 -->
    <el-skeleton 
      v-if="loading" 
      :rows="10" 
      animated 
      style="margin-bottom: 16px;"
    />

    <!-- 数据表格 -->
    <el-card v-else class="card content-card">
      <template #header>
            <div class="card-header">
            </div>
          </template>
      <div class="table-wrap">
        <table id="tbl">
          <thead>
            <tr>
              <th class="resizable">需求</th>
              <th class="resizable">任务类型</th>
              <th class="resizable">报工工时</th>
              <th class="resizable">预估工时</th>
              <th class="resizable">负责人</th>
              <th class="resizable">计划开始日期</th>
              <th class="resizable">计划结束日期</th>
              <th class="resizable">工期</th>
              <th class="resizable">已报工进度</th>
              <th class="resizable">进度状态</th>
              <th class="resizable">需求状态</th>
              <th class="resizable">截止备注</th>
            </tr>
          </thead>

          <tbody>
            <tr v-if="filteredRequirements.length === 0">
              <td colspan="10" style="text-align: center; padding: 40px;">
                暂无数据
              </td>
            </tr>
            <tr v-for="(item, index) in filteredRequirements" :key="index" :style="{ backgroundColor: getRowBackgroundColor(item.requirementId) }">
              <td class="req">
                <span class="req-id">{{ item.requirementId }}</span>
                <span class="req-name">{{ item.requirementName }}</span>
              </td>
              <td>{{ item.workType }}</td>
              <td style="text-align:right">{{ Math.round(item.totalConsumedHours || 0) }}</td>
              <td style="text-align:right">{{ Math.round(item.totalEstimatedHours || 0) }}</td>
              <td :class="{ 'hl': item.assignedTo.includes('提测人'), 'clickable': true }" @click="viewTaskDetails(item.assignedTo, item.requirementId, item.requirementName)">{{ item.assignedTo }}</td>
              <td>{{ formatDate(item.requirementStartTime) }}</td>
              <td>{{ formatDate(item.requirementEndTime) }}</td>
              <td style="text-align:right">{{ calculateDuration(item.requirementStartTime, item.requirementEndTime) }}</td>
              <td>
                <div class="progress">
                  <span>{{ getProgressPercentage(item.progress) }}%</span>
                  <span class="bar">
                    <i :style="{ width: getProgressPercentage(item.progress) + '%' }"></i>
                  </span>
                </div>
              </td>
              <td>
                <el-tag 
                  v-if="item.requirementStatus === '延期' " 
                  type="danger"
                >
                  延期
                </el-tag>
                <el-tag 
                  v-else-if="item.requirementStatus === '滞后' " 
                  type="warning"
                >
                  滞后
                </el-tag>
                <el-tag 
                  v-else-if="item.requirementStatus === '缓慢' " 
                  type="info"
                >
                  缓慢
                </el-tag>
                <el-tag 
                  v-else 
                  type="success"
                >
                  正常
                </el-tag>
              </td>
              <td>
                <el-tag 
                  v-if="isRequirementCompleted(item.requirementId)" 
                  type="success"
                >
                  完成
                </el-tag>
                <el-tag 
                  v-else-if="item.storyStatus === '完成' " 
                  type="success"
                >
                  完成
                </el-tag>
                <el-tag 
                  v-else 
                  type="info"
                >
                  {{ item.storyStatus || '进行中' }}
                </el-tag>
              </td>
              <td class="note">
                <span v-if="item.requirementStatus === '延期'">截止日期已过</span>
                <span v-else-if="item.requirementStatus === '滞后'">进度滞后</span>
                <span v-else-if="item.requirementStatus === '缓慢'">进度缓慢</span>
                <span v-else>正常</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </el-card>
    
    <!-- 任务明细弹窗 -->
    <el-dialog
      v-model="showTaskDetails"
      :title="`${currentRequirementId} ${currentRequirementName} - ${currentAssignee} 的任务明细`"
      width="1500px"
    >
      <el-table :data="taskDetails" style="width: 100%">
        <el-table-column type="index" label="序号" width="60"></el-table-column>
        <el-table-column label="任务名称 (任务id)" min-width="250">
          <template #default="scope">
            <a :href="`https://athena-devops-zentao.digiwincloud.com.cn/task-view-${scope.row.taskId}.html`" target="_blank" style="text-decoration: underline; color: #7B68EE;">
              <span v-if="scope.row.taskId" style="font-weight: bold; margin-right: 8px;">{{ scope.row.taskId }}</span>
              <span>{{ scope.row.taskName }}</span>
            </a>
          </template>
        </el-table-column>
        <el-table-column label="需求名称(需求id)" width="200">
          <template #default="scope">
            {{ scope.row.requirementName }}
          </template>
        </el-table-column>
        <el-table-column prop="plannedStartDate" label="计划开始时间" width="120">
          <template #default="scope">
            {{ scope.row.plannedStartDate }}
          </template>
        </el-table-column>
        <el-table-column prop="plannedEndDate" label="计划结束时间" width="120">
          <template #default="scope">
            {{ scope.row.plannedEndDate }}
          </template>
        </el-table-column>
        <el-table-column prop="progressStatus" label="状态" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.progressStatus === '延期'" type="danger">延期</el-tag>
            <el-tag v-else-if="scope.row.progressStatus === '滞后'" type="warning">滞后</el-tag>
            <el-tag v-else-if="scope.row.progressStatus === '临期'" type="warning" effect="dark">临期</el-tag>
            <el-tag v-else type="success">正常</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="estimatedHours" label="预估工时" width="100" align="right">
          <template #default="scope">
            {{ scope.row.estimatedHours || 0 }}
          </template>
        </el-table-column>
        <el-table-column prop="spentHours" label="已报工时" width="100" align="right">
          <template #default="scope">
            {{ scope.row.spentHours || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="报工进度 (%)" width="120" align="right">
          <template #default="scope">
            {{ scope.row.estimatedHours && scope.row.spentHours ? Math.round((scope.row.spentHours / scope.row.estimatedHours) * 100) + '%' : '0%' }}
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeTaskDetails">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.requirements-progress {
  padding: 0;
  width: 100%;
  max-width: 100%;
  margin: 0;
  box-sizing: border-box;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  letter-spacing: 0.2px;
  color: var(--text-primary);
  font-family: var(--font-family-base);
}

.sub {
  margin-top: 6px;
  font-size: var(--font-size-sm);
  color: var(--text-tertiary);
  font-family: var(--font-family-base);
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
  margin: 16px;
  flex-shrink: 0;
}

.card {
  background: var(--bg-primary);
  border: 1px solid rgba(232, 232, 232, 0.8);
  border-radius: var(--radius-lg);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  margin-bottom: 16px;
}

.card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06);
  transform: translateY(-2px);
  border-color: rgba(255, 36, 66, 0.2);
}

.table-wrap {
  flex: 1;           /* 占满flex容器剩余空间 */
  overflow: auto;
}

table {
  border-collapse: separate;
  border-spacing: 0;
  width: 100%;
  min-width: 980px;
  color: var(--text-primary);
  background: var(--bg-primary);
  font-family: var(--font-family-base);
}

/* 隐藏滚动条但保留功能 */
.table-wrap::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.table-wrap::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.table-wrap::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.table-wrap::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 表头固定 */
thead th {
  position: sticky;            /* 表头固定 */
  top: 0;
  z-index: 2;
  background: linear-gradient(to bottom, #ffffff, #fafafa);
  color: var(--text-secondary);
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-sm);
  padding: 3.5px 12px;
  border-right: 1px solid rgba(232, 232, 232, 0.6);
  border-bottom: 2px solid rgba(232, 232, 232, 0.6);
  white-space: nowrap;
  font-family: var(--font-family-base);
}

tbody td {
  background: transparent;
  font-size: var(--font-size-sm);
  padding: 3.5px 12px;
  border-right: 1px solid rgba(232, 232, 232, 0.6);
  border-bottom: 1px solid rgba(232, 232, 232, 0.6);
  vertical-align: middle;
  font-family: var(--font-family-base);
}

/* 注释掉奇偶行不同背景的样式，以确保自定义背景色能正确显示 */
/* tbody tr:nth-child(even) td {
  background: var(--bg-tertiary);
} */

/* 需求列样式 */
td.req {
  font-weight: var(--font-weight-semibold);
  width: 220px;
  vertical-align: top;
}

td.req .req-id {
  display: inline-block;
  font-weight: var(--font-weight-bold);
  margin-right: 6px;
  color: var(--primary-color);
}

td.req .req-name {
  font-weight: var(--font-weight-semibold);
}

/* 备注列样式 */
td.note {
  color: var(--text-secondary);
}

/* 黄色高亮 */
.hl {
  background: #ffe95a !important; /* 黄色高亮 */
  font-weight: var(--font-weight-bold);
}

/* 可拖动列宽 */
th.resizable, td.resizable {
  resize: horizontal;
  overflow: auto;
}

/* 进度展示 */
.progress {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}

.bar {
  width: 92px;
  height: 8px;
  background: rgba(0, 0, 0, 0.18);
  border-radius: 999px;
  overflow: hidden;
}

.bar > i {
  display: block;
  height: 100%;
  background: var(--primary-color);
  width: 0%;
  transition: width 0.3s ease;
}

/* 提示信息 */
.hint {
  margin-top: 10px;
  font-size: var(--font-size-xs);
  color: var(--text-tertiary);
  font-family: var(--font-family-base);
}

/* 可点击单元格样式 */
td.clickable {
  cursor: pointer;
  color: #7B68EE;
  text-decoration: underline;
}

td.clickable:hover {
  color: #6A5ACD;
}

/* 卡片头部 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.card-header span {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  font-family: var(--font-family-base);
}

/* 内容卡片 */
.content-card {
  width: 100%;
  max-width: 100%;
  margin: 0 16px 16px 16px;
  box-shadow: none;
  background: var(--bg-primary);
  border: none;
  border-radius: 0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  box-sizing: border-box;
  padding: 0;
  flex: 1;
}

.content-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06);
  transform: translateY(-2px);
}

.content-card :deep(.el-card__header) {
  padding: 14px 18px;
  border-bottom: 1px solid rgba(232, 232, 232, 0.6);
  background: linear-gradient(to bottom, #ffffff, #fafafa);
  margin: 0;
}

.content-card :deep(.el-card__body) {
  padding: 0;
  height: calc(100% - 58px); /* 减去卡片头部高度 */
  display: flex;
  flex-direction: column;
}
</style>