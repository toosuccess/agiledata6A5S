<script setup>
import { ref, onMounted, watch, nextTick, computed } from 'vue'
import api from './utils/api'
// 引入Element Plus图标
import { Refresh, ArrowDown } from '@element-plus/icons-vue'

const activeUser = ref('')

// 当前选中的菜单项
const activeMenu = ref('1')

// 数据响应式变量
const reportList = ref([])
const taskList = ref([])
const bugList = ref([])
const ganttList = ref([])
const sprintList = ref([]) // 迭代列表
const requirementReportList = ref([]) // 需求报工数据
const effortList = ref([]) // 报工数据

// 团队负载展开/收起状态
const isTeamLoadExpanded = ref(false)

// 手工同步数据相关变量
const selectedSprints = ref([]) // 选中的多个迭代
const syncLoading = ref(false) // 同步按钮加载状态
const syncMessage = ref('') // 同步结果消息
const syncMessageType = ref('') // 同步结果消息类型（success/error）
const syncResults = ref([]) // 同步结果详情

const userList = ref([])

// 概览统计数据
const overviewData = ref({
  last5DaysReport: '0h/0h',
  remainingHours: '0h',
  unresolvedBugs: '0个',
  delayedTasks: '0个',
  laggingTasks: '0个',
  slowTasks: '0个',
  overdueTasks: '0个' // 临期任务数
})

// 数据加载状态
const loading = ref(false)

// 错误信息
const error = ref('')

// 进度看板相关数据
const progressBoardData = ref({
  teamOverview: {
    delayedTasks: 0,
    overdueTasks: 0,
    laggingTasks: 0,
    slowTasks: 0,
    unresolvedBugs: 0
  },
  teamDetails: []
})

// 进度看板展开/收起状态
const expandedMember = ref('')

// 当前选中的指标类型：delayed/overdue/lagging/slow/bugs
const selectedMetric = ref(null)

// 过滤后的成员数据
const filteredMembers = ref([])

// 最近5个工作日的日期
const last5WorkingDays = ref([])

// 处理汇总信息块点击事件
const handleMetricClick = (metricType) => {
  console.log('选中指标类型:', metricType)
  // 如果再次点击同一个指标，则取消选择
  if (selectedMetric.value === metricType) {
    selectedMetric.value = null
  } else {
    selectedMetric.value = metricType
  }
  
  // 应用过滤逻辑
  applyMetricFilter()
}

// 应用指标过滤逻辑
const applyMetricFilter = () => {
  console.log('应用过滤逻辑，选中指标:', selectedMetric.value)
  
  if (!selectedMetric.value) {
    // 如果没有选中指标，显示所有成员数据
    filteredMembers.value = [...progressBoardData.value.teamDetails]
    return
  }
  
  // 根据选中的指标类型过滤成员数据
  const filtered = progressBoardData.value.teamDetails.filter(member => {
    switch (selectedMetric.value) {
      case 'delayed':
        return member.delayedTasks > 0
      case 'overdue':
        return member.overdueTasks > 0
      case 'lagging':
        return member.laggingTasks > 0
      case 'slow':
        return member.slowTasks > 0
      case 'bugs':
        return member.unresolvedBugs > 0
      default:
        return true
    }
  })
  
  console.log('过滤结果:', filtered)
  filteredMembers.value = filtered
}

// 获取团队任务统计数据
const fetchTeamTaskStats = async () => {
  console.log('正在获取团队任务统计数据...')
  try {
    // 获取所有用户列表
    const users = await api.getUserList(getCurrentDate())
    
    // 过滤掉灰色标记的用户
    const activeUsers = users.filter(user => !user.isGrayedOut)
    
    // 并行获取所有用户的任务数据和bug数据
    const taskPromises = activeUsers.map(user => api.getTaskList(user.username))
    const bugPromises = activeUsers.map(user => api.getBugList(user.username))
    const [tasksResults, bugsResults] = await Promise.all([Promise.all(taskPromises), Promise.all(bugPromises)])
    
    // 计算团队整体统计数据
    let delayedTasks = 0
    let overdueTasks = 0
    let laggingTasks = 0
    let slowTasks = 0
    let unresolvedBugs = 0
    
    // 团队成员明细数据
    const teamDetails = activeUsers.map((user, index) => {
      const userTasks = tasksResults[index] || []
      const userBugs = bugsResults[index] || []
      
      // 计算用户的任务统计
      const userDelayedTasks = userTasks.filter(task => task.progressStatus === '延期').length
      const userOverdueTasks = userTasks.filter(task => task.progressStatus === '临期').length
      const userLaggingTasks = userTasks.filter(task => task.progressStatus === '滞后').length
      const userSlowTasks = userTasks.filter(task => {
        if (task.progressStatus !== '正常') return false
        const progress = task.spentHours / task.estimatedHours
        return progress < 0.3
      }).length
      const userUnresolvedBugs = userBugs.length
      
      // 累计团队统计
      delayedTasks += userDelayedTasks
      overdueTasks += userOverdueTasks
      laggingTasks += userLaggingTasks
      slowTasks += userSlowTasks
      unresolvedBugs += userUnresolvedBugs
      
      return {
        username: user.username,
        delayedTasks: userDelayedTasks,
        overdueTasks: userOverdueTasks,
        laggingTasks: userLaggingTasks,
        slowTasks: userSlowTasks,
        unresolvedBugs: userUnresolvedBugs,
        tasks: userTasks,
        bugs: userBugs
      }
    })
    
    // 更新进度看板数据
    progressBoardData.value = {
      teamOverview: {
        delayedTasks,
        overdueTasks,
        laggingTasks,
        slowTasks,
        unresolvedBugs
      },
      teamDetails
    }
    
    // 初始化过滤数据
    filteredMembers.value = [...teamDetails]
    
    return progressBoardData.value
  } catch (err) {
    console.error('获取团队任务统计数据失败:', err)
    error.value = '获取团队任务统计数据失败，请重试'
    return null
  }
}

// 切换成员明细展开/收起状态
const toggleMemberDetails = (username) => {
  if (expandedMember.value === username) {
    expandedMember.value = ''
  } else {
    expandedMember.value = username
  }
}

// 获取当前日期
const getCurrentDate = () => {
  const date = new Date()
  return date.toISOString().split('T')[0]
}

// 获取最近7天的日期范围（当前日期前7天到昨天）
const getLast7Days = () => {
  const endDate = new Date() // 今天
  endDate.setDate(endDate.getDate() - 1) // 改为昨天
  const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000) // 昨天前7天
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0]
  }
}

// 获取人员列表
const fetchUserList = () => {
  return api.getUserList(getCurrentDate())
    .then(res => {
      // 定义需要排在最后的用户列表
      const grayedOutUsers = ['冯磊', '凌翔', '吴奇', '卞静静', '殷园']
      const secondLastUser = '吴建中'
      const lastUser = '张师琲'
      const originalLastUser = '王玉明'
      
      // 对用户列表进行排序，将指定用户排在最后
      const sortedUsers = res.sort((a, b) => {
        const aIsGrayedOut = grayedOutUsers.includes(a.username)
        const bIsGrayedOut = grayedOutUsers.includes(b.username)
        const aIsSecondLast = a.username === secondLastUser
        const bIsSecondLast = b.username === secondLastUser
        const aIsLast = a.username === lastUser
        const bIsLast = b.username === lastUser
        const aIsOriginalLast = a.username === originalLastUser
        const bIsOriginalLast = b.username === originalLastUser
        
        // 普通用户在前，灰色用户次之，王玉明在倒数第三，张师琲在倒数第二，吴建中在最后
        if (aIsSecondLast) {
          return 1 // a是吴建中，排在最后
        } else if (bIsSecondLast) {
          return -1 // b是吴建中，a排在前面
        } else if (aIsLast) {
          return 1 // a是张师琲，排在倒数第二
        } else if (bIsLast) {
          return -1 // b是张师琲，a排在前面
        } else if (aIsOriginalLast) {
          return 1 // a是王玉明，排在倒数第三
        } else if (bIsOriginalLast) {
          return -1 // b是王玉明，a排在前面
        } else if (aIsGrayedOut && !bIsGrayedOut) {
          return 1 // a是灰色用户，排在普通用户后面
        } else if (!aIsGrayedOut && bIsGrayedOut) {
          return -1 // b是灰色用户，a排在前面
        } else {
          return 0 // 保持原顺序
        }
      })
      
      // 为指定用户添加灰色标记
      const processedUsers = sortedUsers.map(user => ({
        ...user,
        isGrayedOut: grayedOutUsers.includes(user.username) || user.username === secondLastUser || user.username === lastUser || user.username === originalLastUser
      }))
      
      userList.value = processedUsers
      
      // 只有在首次加载且activeUser为空时，才设置默认用户
      if (processedUsers.length > 0 && !activeUser.value) {
        activeUser.value = processedUsers[0].username
      }
      
      return processedUsers
    })
    .catch(err => {
      console.error('获取人员列表失败:', err)
      return []
    })
}

// 报工查询日期范围
const reportQuery = ref({
  startDate: '',
  endDate: ''
})

// 初始化报工查询日期范围（最近五个工作日）
const initReportQuery = async () => {
  try {
    const today = new Date().toISOString().split('T')[0]
    // 获取最近五个工作日
    const last5WorkingDays = await api.getLastWorkingDays(today, 5)
    console.log('最近五个工作日:', last5WorkingDays)
    
    if (last5WorkingDays && last5WorkingDays.length >= 5) {
      // 排序确保日期从早到晚
      const sortedDays = last5WorkingDays.sort()
      reportQuery.value.startDate = sortedDays[0]
      reportQuery.value.endDate = sortedDays[4]
    } else {
      // 降级方案：如果API调用失败或返回数据不足，使用最近5天
      console.log('API返回数据不足，使用降级方案')
      const endDate = new Date()
      endDate.setDate(endDate.getDate() - 1) // 昨天
      const startDate = new Date(endDate)
      startDate.setDate(startDate.getDate() - 4) // 前四天
      
      reportQuery.value.startDate = startDate.toISOString().split('T')[0]
      reportQuery.value.endDate = endDate.toISOString().split('T')[0]
    }
  } catch (error) {
    console.error('获取最近五个工作日失败:', error)
    // 降级方案：使用最近5天
    const endDate = new Date()
    endDate.setDate(endDate.getDate() - 1) // 昨天
    const startDate = new Date(endDate)
    startDate.setDate(startDate.getDate() - 4) // 前四天
    
    reportQuery.value.startDate = startDate.toISOString().split('T')[0]
    reportQuery.value.endDate = endDate.toISOString().split('T')[0]
  }
}

// 获取报工情况
const fetchReportInfo = (user) => {
  console.log(`正在获取 ${user} 的报工情况，日期范围：${reportQuery.value.startDate} 至 ${reportQuery.value.endDate}`)
  return api.getReportInfo(user, reportQuery.value.startDate, reportQuery.value.endDate)
    .then(res => {
      console.log(`成功获取 ${user} 的报工情况，共 ${res.length} 条记录`)
      // 调试日志：查看第一条记录的结构
      if (res.length > 0) {
        console.log('第一条记录的结构:', JSON.stringify(res[0], null, 2))
        console.log('是否包含reportSummary字段:', 'reportSummary' in res[0])
        console.log('reportSummary字段值:', res[0].reportSummary)
      }
      reportList.value = res
      return res
    })
    .catch(err => {
      console.error(`${user} 的报工情况获取失败:`, err)
      return []
    })
}

// 手动查询报工情况
const queryReportInfo = () => {
  loading.value = true
  fetchReportInfo(activeUser.value)
    .then(() => {
      calculateOverviewData()
    })
    .catch(err => {
      console.error('查询报工情况失败:', err)
      error.value = '查询报工情况失败，请重试'
    })
    .finally(() => {
      loading.value = false
    })
}

// 获取任务清单
const fetchTaskList = (user) => {
  console.log(`正在获取 ${user} 的任务清单...`)
  return api.getTaskList(user)
    .then(res => {
      console.log(`成功获取 ${user} 的任务清单，共 ${res.length} 条记录`)
      taskList.value = res
      return res
    })
    .catch(err => {
      console.error(`${user} 的任务清单获取失败:`, err)
      return []
    })
}

// 获取Bug列表
const fetchBugList = (user) => {
  console.log(`正在获取 ${user} 的Bug列表...`)
  return api.getBugList(user)
    .then(res => {
      console.log(`成功获取 ${user} 的Bug列表，共 ${res.length} 条记录`)
      // 调试日志：查看所有记录的结构
      console.log('Bug列表数据:', JSON.stringify(res, null, 2))
      
      // 检查每条记录的停留时长字段
      res.forEach((bug, index) => {
        console.log(`Bug ${index + 1} ID: ${bug.bugId}`)
        console.log(`  bugDurationMin: ${bug.bugDurationMin}`)
        console.log(`  bugDurationMinExclHoliday: ${bug.bugDurationMinExclHoliday}`)
        console.log(`  resolveDate: ${bug.resolveDate}`)
      })
      
      bugList.value = res
      return res
    })
    .catch(err => {
      console.error(`${user} 的Bug列表获取失败:`, err)
      return []
    })
}

// 获取需求报工数据
const fetchRequirementReportList = (user) => {
  console.log(`正在获取 ${user} 的需求报工数据...`)
  return api.getRequirements(user)
    .then(res => {
      console.log(`成功获取 ${user} 的需求报工数据，共 ${res.length} 条记录`)
      // 调试日志：查看所有记录的结构
      console.log('需求报工数据:', JSON.stringify(res, null, 2))
      
      requirementReportList.value = res
      return res
    })
    .catch(err => {
      console.error(`${user} 的需求报工数据获取失败:`, err)
      return []
    })
}

// 获取报工数据
const fetchEffortList = (user, startDate, endDate) => {
  console.log(`正在获取 ${user} 的报工数据，日期范围：${startDate} 到 ${endDate}...`)
  return api.getEfforts(user, startDate, endDate)
    .then(res => {
      console.log(`成功获取 ${user} 的报工数据，共 ${res.length} 条记录`)
      console.log('报工数据:', JSON.stringify(res, null, 2))
      
      effortList.value = res
      return res
    })
    .catch(err => {
      console.error(`${user} 的报工数据获取失败:`, err)
      return []
    })
}

// 调试函数：打印reportList中的数据结构
const debugReportList = () => {
  console.log('reportList数据结构:', JSON.stringify(reportList.value, null, 2))
  if (reportList.value.length > 0) {
    const firstReport = reportList.value[0]
    console.log('第一条报工记录:', JSON.stringify(firstReport, null, 2))
    if (firstReport.reportContentDetails) {
      try {
        const contentArray = JSON.parse(firstReport.reportContentDetails)
        console.log('解析后的报工内容:', JSON.stringify(contentArray, null, 2))
      } catch (e) {
        console.error('解析报工内容失败:', e)
        console.log('原始报工内容:', firstReport.reportContentDetails)
      }
    }
  }
}

// 测试函数：验证报工数据计算
const testRequirementReportHours = () => {
  console.log('=== 测试报工数据计算 ===')
  
  // 测试需求报工列表中的第一条记录
  if (requirementReportList.value.length > 0) {
    const testRow = requirementReportList.value[0]
    console.log('测试数据:', testRow)
    
    // 测试最近5天的报工工时
    last5WorkingDays.value.forEach(date => {
      const hours = getRequirementReportHours(testRow, date)
      console.log(`需求 ${testRow.requirementId} 在 ${date} 的报工工时: ${hours}h`)
    })
  } else {
    console.log('没有需求报工数据可供测试')
  }
  
  console.log('=== 测试完成 ===')
}

// 获取过去5个工作日的日期（排除周末和节假日）
const getLast5WorkingDays = async () => {
  try {
    const today = new Date().toISOString().split('T')[0]
    const workingDays = await api.getLastWorkingDays(today, 5)
    console.log('从API获取的过去5个工作日:', workingDays)
    const sortedDays = workingDays.reverse() // 确保返回从早到晚的顺序
    last5WorkingDays.value = sortedDays // 更新响应式变量
    return sortedDays
  } catch (error) {
    console.error('获取过去5个工作日失败:', error)
    // 如果API调用失败，使用本地计算作为降级方案
    console.log('API调用失败，使用本地计算获取过去5个工作日')
    const workingDays = []
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    let current = new Date(today)
    current.setDate(current.getDate() - 1) // 从昨天开始算
    
    while (workingDays.length < 5) {
      const weekday = current.getDay()
      const dateStr = current.toISOString().split('T')[0]
      
      // 检查是否是周末或节假日
      if (weekday !== 0 && weekday !== 6 && !isHoliday(dateStr)) {
        workingDays.push(dateStr)
      }
      
      current.setDate(current.getDate() - 1) // 向前一天
    }
    
    console.log('本地计算的过去5个工作日:', workingDays)
    const sortedDays = workingDays.reverse() // 返回从早到晚的顺序
    last5WorkingDays.value = sortedDays // 更新响应式变量
    return sortedDays
  }
}

// 计算概览统计数据
const calculateOverviewData = (assignedHoursData = null) => {
  // 初始化统计数据
  let last5DaysReport = '0h/0h'
  let assignedHours = '0h'
  let unresolvedBugs = '0个'
  let delayedTasks = '0个'
  let laggingTasks = '0个'
  let slowTasks = '0个'
  let overdueTasks = '0个' // 临期任务数
  
  // 使用已分配工时数据
  if (assignedHoursData && assignedHoursData.assignedHours) {
    // 保留整数部分
    assignedHours = `${Math.round(assignedHoursData.assignedHours)}h`
  }
  
  // 计算未解决bug数量
  if (bugList.value.length > 0) {
    unresolvedBugs = `${bugList.value.length}个`
  }
  
  // 计算任务状态统计
  if (taskList.value.length > 0) {
    let delayedCount = 0
    let laggingCount = 0
    let slowCount = 0
    let overdueCount = 0
    
    taskList.value.forEach(task => {
      if (task.progressStatus === '延期') {
        delayedCount++
      } else if (task.progressStatus === '滞后') {
        laggingCount++
      } else if (task.progressStatus === '临期') {
        overdueCount++
      } else {
        // 计算完成进度，低于30%的为缓慢
        const progress = task.spentHours / task.estimatedHours
        if (progress < 0.3) {
          slowCount++
        }
      }
    })
    
    delayedTasks = `${delayedCount}个`
    laggingTasks = `${laggingCount}个`
    slowTasks = `${slowCount}个`
    overdueTasks = `${overdueCount}个`
  }
  
  // 计算报工统计
  if (reportList.value.length > 0) {
    let totalReportedHours = 0
    let totalStandardHours = 0
    
    reportList.value.forEach(report => {
      totalReportedHours += report.totalReportHours
      totalStandardHours += report.standardHoursAfterLeave
    })
    
    // 获取过去5个工作日的日期并计算累计报工
    getLast5WorkingDays().then(last5WorkingDays => {
      console.log('使用以下日期计算过去5个工作日累计报工:', last5WorkingDays)
      let last5DaysReportedHours = 0
      let last5DaysStandardHours = 0
      
      reportList.value.forEach(report => {
        // 检查是否属于过去5个工作日
        if (last5WorkingDays.includes(report.reportDate)) {
          last5DaysReportedHours += report.totalReportHours
          last5DaysStandardHours += report.standardHoursAfterLeave
        }
      })
      
      console.log('过去5个工作日累计报工:', last5DaysReportedHours, 'h/', last5DaysStandardHours, 'h')
      last5DaysReport = `${last5DaysReportedHours.toFixed(1)}h/${last5DaysStandardHours.toFixed(1)}h`
      
      // 更新概览数据中的过去5个工作日报工情况
      overviewData.value.last5DaysReport = last5DaysReport
    })
  }
  
  // 更新概览数据
  overviewData.value = {
    last5DaysReport,
    assignedHours,
    unresolvedBugs,
    delayedTasks,
    laggingTasks,
    slowTasks,
    overdueTasks
  }
}

// 获取需求甘特图数据
const fetchGanttList = (user) => {
  console.log(`正在获取 ${user} 的需求甘特图数据...`)
  return api.getGanttList(user)
    .then(res => {
      console.log(`成功获取 ${user} 的需求甘特图数据，共 ${res.length} 条记录`)
      ganttList.value = res
      return res
    })
    .catch(err => {
      console.error(`${user} 的需求甘特图数据获取失败:`, err)
      return []
    })
}

// 获取已分配工时
const fetchAssignedHours = (user) => {
  console.log(`正在获取 ${user} 的已分配工时...`)
  return api.getAssignedHours(user)
    .then(res => {
      console.log(`成功获取 ${user} 的已分配工时:`, res)
      return res
    })
    .catch(err => {
      console.error(`${user} 的已分配工时获取失败:`, err)
      return null
    })
}

// 导入甘特图组件
import GanttChart from './components/GanttChart.vue'
import TeamLoad from './components/TeamLoad.vue'
import TestChart from './components/TestChart.vue'

import RequirementsProgress from './components/RequirementsProgress.vue'

const parseDate = (dateStr) => {
  if (!dateStr) return null
  const [year, month, day] = dateStr.split('-').map(Number)
  // 创建UTC日期对象，确保时区一致性
  return new Date(Date.UTC(year, month - 1, day))
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = parseDate(dateStr)
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  return `${month}-${day}`
}

const getUserTabLabel = (user) => {
  if (user.leavePeriod === '正常') {
    return user.username
  } else if (user.leavePeriod === '全天') {
    return `${user.username} (假)`
  } else if (user.leavePeriod === '上午') {
    return `${user.username} (上)`
  } else if (user.leavePeriod === '下午') {
    return `${user.username} (下)`
  } else {
    return `${user.username} (${user.leavePeriod})`
  }
}

// 获取用户标签样式类
const getUserTabClass = (user) => {
  if (user.isGrayedOut) {
    return 'user-tab-gray'
  } else if (user.leavePeriod === '正常') {
    return 'user-tab-normal'
  } else if (user.leavePeriod === '全天') {
    return 'user-tab-leave'
  }
  return ''
}

// 格式化报工内容
const formatReportContent = (content) => {
  try {
    const contentArray = JSON.parse(content)
    if (Array.isArray(contentArray) && contentArray.length > 0) {
      return contentArray.map((item, index) => {
        if (item.类型 === '报工') {
          return `${index + 1}. ${item.报工内容} (${item.报工工时}h)`
        } else if (item.类型 === '请假') {
          return `${index + 1}. ${item.请假时段}请假 (${item.请假工时}h)`
        }
        return `${index + 1}. ${JSON.stringify(item)}`
      }).join('\n')
    }
    return content
  } catch (e) {
    return content
  }
}

// 格式化报工摘要：删除多余换行并对标题加粗
const formatReportSummary = (summary) => {
  if (!summary) return '无'
  
  // 删除多余换行
  let formatted = summary
    // 将多个连续换行替换为单个换行
    .replace(/\r?\n\s*\r?\n/g, '\n')
    // 删除行首行尾的空白
    .trim()
    
  // 对特定标题加粗
  const boldTitles = [
    '一、今日工作完成情况：',
    '二、问题/风险：',
    '三、明日工作计划：',
    '四、所需协助：'
  ]
  
  boldTitles.forEach(title => {
    // 使用正则表达式匹配标题，添加加粗标签
    const regex = new RegExp(`^${title}`, 'gm')
    formatted = formatted.replace(regex, `<strong>${title}</strong>`)
  })
  
  return formatted
}

// 从任务对象构建禅道任务URL
const getTaskUrl = (task) => {
  if (!task || !task.taskId) return '#'
  
  // 直接使用taskId字段构建URL
  return `https://athena-devops-zentao.digiwincloud.com.cn/task-view-${task.taskId}.html`
}

// 从bug对象构建禅道bug URL
const getBugUrl = (bug) => {
  if (!bug || !bug.bugId) return '#'
  
  // 直接使用bugId字段构建URL
  return `https://athena-devops-zentao.digiwincloud.com.cn/bug-view-${bug.bugId}.html#app=execution`
}

// 获取需求在指定日期的报工工时
const getRequirementReportHours = (row, date) => {
  // 从effortList中查找对应日期和需求ID的报工记录
  const effortRecord = effortList.value.find(effort => 
    String(effort.reportDate) === String(date) && 
    String(effort.requirementId) === String(row.requirementId)
  )
  
  if (effortRecord) {
    return effortRecord.consumed || 0
  }
  
  return 0
}

// 获取需求报工行的样式类
const getRequirementRowClass = ({ row }) => {
  if (row.isDelayed === 1) {
    return 'delayed-row'
  }
  return ''
}

const filteredRequirementReportList = computed(() => {
  const filtered = requirementReportList.value.filter(req => {
    if (req.isAllCompleted !== 1) {
      return true
    }
    const hasRecentReport = last5WorkingDays.value.some(date => {
      const hours = getRequirementReportHours(req, date)
      return hours > 0
    })
    return hasRecentReport
  })
  return filtered.sort((a, b) => {
    if (a.isAllCompleted !== b.isAllCompleted) {
      return a.isAllCompleted === 1 ? 1 : -1
    }
    if (a.isDelayed !== b.isDelayed) {
      return a.isDelayed === 1 ? -1 : 1
    }
    return 0
  })
})

// 根据bug级别返回Element Plus标签类型
const getBugTagType = (severity) => {
  // 处理可能包含"bug"后缀的级别名称
  const baseSeverity = severity?.replace?.(/bug$/g, '')?.trim() || severity?.trim() || ''
  
  switch (baseSeverity) {
    case '严重':
      return 'danger'
    case '较严重':
      return 'warning'
    case '一般':
      return 'info'
    case '轻微':
      return 'success'
    default:
      return 'info'
  }
}

// 获取已分配工时数字
const getAssignedHoursNumber = (hoursStr) => {
  if (!hoursStr) return 0
  const match = hoursStr.match(/(\d+\.?\d*)/)
  return match ? parseFloat(match[1]) : 0
}

// 获取任务数量数字
const getTaskNumber = (taskStr) => {
  if (!taskStr) return 0
  const match = taskStr.match(/(\d+)/)
  return match ? parseInt(match[1]) : 0
}

// 初始化数据
const initData = async () => {
  console.log(`正在获取 ${activeUser.value} 的数据...`)
  loading.value = true
  error.value = ''
  
  try {
    // 初始化报工查询日期范围（异步操作）
    await initReportQuery()
    
    // 获取最近5个工作日的日期
    await getLast5WorkingDays()
    
    // 等待日期范围初始化完成后，再并行获取所有数据
    const results = await Promise.all([
      fetchReportInfo(activeUser.value),
      fetchTaskList(activeUser.value),
      fetchBugList(activeUser.value),
      fetchGanttList(activeUser.value),
      fetchAssignedHours(activeUser.value),
      fetchRequirementReportList(activeUser.value)
    ])
    
    // 获取报工数据，使用最近5个工作日的日期范围
    if (last5WorkingDays.value.length > 0) {
      const startDate = last5WorkingDays.value[0]
      const endDate = last5WorkingDays.value[last5WorkingDays.value.length - 1]
      await fetchEffortList(activeUser.value, startDate, endDate)
    }
    
    console.log(`${activeUser.value} 的数据获取完成，开始计算概览数据...`)
    // 获取已分配工时数据（最后一个Promise的结果）
    const assignedHoursData = results[4]
    // 所有数据获取完成后，统一计算概览数据
    calculateOverviewData(assignedHoursData)
    console.log(`${activeUser.value} 的数据更新完成，概览数据已计算`)
    // 调试：打印reportList中的数据结构
    debugReportList()
    // 测试：验证报工数据计算
    testRequirementReportHours()    
  } catch (err) {
    console.error(`${activeUser.value} 的数据获取失败:`, err)
    error.value = '数据获取失败，请刷新页面重试'
  } finally {
    loading.value = false
    console.log(`${activeUser.value} 的数据加载状态已更新为 false`)
  }
}

// 获取所有迭代信息
const fetchAllSprints = async () => {
  try {
    const sprints = await api.getAllSprints()
    sprintList.value = sprints
    if (sprints.length > 0) {
      selectedSprints.value = [sprints[0].executionName] // 默认选中第一个迭代
    }
  } catch (err) {
    console.error('获取迭代信息失败:', err)
  }
}

// 手工同步数据（直接调用外部服务，支持批量）
const handleSyncData = async () => {
  if (!selectedSprints.value || selectedSprints.value.length === 0) {
    syncMessage.value = '请选择要同步的迭代'
    syncMessageType.value = 'error'
    return
  }
  
  syncLoading.value = true
  syncMessage.value = `正在同步 ${selectedSprints.value.length} 个迭代...`
  syncMessageType.value = 'info'
  syncResults.value = []
  
  let successCount = 0
  let failCount = 0
  
  try {
    // 逐个同步选中的迭代
    for (const executionName of selectedSprints.value) {
      try {
        await api.directSyncData(executionName)
        syncResults.value.push({
          executionName,
          status: 'success',
          message: '同步成功'
        })
        successCount++
      } catch (err) {
        console.error(`同步迭代 ${executionName} 失败:`, err)
        syncResults.value.push({
          executionName,
          status: 'error',
          message: '同步失败'
        })
        failCount++
      }
    }
    
    // 显示最终同步结果
    if (successCount > 0 && failCount === 0) {
      syncMessage.value = `所有 ${successCount} 个迭代同步成功`
      syncMessageType.value = 'success'
    } else if (successCount > 0 && failCount > 0) {
      syncMessage.value = `同步完成：${successCount} 个成功，${failCount} 个失败`
      syncMessageType.value = 'warning'
    } else {
      syncMessage.value = `所有 ${failCount} 个迭代同步失败`
      syncMessageType.value = 'error'
    }
  } catch (err) {
    console.error('同步数据失败:', err)
    syncMessage.value = '同步过程中发生系统错误'
    syncMessageType.value = 'error'
  } finally {
    syncLoading.value = false
    // 3秒后清除消息
    setTimeout(() => {
      syncMessage.value = ''
      syncResults.value = []
    }, 5000)
  }
}

// 初始化所有数据，包括用户列表
const initAllData = async () => {
  loading.value = true
  error.value = ''
  
  try {
    // 先获取用户列表
    await fetchUserList()
    
    // 获取所有迭代信息
    await fetchAllSprints()
    
    // 初始化报工查询日期范围（异步操作）
    await initReportQuery()
    
    // 获取最近5个工作日的日期
    await getLast5WorkingDays()
    
    // 等待用户列表和日期范围初始化完成后，再并行获取所有数据
    const results = await Promise.all([
      fetchReportInfo(activeUser.value),
      fetchTaskList(activeUser.value),
      fetchBugList(activeUser.value),
      fetchGanttList(activeUser.value),
      fetchAssignedHours(activeUser.value),
      fetchRequirementReportList(activeUser.value)
    ])
    
    // 获取报工数据，使用最近5个工作日的日期范围
    if (last5WorkingDays.value.length > 0) {
      const startDate = last5WorkingDays.value[0]
      const endDate = last5WorkingDays.value[last5WorkingDays.value.length - 1]
      await fetchEffortList(activeUser.value, startDate, endDate)
    }
    
    // 获取已分配工时数据（最后一个Promise的结果）
    const assignedHoursData = results[4]
    // 所有数据获取完成后，统一计算概览数据
    calculateOverviewData(assignedHoursData)
  } catch (err) {
    console.error('初始化数据失败:', err)
    error.value = '数据初始化失败，请刷新页面重试'
  } finally {
    loading.value = false
  }
}

// 监听用户切换，重新获取数据
watch(activeUser, (newUser, oldUser) => {
  console.log(`用户切换：从 ${oldUser} 到 ${newUser}`)
  console.log('开始获取新用户数据...')
  if (newUser && newUser !== oldUser) {
    initData()
  }
})

// 监听菜单切换，自动加载对应数据
watch(activeMenu, (newMenu, oldMenu) => {
  console.log(`菜单切换：从 ${oldMenu} 到 ${newMenu}`)
  if (newMenu === '3') {
    // 切换到进度看板时自动加载数据
    fetchTeamTaskStats()
  }
})

// 处理菜单选择事件
const handleMenuSelect = (index) => {
  console.log('菜单选择:', index)
  activeMenu.value = index
}



// 组件挂载时初始化所有数据
onMounted(() => {
  initAllData()
})
</script>

<template>
  <div class="app-root">
    <!-- 左侧侧边栏 -->
    <div class="sidebar">
      <el-menu
        v-model="activeMenu"
        mode="vertical"
        background-color="#ffffff"
        text-color="#333333"
        active-text-color="#7B68EE"
        style="border-right: none;"
        @select="handleMenuSelect"
      >
        <el-menu-item index="1">个人看板</el-menu-item>
        <el-menu-item index="3">需求看板</el-menu-item>
        <el-menu-item index="2">团队负载</el-menu-item>
        <el-menu-item index="4">风险看板</el-menu-item>
      </el-menu>
    </div>
    
    <!-- 主内容父容器 -->
    <div class="main-content">
      <!-- 个人看板视图 -->
      <div v-if="activeMenu === '1'">
        <!-- 用户切换标签 (人员列表) -->
        <div class="sticky-tabs-container">
          <el-tabs v-model="activeUser">
            <el-tab-pane
              v-for="user in userList"
              :key="user.username"
              :name="user.username"
            >
              <template #label>
                <span :class="getUserTabClass(user)">{{ getUserTabLabel(user) }}</span>
              </template>
            </el-tab-pane>
          </el-tabs>
        </div>
        
        <!-- 概览统计卡片 -->
        <el-card class="card overview-card">
          <!-- 手工同步数据区域 -->
          <div class="sync-data-section">
            <div class="sync-controls">
              <el-select
                v-model="selectedSprints"
                multiple
                placeholder="选择迭代（可多选）"
                style="width: 300px; margin-right: 10px;"
                collapse-tags
                collapse-tags-tooltip
              >
                <el-option
                  v-for="sprint in sprintList"
                  :key="sprint.executionId"
                  :label="sprint.executionName"
                  :value="sprint.executionName"
                ></el-option>
              </el-select>
              <el-button
                type="primary"
                @click="handleSyncData"
                :loading="syncLoading"
                icon="el-icon-refresh"
              >
                数据同步
              </el-button>
            </div>
            <el-alert
              v-if="syncMessage"
              :message="syncMessage"
              :type="syncMessageType"
              show-icon
              style="width: 100%;"
            ></el-alert>
            <!-- 同步结果详情 -->
            <el-card v-if="syncResults.length > 0" style="width: 100%;">
              <template #header>
                <span>同步结果详情</span>
              </template>
              <el-table :data="syncResults" style="width: 100%;">
                <el-table-column prop="executionName" label="迭代名称" width="200"></el-table-column>
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="scope">
                    <el-tag :type="scope.row.status === 'success' ? 'success' : 'error'">
                      {{ scope.row.status === 'success' ? '成功' : '失败' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="message" label="消息"></el-table-column>
              </el-table>
            </el-card>
          </div>
          
          <div class="overview-grid">
            <el-statistic
              title="过去5个工作日累计报工"
              :value="overviewData.last5DaysReport"
              class="stat-card"
            >
            </el-statistic>
            <el-statistic
              title="已分配工时"
              :value="overviewData.assignedHours"
              :value-style="getAssignedHoursNumber(overviewData.assignedHours) < 16 ? { color: '#FF4D4F', fontWeight: '700', textShadow: '0 0 10px rgba(255, 77, 79, 0.3)' } : {}"
              class="stat-card"
            >
            </el-statistic>
            <el-statistic
              title="累计未解决bug数"
              :value="overviewData.unresolvedBugs"
              class="stat-card"
            >
            </el-statistic>
            <el-statistic
              title="延期任务数"
              :value="overviewData.delayedTasks"
              :value-style="getTaskNumber(overviewData.delayedTasks) > 0 ? { color: '#FF4D4F', fontWeight: '700' } : {}"
              class="stat-card"
            >
            </el-statistic>
            <el-statistic
              title="临期任务数"
              :value="overviewData.overdueTasks"
              :value-style="getTaskNumber(overviewData.overdueTasks) > 0 ? { color: '#FF7A45', fontWeight: '700' } : {}"
              class="stat-card"
            >
            </el-statistic>
            <el-statistic
              title="滞后任务数"
              :value="overviewData.laggingTasks"
              :value-style="getTaskNumber(overviewData.laggingTasks) > 0 ? { color: '#FF7A45', fontWeight: '700' } : {}"
              class="stat-card"
            >
            </el-statistic>
            <el-statistic
              title="缓慢任务数"
              :value="overviewData.slowTasks"
              :value-style="getTaskNumber(overviewData.slowTasks) > 0 ? { color: '#FAAD14', fontWeight: '700' } : {}"
              class="stat-card"
            >
            </el-statistic>
          </div>
        </el-card>
        
        <!-- 报工情况 -->
        <el-card class="card content-card">
          <template #header>
            <div class="card-header">
              <span>报工情况</span>
              <div class="report-query">
                <el-date-picker
                  v-model="reportQuery.startDate"
                  type="date"
                  placeholder="开始日期"
                  style="width: 150px; margin-right: 10px;"
                ></el-date-picker>
                <el-date-picker
                  v-model="reportQuery.endDate"
                  type="date"
                  placeholder="结束日期"
                  style="width: 150px; margin-right: 10px;"
                ></el-date-picker>
                <el-button type="primary" @click="queryReportInfo" :loading="loading">查询</el-button>
              </div>
            </div>
          </template>
          <el-table :data="reportList" style="width: 100%" :height="270">
            <el-table-column type="index" label="序号" width="80"></el-table-column>
            <el-table-column prop="reportDate" label="日期" width="120">
              <template #default="scope">
                {{ new Date(scope.row.reportDate).toISOString().split('T')[0] }}
              </template>
            </el-table-column>
            <el-table-column prop="totalReportHours" label="已报工时" width="100">
              <template #default="scope">
                <span 
                  v-if="scope.row.totalReportHours < scope.row.standardHoursAfterLeave"
                  style="color: red; font-weight: bold;"
                >
                  {{ scope.row.totalReportHours }}
                </span>
                <span v-else>
                  {{ scope.row.totalReportHours }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="standardHoursAfterLeave" label="标准工时" width="100"></el-table-column>
            <el-table-column prop="reportContentDetails" label="报工内容" class="report-content">
              <template #default="scope">
                <pre class="report-content-text">{{ formatReportContent(scope.row.reportContentDetails) }}</pre>
              </template>
            </el-table-column>
            <el-table-column prop="reportSummary" label="报工摘要" class="report-summary">
              <template #default="scope">
                <div class="report-content-text" v-html="formatReportSummary(scope.row.reportSummary)"></div>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
        
        <!-- 需求报工 -->
        <el-card class="card content-card">
          <template #header>
            <div class="card-header">
              <span>需求报工</span>
            </div>
          </template>
          <el-table :data="filteredRequirementReportList" style="width: 100%" :height="300" :row-class-name="getRequirementRowClass">
            <el-table-column type="index" label="序号" width="80"></el-table-column>
            <el-table-column label="需求名称(需求ID)">
              <template #default="scope">
                <span>
                  {{ scope.row.requirementName }} ({{ scope.row.requirementId }})
                </span>
                <div style="margin-top: 4px;">
                  <el-tag 
                    :type="scope.row.isAllCompleted === 1 ? 'info' : 'primary'" 
                    size="small" 
                    style="margin-right: 4px;"
                  >
                    {{ scope.row.isAllCompleted === 1 ? '完成' : '进行中' }}
                  </el-tag>
                  <el-tag 
                    :type="scope.row.isDelayed === 1 ? 'danger' : 'success'" 
                    size="small"
                  >
                    {{ scope.row.isDelayed === 1 ? '延期' : '正常' }}
                  </el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="开始时间" width="100">
              <template #default="scope">
                {{ formatDate(scope.row.plannedStartDate) }}
              </template>
            </el-table-column>
            <el-table-column label="结束时间" width="100">
              <template #default="scope">
                {{ formatDate(scope.row.plannedEndDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="estimatedHours" label="预估工时" width="100">
              <template #default="scope">
                {{ (scope.row.estimatedHours || 0).toFixed(1) }}
              </template>
            </el-table-column>
            <el-table-column label="剩余工时" width="100">
              <template #default="scope">
                {{ ((scope.row.estimatedHours || 0) - (scope.row.spentHours || 0)).toFixed(1) }}
              </template>
            </el-table-column>
            <el-table-column label="进度" width="120">
              <template #default="scope">
                {{ scope.row.estimatedHours ? Math.round(((scope.row.spentHours || 0) / scope.row.estimatedHours) * 100) : 0 }}%
              </template>
            </el-table-column>
            <el-table-column v-for="(date, index) in last5WorkingDays" :key="index" :label="formatDate(date)" width="100">
              <template #default="scope">
                <span :style="{ color: index === last5WorkingDays.length - 1 && getRequirementReportHours(scope.row, date) > 0 ? 'red' : 'inherit', fontWeight: index === last5WorkingDays.length - 1 && getRequirementReportHours(scope.row, date) > 0 ? 'bold' : 'normal' }">
                  {{ getRequirementReportHours(scope.row, date).toFixed(1) }}h
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>

        <!-- 任务清单 -->
        <el-card class="card content-card">
          <template #header>
            <div class="card-header">
              <span>任务清单 (未完成)</span>
              <div class="legend">
                <div class="legend-item bg-red" title="延期"></div>
                <div class="legend-item bg-orange" title="滞后"></div>
                <div class="legend-item bg-yellow" title="风险"></div>
                <div class="legend-item bg-green" title="正常"></div>
              </div>
            </div>
          </template>
          <el-table :data="taskList" style="width: 100%">
            <el-table-column type="index" label="序号" width="60"></el-table-column>
            <el-table-column label="任务名称 (任务id)">
              <template #default="scope">
                <a 
                  :href="getTaskUrl(scope.row)" 
                  target="_blank" 
                  style="text-decoration: underline; color: #7B68EE;"
                >
                  <span v-if="scope.row.taskId" style="font-weight: bold; margin-right: 8px;">{{ scope.row.taskId }}</span>
                  <span>{{ scope.row.taskName }}</span>
                </a>
              </template>
            </el-table-column>
            <el-table-column prop="requirementName" label="需求名称(需求id)"></el-table-column>
            <el-table-column prop="plannedStartDate" label="计划开始时间" width="120"></el-table-column>
            <el-table-column prop="plannedEndDate" label="计划结束时间" width="120"></el-table-column>
            <el-table-column prop="progressStatus" label="状态" width="100">
              <template #default="scope">
                <el-tag v-if="scope.row.progressStatus === '延期'" type="danger">延期</el-tag>
                <el-tag v-else-if="scope.row.progressStatus === '滞后'" type="warning">滞后</el-tag>
                <el-tag v-else-if="scope.row.progressStatus === '临期'" type="warning" effect="dark">临期</el-tag>
                <el-tag v-else type="success">正常</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="estimatedHours" label="预估工时" width="100">
              <template #default="scope">
                {{ scope.row.estimatedHours }}
              </template>
            </el-table-column>
            <el-table-column prop="spentHours" label="已报工时" width="100">
              <template #default="scope">
                {{ scope.row.spentHours }}
              </template>
            </el-table-column>
            <el-table-column prop="progress" label="报工进度 (%)" width="120">
              <template #default="scope">
                {{ Math.round((scope.row.spentHours / scope.row.estimatedHours) * 100) }}%
              </template>
            </el-table-column>
          </el-table>
        </el-card>
        
        <!-- Bug列表 -->
        <el-card class="card content-card">
          <template #header>
            <div class="card-header">
              <span>bug列表</span>
            </div>
          </template>
          <el-table :data="bugList" style="width: 100%">
            <el-table-column type="index" label="序号" width="60"></el-table-column>
            <el-table-column label="bugID" width="100">
              <template #default="scope">
                <a 
                  :href="getBugUrl(scope.row)" 
                  target="_blank" 
                  style="text-decoration: underline; color: #7B68EE;"
                >
                  {{ scope.row.bugId }}
                </a>
              </template>
            </el-table-column>
            <el-table-column prop="bugTitle" label="标题"></el-table-column>
            <el-table-column prop="bugReporter" label="提出人" width="100"></el-table-column>
            <el-table-column prop="bugStatus" label="bug状态" width="100"></el-table-column>
            <el-table-column prop="createDate" label="提出时间" width="150">
              <template #default="scope">
                {{ new Date(scope.row.createDate).toISOString().split('T')[0] }}
              </template>
            </el-table-column>
            <el-table-column prop="bugDurationMinExclHoliday" label="停留时长 (h)" width="120">
              <template #default="scope">
                {{ Math.round(scope.row.bugDurationMinExclHoliday / 60) }}h
              </template>
            </el-table-column>
            <el-table-column prop="bugOwner" label="归属人" width="100"></el-table-column>
            <el-table-column prop="bugSource" label="bug类型 (QC/ISV)" width="120"></el-table-column>
            <el-table-column label="bug级别" width="100">
              <template #default="scope">
                <el-tag 
                  :type="getBugTagType(scope.row.severityLevel)" 
                  effect="light"
                  size="small"
                >
                  {{ scope.row.severityLevel }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
        
        <!-- 需求进度看板 -->
        <el-card class="card content-card">
          <template #header>
            <div class="card-header">
              <span>需求进度看板</span>
            </div>
          </template>
          <div class="gantt-container">
            <GanttChart 
              v-if="ganttList.length > 0" 
              :data="ganttList" 
              :height="500"
            />
            <div v-else class="gantt-placeholder">暂无甘特图数据</div>
          </div>
        </el-card>
      </div>
      
      <!-- 团队负载视图 -->
      <div v-else-if="activeMenu === '2'" class="team-load-fullscreen">
        <!-- 团队负载组件 -->
        <TeamLoad />
        <!-- 测试图表组件 -->
        <TestChart />
      </div>
      
      <!-- 进度看板视图 -->
      <div v-else-if="activeMenu === '3'" class="progress-board-fullscreen">
        <!-- 需求进度页面 -->
        <RequirementsProgress />
      </div>
      
      <!-- 风险看板视图 -->
      <div v-else-if="activeMenu === '4'">
        <el-card class="card content-card">
          <template #header>
            <div class="card-header">
              <span>风险看板</span>
            </div>
          </template>
          <div class="empty-view">
            <span>风险看板功能开发中...</span>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 小红书风格色彩系统 */
:root {
  --primary-color: #FF2442;
  --primary-light: #FFF0F2;
  --primary-dark: #E0203A;
  --secondary-color: #FF6B9D;
  --text-primary: #333333;
  --text-secondary: #666666;
  --text-tertiary: #999999;
  --bg-primary: #FFFFFF;
  --bg-secondary: #F5F7FA;
  --bg-tertiary: #FAFAFA;
  --border-color: #E8E8E8;
  --shadow-light: 0 2px 8px rgba(0, 0, 0, 0.06);
  --shadow-hover: 0 4px 12px rgba(0, 0, 0, 0.1);
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  
  /* 字体系统 */
  --font-family-base: 'PingFang SC', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  --font-family-number: 'DIN Alternate', 'Roboto', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  --font-size-xs: 11px;
  --font-size-sm: 12px;
  --font-size-base: 13px;
  --font-size-md: 14px;
  --font-size-lg: 16px;
  --font-size-xl: 18px;
  --font-size-xxl: 20px;
  --font-size-xxxl: 24px;
  --line-height-tight: 1.2;
  --line-height-normal: 1.5;
  --line-height-loose: 1.8;
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
}

/* 重置body默认样式 */
:deep(body) {
  margin: 0;
  padding: 0;
  font-family: var(--font-family-base);
  font-size: var(--font-size-base);
  line-height: var(--line-height-normal);
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 全局字体优化 */
* {
  font-family: var(--font-family-base);
  box-sizing: border-box;
}

/* 防止横向滚动轴 */
:deep(html), :deep(body), .app-root, .main-content {
  overflow-x: hidden !important;
  width: 100% !important;
}

/* 确保容器不超过视口宽度 */
* {
  max-width: 100%;
  box-sizing: border-box;
}

.app-root {
  width: 100%;
  margin: 0;
  padding: 0;
  min-height: 100vh;
  box-sizing: border-box;
  display: flex;
  background: var(--bg-secondary);
}

.sidebar {
  width: 120px;
  flex-shrink: 0;
  background: linear-gradient(180deg, #ffffff 0%, #fafafa 100%);
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  border-right: 1px solid rgba(232, 232, 232, 0.6);
}

.sidebar :deep(.el-menu) {
  border-right: none;
  padding: 16px 0;
}

.sidebar :deep(.el-menu-item) {
  height: 54px;
  line-height: 54px;
  padding: 0 20px;
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  border-radius: var(--radius-md);
  margin: 4px 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  color: #000000 !important;
}

.sidebar :deep(.el-menu-item::before) {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 0;
  background: var(--primary-color);
  border-radius: 0 2px 2px 0;
  transition: height 0.3s ease;
}

.sidebar :deep(.el-menu-item:hover) {
  background: linear-gradient(90deg, var(--primary-light) 0%, rgba(255, 240, 242, 0.3) 100%);
  color: #000000 !important;
  transform: translateX(4px);
}

.sidebar :deep(.el-menu-item:hover::before) {
  height: 60%;
}

.sidebar :deep(.el-menu-item.is-active) {
  background: linear-gradient(90deg, var(--primary-color) 0%, var(--primary-dark) 100%);
  color: #000000 !important;
  box-shadow: 0 4px 12px rgba(255, 36, 66, 0.3);
  transform: translateX(4px);
}

.sidebar :deep(.el-menu-item.is-active::before) {
  height: 70%;
  background: #000000;
}

/* 主内容父容器 */
.main-content {
  flex: 1;
  width: 100%;
  max-width: 100%;
  padding: 0;
  margin: 0;
  box-sizing: border-box;
  overflow: hidden;
  position: relative;
  text-align: center; /* 文字居中显示 */
}

/* 进度看板满屏显示 */
.progress-board-fullscreen {
  padding: 0;
  margin: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

/* 用户切换标签吸顶容器 */
.sticky-tabs-container {
  position: sticky;
  top: 0;
  z-index: 1000;
  background: linear-gradient(to bottom, #ffffff, #fafafa);
  padding: 14px 18px 0 18px;
  border-radius: var(--radius-lg);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(232, 232, 232, 0.8);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  margin-bottom: 16px;
  width: 100%;
  max-width: 100%; /* 满屏显示 */
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  justify-content: center; /* 水平居中 */
  align-items: center; /* 垂直居中 */
  margin: 0 auto 16px auto; /* 居中对齐 */
}

/* 用户切换标签 */
:deep(.el-tabs) {
  width: 100%;
  margin-bottom: 0;
  padding: 0;
  background: transparent;
  border-radius: 0;
  box-shadow: none;
  border: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-tabs__header) {
  margin: 0;
}

:deep(.el-tabs__nav-wrap::after) {
  background: rgba(232, 232, 232, 0.6);
}

:deep(.el-tabs__active-bar) {
  background: linear-gradient(90deg, var(--primary-color), var(--primary-dark));
  height: 3px;
  border-radius: 3px 3px 0 0;
}

:deep(.el-tabs__item) {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  color: var(--text-tertiary);
  padding: 0 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

:deep(.el-tabs__item:hover) {
  color: var(--primary-color);
}

:deep(.el-tabs__item.is-active) {
  color: var(--primary-color);
  font-weight: var(--font-weight-semibold);
}

:deep(.el-tabs__active-bar) {
  background-color: var(--primary-color);
  height: 3px;
  border-radius: 2px;
}

/* 概览统计卡片 */
.overview-card {
  width: 100%;
  max-width: 100%;
  margin-bottom: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.06);
  background: var(--bg-primary);
  border: 1px solid rgba(232, 232, 232, 0.8);
  border-radius: var(--radius-lg);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  box-sizing: border-box;
  padding: 0;
  margin-left: 0;
  margin-right: 0;
}

.overview-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06);
  transform: translateY(-2px);
  border-color: rgba(255, 36, 66, 0.2);
}

.overview-card :deep(.el-card__header) {
  padding: 14px 18px;
  border-bottom: 1px solid rgba(232, 232, 232, 0.6);
  background: linear-gradient(to bottom, #ffffff, #fafafa);
}

.overview-card :deep(.el-card__body) {
  padding: 12px;
  overflow-x: hidden;
}

.sync-data-section {
  margin-bottom: 16px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 8px;
  border: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.sync-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: nowrap;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 3px;
  margin-top: 0;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  white-space: nowrap;
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

/* 团队负载区域样式 */
.team-load-section {
  margin: 0;
  padding: 0;
  border-bottom: none;
  width: 100%;
  height: 100%;
}



.expand-icon {
  font-size: var(--font-size-sm);
  color: var(--text-tertiary);
  margin-left: 8px;
  transition: transform 0.3s ease;
  line-height: 1;
}



.empty-view {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
  color: var(--text-tertiary);
  font-size: var(--font-size-md);
}

.team-load-fullscreen {
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

.iframe-container {
  position: relative;
  width: 100%;
  height: calc(100vh - 60px);
  overflow: hidden;
  border-radius: 0;
  box-shadow: none;
  margin: 0;
  padding: 0;
}

.stat-card {
  text-align: center;
  border: 1px solid rgba(232, 232, 232, 0.8);
  padding: 4px 4px;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, #ffffff 0%, #fafafa 100%);
  min-height: 60px;
  width: 100%;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}

.stat-card.selected {
  border: 2px solid #7B68EE;
  box-shadow: 0 4px 12px rgba(123, 104, 238, 0.2);
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--primary-color), transparent);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
  border-color: rgba(255, 36, 66, 0.3);
}

.stat-card:hover::before {
  opacity: 1;
}

.stat-card :deep(.el-statistic__head) {
  font-size: 13px;
  font-weight: var(--font-weight-medium);
  color: var(--text-secondary);
  margin-bottom: 4px;
  line-height: var(--line-height-normal);
}

.stat-card :deep(.el-statistic__number) {
  font-size: 16px;
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  font-family: var(--font-family-number);
  line-height: var(--line-height-tight);
}

/* 红色警告文字 */
.stat-card :deep(.el-statistic__number.warning-red) {
  color: #FF4D4F !important;
  font-weight: 700 !important;
  text-shadow: 0 0 10px rgba(255, 77, 79, 0.3);
  animation: pulse-red 2s ease-in-out infinite;
}

.stat-card :deep(.el-statistic__content span[style*="FF4D4F"]) {
  color: #FF4D4F !important;
  font-weight: 700 !important;
  text-shadow: 0 0 10px rgba(255, 77, 79, 0.3);
  animation: pulse-red 2s ease-in-out infinite;
}

@keyframes pulse-red {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
}

/* 内容区域卡片 */
.content-card {
  position: relative;
  width: 100%;
  margin-bottom: 8px;
  border-radius: var(--radius-lg);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(232, 232, 232, 0.8);
  background: var(--bg-primary);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.content-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06);
  transform: translateY(-2px);
  border-color: rgba(255, 36, 66, 0.2);
}

.content-card :deep(.el-card__header) {
  padding: 3px 5px;
  border-bottom: 1px solid rgba(232, 232, 232, 0.6);
  background: linear-gradient(to bottom, #ffffff, #fafafa);
}

.content-card :deep(.el-card__body) {
  padding: 3px;
  overflow: visible;
  display: block;
  overflow-x: hidden;
}

.content-card :deep(.el-table) {
  display: block;
  height: auto;
  width: 100%;
}

.content-card .gantt-container {
  flex: none;
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--text-secondary);
  height: 30px;
}

/* 统一卡片头部右侧元素容器样式 */
.card-header .report-query,
.card-header .legend,
.card-header .gantt-scroll-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 100%;
  padding: 0;
  margin: 0;
}

/* 统一日期选择器样式 */
.card-header .report-query .el-date-picker {
  width: 150px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-input__wrapper) {
  border-radius: var(--radius-md);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
  border-color: var(--primary-color);
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px rgba(255, 36, 66, 0.1);
  border-color: var(--primary-color);
}

/* 统一图例样式 */
.legend {
  margin: 0;
}

.legend-item {
  width: 16px;
  height: 16px;
  border-radius: 2px;
  cursor: help;
}

/* 统一甘特图滚动控制样式 */
.gantt-scroll-controls {
  margin: 0;
}

/* 表格样式优化 */
:deep(.el-table) {
  font-size: var(--font-size-base);
  font-family: var(--font-family-base);
  height: auto;
  display: block;
  overflow-x: auto;
  border: 1px solid rgba(232, 232, 232, 0.6);
  border-radius: var(--radius-md);
  overflow-y: hidden;
  max-width: 100% !important;
  box-sizing: border-box !important;
}

:deep(.el-table__header-wrapper) {
  display: block;
  overflow-x: hidden;
}

:deep(.el-table__body-wrapper) {
  max-height: none;
  overflow-y: visible;
  display: block;
  overflow-x: hidden;
}

:deep(.el-table th) {
  padding: 7px 0;
  background: linear-gradient(to bottom, #fafafa, #f5f5f5);
  height: 28px;
  color: var(--text-secondary);
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-sm);
  border-bottom: 2px solid rgba(232, 232, 232, 0.8);
}

:deep(.el-table td) {
  padding: 7px 0;
  height: 31px;
  font-size: var(--font-size-base);
  border-bottom: 1px solid rgba(232, 232, 232, 0.4);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-table .cell) {
  padding: 0 12px;
  line-height: var(--line-height-normal);
}

:deep(.el-table__body tr) {
  height: 31px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-table__body tr:hover) {
  background: linear-gradient(to right, rgba(255, 36, 66, 0.05), rgba(255, 36, 66, 0.02));
  transform: scale(1.002);
}

:deep(.el-table__body tr:nth-child(even)) {
  background: rgba(250, 250, 250, 0.5);
}

:deep(.el-table__body tr:nth-child(even):hover) {
  background: linear-gradient(to right, rgba(255, 36, 66, 0.08), rgba(255, 36, 66, 0.04));
}

:deep(.el-table__header th) {
  height: 28px;
}

/* 报工内容样式优化 */
.report-content-text {
  font-size: var(--font-size-base);
  font-family: var(--font-family-base);
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  max-width: 100%;
  line-height: var(--line-height-loose);
  color: var(--text-primary);
  padding: 8px 0;
}

.report-summary {
  min-width: 200px;
}

.report-summary .el-table__cell {
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.legend {
  display: flex;
  gap: 5px;
  align-items: center;
  margin-left: 10px;
}

.legend-item {
  width: 16px;
  height: 16px;
  border-radius: 2px;
  cursor: help;
}

.bg-red { background-color: #FF4D4F; }
.bg-orange { background-color: #FF7A45; }
.bg-yellow { background-color: #FFC53D; }
.bg-green { background-color: #52C41A; }

.gantt-scroll-controls {
  display: flex;
  gap: 8px;
  margin-right: 15px;
  align-items: center;
}

.gantt-scroll-controls .el-button {
  min-width: 36px;
  padding: 8px 12px;
  font-size: 16px;
  font-weight: bold;
  border-radius: var(--radius-sm);
  transition: all 0.2s ease;
}

.gantt-scroll-controls .el-button:hover {
  transform: scale(1.05);
  box-shadow: var(--shadow-light);
}

.gantt-scroll-controls .el-button:active {
  transform: scale(0.95);
}

.gantt-container {
  width: 100%;
  height: auto;
  overflow: hidden;
  position: relative;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 16px;
  max-height: none;
  box-sizing: border-box;
}

.gantt-scroll-wrapper {
  display: flex;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: var(--border-color) var(--bg-secondary);
  width: 100%;
  box-sizing: border-box;
}

.gantt-scroll-wrapper::-webkit-scrollbar {
  height: 8px;
}

.gantt-scroll-wrapper::-webkit-scrollbar-track {
  background: var(--bg-secondary);
  border-radius: 4px;
}

.gantt-scroll-wrapper::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 4px;
}

.gantt-scroll-wrapper::-webkit-scrollbar-thumb:hover {
  background: var(--text-tertiary);
}

.gantt-fixed-column {
  flex-shrink: 0;
  width: 220px;
  border-right: 2px solid var(--border-color);
  display: flex;
  flex-direction: column;
}

.gantt-fixed-header {
  height: 80px;
  padding: 12px;
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  background: linear-gradient(to bottom, var(--bg-primary) 0%, var(--bg-secondary) 100%);
  border-bottom: 2px solid var(--border-color);
  display: flex;
  align-items: center;
}

.gantt-fixed-label {
  height: 56px;
  padding: 12px;
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  background-color: var(--bg-primary);
}

.gantt-scroll-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.gantt-timeline-header {
  display: flex;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--border-color);
  background: linear-gradient(to bottom, var(--bg-primary) 0%, var(--bg-secondary) 100%);
  border-radius: var(--radius-md);
}

.gantt-timeline-days {
  display: flex;
  gap: 4px;
  padding: 4px;
}

.gantt-timeline-day {
  width: 48px;
  flex-shrink: 0;
  text-align: center;
  padding: 8px 4px;
  border-radius: var(--radius-sm);
  background-color: var(--bg-primary);
  font-size: var(--font-size-xs);
  border: 1px solid var(--border-color);
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 2px;
}

.gantt-timeline-day:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-light);
}

.gantt-timeline-day.weekend {
  background-color: #FFF7E6;
  border-color: #FFD591;
  color: #D46B08;
}

.gantt-timeline-day.holiday {
  background: linear-gradient(135deg, #FFF1F0 0%, #FFCCC7 100%);
  border-color: #FF7875;
  color: #CF1322;
  font-weight: var(--font-weight-semibold);
}

.day-date {
  font-weight: var(--font-weight-semibold);
  font-size: 13px;
  color: var(--text-primary);
}

.gantt-timeline-day.weekend .day-date {
  color: #D46B08;
}

.gantt-timeline-day.holiday .day-date {
  color: #CF1322;
}

.day-weekday {
  font-size: 11px;
  color: var(--text-secondary);
  font-weight: var(--font-weight-medium);
}

.gantt-timeline-day.weekend .day-weekday {
  color: #FA8C16;
}

.gantt-timeline-day.holiday .day-weekday {
  color: #F5222D;
}

.day-holiday {
  font-size: 10px;
  color: #F5222D;
  font-weight: var(--font-weight-semibold);
  margin-top: 2px;
  padding: 2px 4px;
  background: rgba(245, 34, 45, 0.1);
  border-radius: 2px;
  white-space: nowrap;
}

.gantt-timeline-bar-container {
  width: 100%;
  height: 40px;
  position: relative;
  background-color: var(--bg-secondary);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.gantt-timeline-bar {
  position: absolute;
  top: 0;
  height: 100%;
  border-radius: var(--radius-sm);
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  align-items: center;
  box-shadow: var(--shadow-light);
  min-width: 120px;
}

.gantt-timeline-bar:hover {
  box-shadow: var(--shadow-hover);
  transform: translateY(-1px);
}

.gantt-timeline-bar.success {
  background: linear-gradient(135deg, #52C41A 0%, #73D13D 100%);
}

.gantt-timeline-bar.warning {
  background: linear-gradient(135deg, #FFC53D 0%, #FFD666 100%);
}

.gantt-timeline-bar.exception {
  background: linear-gradient(135deg, #FF4D4F 0%, #FF7875 100%);
}

.gantt-timeline-bar-content {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  gap: 8px;
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
}

.gantt-timeline-bar-content span {
  flex-shrink: 0;
}

.task-dates {
  font-size: 11px;
  opacity: 0.9;
}

.task-progress {
  font-size: 13px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: 10px;
  min-width: 45px;
  text-align: center;
}

.task-hours {
  font-size: 11px;
  opacity: 0.95;
}

.task-status {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.15);
  min-width: 40px;
  text-align: center;
}

.gantt-rows {
  display: flex;
  flex-direction: column;
}

.gantt-row {
  height: 56px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-color);
}

.gantt-row:last-child {
  border-bottom: none;
}

.gantt-progress {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.gantt-placeholder {
  text-align: center;
  padding: 60px;
  color: var(--text-tertiary);
  font-size: var(--font-size-md);
  line-height: var(--line-height-normal);
}

.requirement-name-cell {
  padding: 12px;
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  height: 56px;
}

.timeline-header-cell {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 2px;
  padding: 8px 4px;
  height: 100%;
  font-size: var(--font-size-xs);
}

.timeline-header-cell.weekend {
  background-color: #FFF7E6;
}

.timeline-header-cell.holiday {
  background: linear-gradient(135deg, #FFF1F0 0%, #FFCCC7 100%);
}

.timeline-header-cell .day-date {
  font-weight: var(--font-weight-semibold);
  font-size: 13px;
  color: var(--text-primary);
}

.timeline-header-cell.weekend .day-date {
  color: #D46B08;
}

.timeline-header-cell.holiday .day-date {
  color: #CF1322;
}

.timeline-header-cell .day-weekday {
  font-size: 11px;
  color: var(--text-secondary);
  font-weight: var(--font-weight-medium);
}

.timeline-header-cell.weekend .day-weekday {
  color: #FA8C16;
}

.timeline-header-cell.holiday .day-weekday {
  color: #F5222D;
}

.timeline-header-cell .day-holiday {
  font-size: 10px;
  color: #F5222D;
  font-weight: var(--font-weight-semibold);
  margin-top: 2px;
  padding: 2px 4px;
  background: rgba(245, 34, 45, 0.1);
  border-radius: 2px;
  white-space: nowrap;
}

.gantt-bar-cell {
  min-height: 56px;
  height: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #fff;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 6px 0;
}

.gantt-bar-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  padding: 4px 8px;
}

.gantt-bar-time {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.gantt-bar-start-time,
.gantt-bar-end-time {
  color: rgba(255, 255, 255, 0.95);
}

.gantt-bar-separator {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}

.gantt-bar-info {
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 8px;
  width: 100%;
}

.gantt-bar-progress {
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.gantt-bar-status {
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.gantt-bar-hours {
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}

.gantt-bar-cell.success {
  background: linear-gradient(135deg, #52C41A 0%, #73D13D 100%);
}

.gantt-bar-cell.warning {
  background: linear-gradient(135deg, #FFC53D 0%, #FFD666 100%);
}

.gantt-bar-cell.exception {
  background: linear-gradient(135deg, #FF4D4F 0%, #FF7875 100%);
}

.gantt-bar-cell:hover {
  opacity: 0.9;
  transform: scale(1.02);
}

:deep(.weekend-column) {
  background-color: #FFF7E6;
}

:deep(.holiday-column) {
  background: linear-gradient(135deg, #FFF1F0 0%, #FFCCC7 100%);
}

:deep(.el-table__fixed) {
  z-index: 2;
}

:deep(.el-table__body-wrapper) {
  overflow-x: auto;
}

.report-content {
  white-space: pre-line;
  line-height: var(--line-height-normal);
  text-align: left;
}

.report-content-text {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: var(--font-family-base);
  font-size: var(--font-size-base);
  line-height: var(--line-height-loose);
  color: var(--text-primary);
  padding: 8px 0;
}

/* 用户标签颜色样式 */
.user-tab-normal {
  color: #52C41A !important;
  font-weight: var(--font-weight-medium);
}

.user-tab-leave {
  color: var(--text-tertiary) !important;
  font-weight: var(--font-weight-medium);
}

.user-tab-gray {
  color: var(--text-tertiary) !important;
  opacity: 0.6;
  font-weight: var(--font-weight-medium);
}

/* 选中状态 */
:deep(.el-tabs__item.is-active .user-tab-normal),
:deep(.el-tabs__item.is-active .user-tab-leave),
:deep(.el-tabs__item.is-active .user-tab-gray) {
  color: var(--primary-color) !important;
  font-weight: var(--font-weight-semibold);
  opacity: 1;
}

/* 选中标签边框效果 */
:deep(.el-tabs__item.is-active) {
  border: 2px solid var(--primary-color);
  border-radius: var(--radius-sm);
  margin: 0 4px;
  padding: 0 16px;
  background: rgba(255, 36, 66, 0.05);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* 按钮样式 */
:deep(.el-button--primary) {
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
  border: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: var(--radius-md);
  padding: 8px 20px;
  font-weight: var(--font-weight-medium);
  box-shadow: 0 2px 4px rgba(255, 36, 66, 0.2);
  color: #000000 !important;
}

:deep(.el-button--primary span) {
  color: #000000 !important;
}

:deep(.el-button--primary:hover) {
  background: linear-gradient(135deg, var(--primary-dark) 0%, #C01A32 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(255, 36, 66, 0.3);
}

:deep(.el-button--primary:active) {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(255, 36, 66, 0.2);
}

:deep(.el-button--default) {
  border-color: var(--border-color);
  color: var(--text-secondary);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: var(--radius-md);
  padding: 8px 16px;
  font-weight: var(--font-weight-medium);
  background: var(--bg-primary);
}

:deep(.el-button--default:hover) {
  border-color: var(--primary-color);
  color: var(--primary-color);
  background: var(--primary-light);
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(255, 36, 66, 0.1);
}

:deep(.el-button--default:active) {
  transform: translateY(0);
}

/* 响应式适配 */
@media screen and (max-width: 1600px) {
  .overview-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media screen and (max-width: 1200px) {
  .overview-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .sidebar {
    width: 100px;
  }
  
  .sidebar :deep(.el-menu-item) {
    height: 48px;
    line-height: 48px;
    padding: 0 16px;
    margin: 4px 8px;
  }
}

@media screen and (max-width: 768px) {
  .app-root {
    flex-direction: column;
  }
  
  .sidebar {
    width: 100%;
    height: auto;
    position: relative;
    border-right: none;
    border-bottom: 1px solid rgba(232, 232, 232, 0.6);
  }
  
  .sidebar :deep(.el-menu) {
    display: flex;
    padding: 8px 0;
    overflow-x: auto;
  }
  
  .sidebar :deep(.el-menu-item) {
    flex-shrink: 0;
    margin: 4px 8px;
    height: 44px;
    line-height: 44px;
    padding: 0 12px;
  }
  
  .main-content {
    padding: 12px;
  }
  
  .overview-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
  
  .stat-card {
    min-height: 72px;
    padding: 10px 8px;
  }
  
  .stat-card :deep(.el-statistic__number) {
    font-size: var(--font-size-xl);
  }
  
  :deep(.el-tabs) {
    padding: 12px 14px 0 14px;
  }
  
  :deep(.el-tabs__item) {
    padding: 0 12px;
    font-size: var(--font-size-sm);
  }
  
  .card-header {
    height: 36px;
  }
  
  .content-card :deep(.el-card__header),
  .overview-card :deep(.el-card__header) {
    padding: 12px 14px;
  }
  
  .content-card :deep(.el-card__body),
  .overview-card :deep(.el-card__body) {
    padding: 14px;
  }
  
  :deep(.el-table th) {
    padding: 6px 0;
    height: 25px;
    font-size: var(--font-size-xs);
  }
  
  :deep(.el-table td) {
    padding: 6px 0;
    height: 28px;
    font-size: var(--font-size-sm);
  }
  
  :deep(.el-table .cell) {
    padding: 0 6px;
  }
}

@media screen and (max-width: 480px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }
  
  .stat-card {
    min-height: 64px;
  }
  
  .card-header .report-query .el-date-picker {
    width: 120px;
  }
  
  :deep(.el-button--primary),
  :deep(.el-button--default) {
    padding: 6px 12px;
    font-size: var(--font-size-sm);
  }
  
  .gantt-label {
    width: 160px;
    font-size: var(--font-size-sm);
  }
}

/* 标签样式 */
:deep(.el-tag) {
  border-radius: var(--radius-sm);
  padding: 4px 10px;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  line-height: var(--line-height-tight);
  border: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: default;
}

:deep(.el-tag:hover) {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

:deep(.el-tag--danger) {
  background: linear-gradient(135deg, #FF4D4F 0%, #F5222D 100%);
  color: #ffffff;
}

:deep(.el-tag--danger:hover) {
  background: linear-gradient(135deg, #F5222D 0%, #D9363E 100%);
  box-shadow: 0 2px 8px rgba(255, 77, 79, 0.3);
}

:deep(.el-tag--warning) {
  background: linear-gradient(135deg, #FF7A45 0%, #FA8C16 100%);
  color: #ffffff;
}

:deep(.el-tag--warning:hover) {
  background: linear-gradient(135deg, #FA8C16 0%, #D46B08 100%);
  box-shadow: 0 2px 8px rgba(255, 122, 69, 0.3);
}

:deep(.el-tag--success) {
  background: linear-gradient(135deg, #52C41A 0%, #389E0D 100%);
  color: #ffffff;
}

:deep(.el-tag--success:hover) {
  background: linear-gradient(135deg, #389E0D 0%, #237804 100%);
  box-shadow: 0 2px 8px rgba(82, 196, 26, 0.3);
}

/* 进度条样式 */
:deep(.el-progress) {
  margin-bottom: 8px;
}

:deep(.el-progress__text) {
  font-size: var(--font-size-sm) !important;
  font-weight: var(--font-weight-semibold);
  font-family: var(--font-family-number);
}

:deep(.el-progress-bar__inner) {
  background: var(--primary-color);
}

:deep(.el-progress.is-warning .el-progress-bar__inner) {
  background: #FF7A45;
}

:deep(.el-progress.is-exception .el-progress-bar__inner) {
  background: #FF4D4F;
}

/* 进度看板样式 */
.team-members-list {
  width: 100%;
}

.member-item {
  border: 1px solid rgba(232, 232, 232, 0.6);
  border-radius: var(--radius-md);
  margin-bottom: 12px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.member-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-color: rgba(255, 36, 66, 0.2);
}

.member-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: linear-gradient(135deg, #ffffff 0%, #fafafa 100%);
  cursor: pointer;
  transition: all 0.3s ease;
}

.member-summary:hover {
  background: linear-gradient(135deg, #ffffff 0%, var(--primary-light) 100%);
}

.member-name {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
}

.member-stats {
  display: flex;
  gap: 24px;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.delayed-stat {
  color: #FF4D4F;
  font-weight: var(--font-weight-medium);
}

.expand-icon {
  font-size: 18px;
  color: var(--text-tertiary);
  transition: transform 0.3s ease;
}

.expand-icon.expanded {
  transform: rotate(180deg);
  color: var(--primary-color);
}

.member-details {
  padding: 0;
  transition: all 0.3s ease;
  border-top: 1px solid rgba(232, 232, 232, 0.6);
}

.member-details :deep(.el-table) {
  border: none;
  border-radius: 0;
}

.member-details :deep(.el-table__header-wrapper) {
  border-bottom: 1px solid rgba(232, 232, 232, 0.6);
}

.member-details :deep(.el-table__body-wrapper) {
  max-height: 400px;
  overflow-y: auto;
}

.member-details :deep(.el-progress) {
  margin: 0;
}

/* 进度看板响应式适配 */
@media screen and (max-width: 1200px) {
  .member-stats {
    gap: 16px;
  }
}

@media screen and (max-width: 768px) {
  .member-summary {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .member-stats {
    width: 100%;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px 0;
  }
}

@media screen and (max-width: 480px) {
  .member-stats {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}

/* 日期选择器样式 */
:deep(.el-date-editor) {
  border-radius: var(--radius-sm);
}

:deep(.el-date-editor .el-input__wrapper) {
  border-radius: var(--radius-sm);
  transition: all 0.3s ease;
}

:deep(.el-date-editor .el-input__wrapper:hover) {
  border-color: var(--primary-color);
}

/* 统计卡片数值颜色 */
:deep(.el-statistic__number) {
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* 红色警告文字 */
.warning-red {
  color: #FF4D4F;
  font-weight: 600;
}

/* 橙色警告文字 */
.warning-orange {
  color: #FF7A45;
  font-weight: 600;
}

/* 黄色警告文字 */
.warning-yellow {
  color: #FFC53D;
  font-weight: 600;
}

/* 延期任务行样式 */
:deep(.delayed-row) {
  background-color: #fff1f0 !important;
}

:deep(.delayed-row:hover > td) {
  background-color: #ffccc7 !important;
}

/* 响应式布局 */
@media (max-width: 1200px) {
  .sidebar {
    width: 100px;
  }
  
  .sidebar :deep(.el-menu-item) {
    padding: 0 15px;
    font-size: 13px;
  }
  
  .overview-grid {
    grid-template-columns: repeat(6, 1fr);
  }
  
  .stat-card {
    min-height: 90px;
  }
  
  .stat-card :deep(.el-statistic__head) {
    font-size: 12px;
  }
  
  .stat-card :deep(.el-statistic__number) {
    font-size: 20px;
  }
}

@media (max-width: 768px) {
  .sidebar {
    width: 80px;
  }
  
  .sidebar :deep(.el-menu-item) {
    padding: 0 10px;
    font-size: 12px;
    height: 45px;
    line-height: 45px;
  }
  
  .overview-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
  
  .stat-card {
    min-height: 80px;
    padding: 8px 4px;
  }
  
  .stat-card :deep(.el-statistic__head) {
    font-size: 11px;
  }
  
  .stat-card :deep(.el-statistic__number) {
    font-size: 18px;
  }
}
</style>
