import axios from 'axios'

// 判断是否是Electron环境
const isElectron = window.electronAPI && window.electronAPI.isElectron

// 创建axios实例
const api = axios.create({
  // 在Electron环境中直接使用后端地址，否则使用代理路径
  baseURL: isElectron ? 'http://localhost:8081/api/agile' : '/api/agile',
  timeout: 10000 // 请求超时时间
})

// 请求拦截器
api.interceptors.request.use(
  config => {
    // 可以在这里添加请求头，如token
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    console.error('响应错误:', error)
    return Promise.reject(error)
  }
)

// API接口
export default {
  // 获取人员列表（含请假状态）
  getUserList(date) {
    return api.get('/users', { params: { date } })
  },

  // 获取报工情况
  getReportInfo(reporterName, startDate, endDate) {
    return api.get('/reports', { params: { reporterName, startDate, endDate } })
  },

  // 获取任务清单
  getTaskList(assignee, requirementId) {
    return api.get('/tasks', { params: { assignee, requirementId } })
  },

  // 获取Bug列表
  getBugList(bugOwner) {
    return api.get('/bugs', { params: { bugOwner } })
  },

  // 获取需求甘特图数据
  getGanttList(assignedTo) {
    return api.get('/gantt', { params: { assignedTo } })
  },

  // 获取已分配工时
  getAssignedHours(responsiblePerson) {
    return api.get('/assigned-hours', { params: { responsiblePerson } })
  },

  // 获取过去N个工作日
  getLastWorkingDays(endDate, days) {
    return api.get('/calendar/last-working-days', { params: { endDate, days } })
  },

  // 获取所有迭代信息
  getAllSprints() {
    return api.get('/sprints')
  },

  // 手工同步数据（通过后端调用外部服务）
  syncData(executionName) {
    return api.get('/sync-data', { params: { executionName } })
  },

  // 直接同步数据（从前端直接调用外部服务）
  directSyncData(executionName) {
    // 在Electron环境中直接使用外部服务地址
    const baseUrl = isElectron ? 'http://localhost:33333/mobile/zen' : '/external-zen'
    // 直接调用外部同步服务
    return axios.get(`${baseUrl}/scheduleAgileDataWork?executionName=${encodeURIComponent(executionName)}`, {
      timeout: 30000 // 30秒超时
    })
  },

  // 获取指定日期范围内的日历数据
  getCalendarList(startDate, endDate) {
    return api.get('/calendar', { params: { startDate, endDate } })
  },

  // 获取需求甘特图列表数据
  getRequirementsGanttList(requirementId) {
    return api.get('/requirements-gantt/list', { params: { requirementId } })
  },

  // 获取需求列表
  getRequirements(assignee) {
    return api.get('/requirements', { params: { assignee } })
  },

  // 获取报工数据
  getEfforts(reportUserName, startDate, endDate) {
    return api.get('/efforts', { params: { reportUserName, startDate, endDate } })
  }
}
