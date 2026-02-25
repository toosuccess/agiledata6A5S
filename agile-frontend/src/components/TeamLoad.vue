<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import api from '../utils/api'
import { Column } from '@antv/g2plot'
import { ElMessage } from 'element-plus'

const loading = ref(true)
const error = ref('')
const userList = ref([])
const teamLoadData = ref([])
const chartInstance = ref(null)
const showDetailDialog = ref(false)
const selectedUserDetail = ref(null)

// 迭代相关状态
const latestSprint = ref(null)
const workingDaysCount = ref(0)
const baseHours = ref(0)
const showBaseLine = ref(false)
const sprintEndDate = ref('') // 存储迭代截止时间

// 对话框相关状态
const dialogType = ref('') // 对话框类型：'未完成任务数' | '剩余工时' | '未解决Bug数'
const selectedUserName = ref('') // 选中的用户名
const dialogTitle = ref('') // 对话框标题
const detailData = ref([]) // 明细数据列表

// 获取最新迭代信息
const getLatestSprint = async () => {
  try {
    const sprints = await api.getAllSprints()
    console.log('获取到的所有迭代:', sprints)
    
    if (sprints && sprints.length > 0) {
      // 按结束时间排序，获取最新的迭代
      const sortedSprints = sprints.sort((a, b) => {
        // 处理字段名差异：enddate 或 endDate
        const endDateA = new Date(a.enddate || a.endDate)
        const endDateB = new Date(b.enddate || b.endDate)
        return endDateB - endDateA
      })
      console.log('排序后的迭代:', sortedSprints)
      latestSprint.value = sortedSprints[0]
      console.log('最新迭代:', sortedSprints[0])
      return sortedSprints[0]
    } else {
      console.log('无迭代数据')
      return null
    }
  } catch (err) {
    console.error('获取迭代信息失败:', err)
    return null
  }
}

// 计算工作日天数（排除周末和节假日）
const getWorkingDaysCount = (startDate, endDate) => {
  console.log('计算工作日天数:', startDate, '到', endDate)
  
  const start = new Date(startDate)
  const end = new Date(endDate)
  
  // 处理日期，只保留年月日部分
  start.setHours(0, 0, 0, 0)
  end.setHours(23, 59, 59, 999)
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  // 处理迭代已结束的情况
  if (end < today) {
    console.log('迭代已结束，返回0')
    return 0
  }
  
  let count = 0
  const current = new Date(start)
  
  // 2026年节假日（示例数据，实际应从API获取）
  const holidays = [
    '2026-01-01', // 元旦
    '2026-02-15', '2026-02-16', '2026-02-17', '2026-02-18', '2026-02-19', '2026-02-20', '2026-02-21', '2026-02-22', '2026-02-23', // 春节（腊月二十八至正月初七）
    '2026-04-04', // 清明节
    '2026-05-01', '2026-05-02', '2026-05-03', // 劳动节
    '2026-06-25', // 端午节
    '2026-09-29', '2026-09-30', '2026-10-01', '2026-10-02', '2026-10-03', '2026-10-04', '2026-10-05', // 国庆节
  ]
  
  // 2026年补班（示例数据，实际应从API获取）
  const workdays = [
    '2026-01-04', // 元旦补班
    '2026-02-14', '2026-02-28', // 春节补班（2月14日周六、2月28日周日）
    '2026-04-05', // 清明节补班
    '2026-04-26', // 劳动节补班
    '2026-05-04', // 劳动节补班
    '2026-09-27', // 国庆节补班
    '2026-10-11', // 国庆节补班
  ]
  
  console.log('开始计算:', start.toISOString(), '到', end.toISOString())
  
  while (current <= end) {
    const dateStr = current.toISOString().split('T')[0]
    const dayOfWeek = current.getDay()
    
    // 检查是否是周末
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
    // 检查是否是节假日
    const isHoliday = holidays.includes(dateStr)
    // 检查是否是补班
    const isWorkday = workdays.includes(dateStr)
    
    const isWorkingDay = (!isWeekend && !isHoliday) || isWorkday
    console.log(`${dateStr} (${['周日', '周一', '周二', '周三', '周四', '周五', '周六'][dayOfWeek]}) - 周末:${isWeekend}, 节假日:${isHoliday}, 补班:${isWorkday}, 工作日:${isWorkingDay}`)
    
    if (isWorkingDay) {
      count++
    }
    
    // 移到下一天
    current.setDate(current.getDate() + 1)
  }
  
  console.log('计算结果:', count, '个工作日')
  return count
}

// 计算基准工时
const calculateBaseHours = async () => {
  try {
    console.log('=== 开始计算基准工时 ===')
    const sprint = await getLatestSprint()
    console.log('获取到的迭代:', sprint)
    
    if (sprint) {
      // 以当前日期作为计算起点
      const currentDate = new Date().toISOString().split('T')[0]
      // 处理字段名差异：enddate 或 endDate
      const endDate = sprint.enddate || sprint.endDate
      console.log('当前日期:', currentDate)
      console.log('迭代结束日期:', endDate)
      
      const days = getWorkingDaysCount(currentDate, endDate)
      console.log('工作日天数:', days)
      workingDaysCount.value = days
      
      // 存储迭代截止时间
      sprintEndDate.value = endDate
      
      // 计算基准工时（工作日 * 8小时）
      baseHours.value = days * 8
      showBaseLine.value = baseHours.value > 0
      console.log('基准工时:', baseHours.value)
      console.log('是否显示基准线:', showBaseLine.value)
      
      return baseHours.value
    } else {
      console.log('无迭代数据，不显示基准线')
      // 无迭代数据时，不显示基准线
      baseHours.value = 0
      showBaseLine.value = false
      return baseHours.value
    }
  } catch (err) {
    console.error('计算基准工时失败:', err)
    // 错误时不显示基准线
    baseHours.value = 0
    showBaseLine.value = false
    return baseHours.value
  }
}

// 计算团队负载数据
const calculateTeamLoad = async () => {
  loading.value = true
  error.value = ''
  
  try {
    // 并行获取基准工时和团队负载数据
    const [baseHoursResult] = await Promise.all([
      calculateBaseHours(),
      // 团队负载数据计算
      (async () => {
        // 获取当前日期
        const currentDate = new Date().toISOString().split('T')[0]
        
        // 获取人员列表
        let users = await api.getUserList(currentDate)
        userList.value = users
        
        // 定义需要排在最后的用户列表
        const grayedOutUsers = ['冯磊', '凌翔', '吴奇', '卞静静', '殷园']
        const lastUser = '吴建中'
        const secondLastUser = '张师琲'
        const thirdLastUser = '王玉明'
        
        // 对用户列表进行排序，将指定用户排在最后
        users = users.sort((a, b) => {
          const aIsGrayedOut = grayedOutUsers.includes(a.username)
          const bIsGrayedOut = grayedOutUsers.includes(b.username)
          const aIsLast = a.username === lastUser
          const bIsLast = b.username === lastUser
          const aIsSecondLast = a.username === secondLastUser
          const bIsSecondLast = b.username === secondLastUser
          const aIsThirdLast = a.username === thirdLastUser
          const bIsThirdLast = b.username === thirdLastUser
          
          // 普通用户在前，灰色用户次之，王玉明在倒数第三，张师琲在倒数第二，吴建中在最后
          if (aIsLast) {
            return 1 // a是吴建中，排在最后
          } else if (bIsLast) {
            return -1 // b是吴建中，a排在前面
          } else if (aIsSecondLast) {
            return 1 // a是张师琲，排在倒数第二
          } else if (bIsSecondLast) {
            return -1 // b是张师琲，a排在前面
          } else if (aIsThirdLast) {
            return 1 // a是王玉明，排在倒数第三
          } else if (bIsThirdLast) {
            return -1 // b是王玉明，a排在前面
          } else if (aIsGrayedOut && !bIsGrayedOut) {
            return 1 // a是灰色用户，排在普通用户后面
          } else if (!aIsGrayedOut && bIsGrayedOut) {
            return -1 // b是灰色用户，a排在前面
          } else {
            return 0 // 保持原顺序
          }
        })
        
        // 并行计算每个员工的负载数据
        const userPromises = users.map(async (user) => {
          const userName = user.username
          
          try {
            // 并行获取任务和Bug数据
            const [tasks, bugs] = await Promise.all([
              api.getTaskList(userName),
              api.getBugList(userName)
            ])
            
            // 计算未完成任务数
            const taskCount = tasks.length
            
            // 计算剩余工时
            let remainingHours = 0
            for (const task of tasks) {
              const estimated = parseFloat(task.estimatedHours) || 0
              const spent = parseFloat(task.spentHours) || 0
              const taskRemaining = Math.max(0, estimated - spent) // 剩余工时不能为负数
              remainingHours += taskRemaining
            }
            
            // 计算未解决Bug数
            const bugCount = bugs.length
            
            return {
              user: userName,
              taskCount,
              remainingHours: Math.round(remainingHours * 10) / 10, // 保留一位小数
              bugCount
            }
          } catch (err) {
            console.error(`获取 ${userName} 负载数据失败:`, err)
            // 即使单个用户数据获取失败，也返回默认值
            return {
              user: userName,
              taskCount: 0,
              remainingHours: 0,
              bugCount: 0
            }
          }
        })
        
        // 等待所有用户数据计算完成
        const loadData = await Promise.all(userPromises)
        teamLoadData.value = loadData
      })()
    ])
  } catch (err) {
    console.error('获取团队负载数据失败:', err)
    error.value = '获取数据失败，请重试'
    
    // API请求失败时，设置默认的测试数据
    teamLoadData.value = [
      { user: '高翔', taskCount: 5, remainingHours: 66, bugCount: 2 },
      { user: '张洋', taskCount: 3, remainingHours: 24, bugCount: 1 },
      { user: '李华', taskCount: 4, remainingHours: 32, bugCount: 0 },
      { user: '王玉明', taskCount: 2, remainingHours: 16, bugCount: 0 },
      { user: '张师琲', taskCount: 1, remainingHours: 8, bugCount: 0 },
      { user: '吴建中', taskCount: 0, remainingHours: 0, bugCount: 0 }
    ]
    
    // 设置默认基准工时（示例）
    baseHours.value = 40
    showBaseLine.value = true
  } finally {
    loading.value = false
  }
}

// 图表配置
const chartConfig = computed(() => {
  return {
    data: teamLoadData.value,
    xField: 'user',
    yField: 'value',
    seriesField: 'type',
    isGroup: true,
    label: {
      position: 'middle',
      style: {
        fill: '#fff',
        opacity: 0.6
      }
    },
    color: ['#1890ff', '#52c41a', '#faad14'],
    tooltip: {
      formatter: (datum) => {
        return {
          name: datum.user,
          value: datum.value
        }
      }
    }
  }
})

// 准备图表数据
const chartData = computed(() => {
  const data = []
  
  for (const item of teamLoadData.value) {
    data.push({
      user: item.user,
      type: '未完成任务数',
      value: item.taskCount
    })
    data.push({
      user: item.user,
      type: '剩余工时',
      value: item.remainingHours
    })
    data.push({
      user: item.user,
      type: '未解决Bug数',
      value: item.bugCount
    })
  }
  
  return data
})

// 处理图表点击事件
const handleChartClick = async (event) => {
  console.log('=== 图表点击事件 ===')
  console.log('event:', event)
  console.log('event.data:', event.data)
  
  // 从事件数据中获取用户信息和类型
  // event.data 的结构是 {mappingData, data, x, y, color}
  // 实际的图表数据在 event.data.data 中
  let userName = null
  let clickType = null
  
  if (event.data) {
    // 获取实际的图表数据 - 使用 toRaw 解析 Vue Proxy 对象
    let chartData = event.data.data || event.data
    console.log('原始 chartData:', chartData)
    
    // 如果是 Proxy 对象，尝试解析
    if (chartData && typeof chartData === 'object') {
      try {
        // 尝试直接访问属性
        userName = chartData.user
        clickType = chartData.type
        console.log('直接访问 user:', userName, 'type:', clickType)
        
        // 如果直接访问失败，尝试使用 JSON 解析
        if (!userName) {
          const parsed = JSON.parse(JSON.stringify(chartData))
          console.log('JSON 解析后的 chartData:', parsed)
          userName = parsed.user
          clickType = parsed.type
        }
      } catch (e) {
        console.error('解析 chartData 失败:', e)
      }
    }
  }
  
  console.log('获取到的用户名:', userName, '点击类型:', clickType)
  
  if (!userName) {
    console.log('未获取到用户名，不显示对话框')
    return
  }
  
  // 根据点击类型获取不同的详细数据
  dialogType.value = clickType || '未完成任务数'
  selectedUserName.value = userName
  
  try {
    if (clickType === '未解决Bug数') {
      // 获取Bug明细列表
      console.log('获取Bug明细列表:', userName)
      const bugs = await api.getBugList(userName)
      detailData.value = bugs
      dialogTitle.value = `${userName} 的Bug明细`
    } else if (clickType === '剩余工时') {
      // 获取剩余任务清单明细
      console.log('获取任务清单明细:', userName)
      const tasks = await api.getTaskList(userName)
      detailData.value = tasks
      dialogTitle.value = `${userName} 的任务明细`
    } else {
      // 默认显示任务数明细（也是任务列表）
      console.log('获取任务数明细:', userName)
      const tasks = await api.getTaskList(userName)
      detailData.value = tasks
      dialogTitle.value = `${userName} 的任务明细`
    }
    
    showDetailDialog.value = true
    console.log('显示明细对话框:', dialogTitle.value)
  } catch (err) {
    console.error('获取明细数据失败:', err)
    ElMessage.error('获取明细数据失败')
  }
}

// 日期格式化函数
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return '-'
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  } catch (e) {
    console.error('日期格式化失败:', dateStr, e)
    return '-'
  }
}

// 获取任务行样式类名
const getTaskRowClass = (row) => {
  if (row.progressStatus === '延期') {
    return 'delayed-task-row'
  }
  return ''
}

// 获取进度状态样式类名
const getProgressStatusClass = (status) => {
  if (status === '延期') {
    return 'status-delayed'
  } else if (status === '临期') {
    return 'status-warning'
  }
  return ''
}

// 初始化图表
const initChart = () => {
  console.log('=== 初始化图表 ===')
  console.log('teamLoadData:', teamLoadData.value)
  console.log('showBaseLine:', showBaseLine.value)
  console.log('baseHours:', baseHours.value)
  
  if (teamLoadData.value.length === 0) {
    console.log('团队负载数据为空，不初始化图表')
    return
  }
  
  const chartContainer = document.getElementById('team-load-chart')
  if (!chartContainer) {
    console.log('图表容器不存在，不初始化图表')
    return
  }
  
  // 计算Y轴最大值，确保基准线能够显示
  const maxValue = Math.max(
    ...chartData.value.map(d => d.value),
    baseHours.value
  )
  const yAxisMax = Math.ceil(maxValue * 1.1) // 增加10%的边距
  console.log('Y轴最大值:', yAxisMax)
  
  // 构建图表配置
  const chartOptions = {
    xField: 'user',
    yField: 'value',
    seriesField: 'type',
    isGroup: true,
    label: {
      position: 'middle',
      style: {
        fill: '#fff',
        opacity: 0.6
      }
    },
    color: ['#1890ff', '#52c41a', '#faad14'],
    tooltip: {
      formatter: (datum) => {
        return {
          name: datum.user,
          value: datum.value
        }
      }
    },
    data: chartData.value,
    // 配置Y轴，确保基准线能够显示
    yAxis: {
      max: yAxisMax
    },
    // 添加点击事件
    interactions: [
      {
        type: 'element-active'
      }
    ]
  }
  
  // 添加基准线配置
  console.log('检查基准线条件:', showBaseLine.value, baseHours.value)
  if (showBaseLine.value && baseHours.value > 0) {
    console.log('添加基准线配置:', baseHours.value)
    // 格式化截止时间显示
    const endDateStr = sprintEndDate.value ? new Date(sprintEndDate.value).toLocaleDateString('zh-CN') : ''
    chartOptions.annotations = [
      {
        type: 'line',
        start: ['min', baseHours.value],
        end: ['max', baseHours.value],
        style: {
          stroke: '#ff4d4f',
          lineWidth: 2,
          lineDash: [5, 5]
        },
        text: {
          content: `基准工时: ${baseHours.value}h (截止: ${endDateStr})`,
          position: 'start',
          offsetY: -10,
          style: {
            fill: '#ff4d4f',
            fontSize: 12,
            fontWeight: 'bold'
          }
        }
      }
    ]
  } else {
    console.log('不显示基准线')
  }
  
  console.log('图表配置:', chartOptions)
  
  if (chartInstance.value) {
    // 更新现有图表
    console.log('更新现有图表')
    chartInstance.value.update(chartOptions)
    
    // 重新绑定点击事件（因为update可能会重置事件）
    console.log('重新绑定点击事件')
    chartInstance.value.off('element:click') // 先移除旧的事件监听
    chartInstance.value.on('element:click', (event) => {
      console.log('图表点击事件触发:', event)
      handleChartClick(event)
    })
  } else {
    // 创建新图表
    console.log('创建新图表')
    chartInstance.value = new Column(chartContainer, chartOptions)
    
    // 绑定点击事件 - 在图表实例创建后绑定
    console.log('绑定点击事件')
    chartInstance.value.on('element:click', (event) => {
      console.log('图表点击事件触发:', event)
      handleChartClick(event)
    })
    
    chartInstance.value.render()
  }
}

// 组件挂载时加载数据
onMounted(async () => {
  await calculateTeamLoad()
  initChart()
})

// 监听基准工时和截止时间变化，更新图表
watch([baseHours, showBaseLine, sprintEndDate], () => {
  initChart()
}, { deep: true })
</script>

<template>
  <div class="team-load">
    <!-- 错误提示 -->
    <el-alert 
      v-if="error" 
      :title="error" 
      type="error" 
      show-icon 
      style="margin: 16px;"
    />
    
    <!-- 数据加载中 -->
    <el-skeleton 
      v-if="loading" 
      :rows="10" 
      animated 
      style="margin: 16px;"
    />
    
    <!-- 图表容器 -->
    <el-card v-else class="card content-card">
      <template #header>
        <div class="card-header">
          <span>团队负载统计</span>
        </div>
      </template>
      
      <div v-if="teamLoadData.length === 0" class="empty-view">
        <span>暂无数据</span>
      </div>
      
      <div v-else>
        <!-- 图表 -->
        <div id="team-load-chart" style="height: 500px; width: 100%; background-color: #f9f9f9; border: 1px solid #e8e8e8; border-radius: 4px;"></div>
        
        <!-- 数据表格 -->
        <div style="width: 100%; margin-top: 20px; overflow-x: auto;">
          <el-table :data="teamLoadData" style="width: 480px;">
            <el-table-column prop="user" label="员工姓名" width="120"></el-table-column>
            <el-table-column prop="taskCount" label="未完成任务数" width="120"></el-table-column>
            <el-table-column prop="remainingHours" label="剩余工时" width="120"></el-table-column>
            <el-table-column prop="bugCount" label="未解决Bug数" width="120"></el-table-column>
          </el-table>
        </div>
      </div>
    </el-card>
    
    <!-- 明细数据对话框 -->
    <el-dialog
      v-model="showDetailDialog"
      :title="dialogTitle"
      width="1400px"
      :close-on-click-modal="false"
    >
      <div v-if="detailData && detailData.length > 0">
        <!-- Bug明细列表 -->
        <div v-if="dialogType === '未解决Bug数'">
          <el-table :data="detailData" style="width: 100%" max-height="500">
            <el-table-column prop="bugId" label="Bug ID" width="100"></el-table-column>
            <el-table-column prop="bugTitle" label="Bug标题" min-width="250"></el-table-column>
            <el-table-column prop="bugStatus" label="状态" width="100"></el-table-column>
            <el-table-column prop="createTime" label="提出时间" width="120">
              <template #default="scope">
                {{ formatDate(scope.row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column prop="executionName" label="所属迭代" min-width="150">
              <template #default="scope">
                {{ scope.row.executionName || '-' }}
              </template>
            </el-table-column>
          </el-table>
        </div>
        
        <!-- 任务明细列表 -->
        <div v-else>
          <el-table 
            :data="detailData" 
            style="width: 100%" 
            max-height="500"
            :row-class-name="getTaskRowClass"
          >
            <el-table-column prop="taskId" label="任务ID" width="100"></el-table-column>
            <el-table-column prop="taskName" label="任务名称" min-width="200"></el-table-column>
            <el-table-column prop="requirementName" label="需求名称" min-width="150">
              <template #default="scope">
                {{ scope.row.requirementName || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="sprintName" label="所属迭代" min-width="150">
              <template #default="scope">
                {{ scope.row.sprintName || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="plannedStartDate" label="计划开始时间" width="120">
              <template #default="scope">
                {{ formatDate(scope.row.plannedStartDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="plannedEndDate" label="计划结束时间" width="120">
              <template #default="scope">
                {{ formatDate(scope.row.plannedEndDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="estimatedHours" label="预估工时" width="100"></el-table-column>
            <el-table-column prop="spentHours" label="已报工时" width="100"></el-table-column>
            <el-table-column prop="taskStatus" label="状态" width="100"></el-table-column>
            <el-table-column prop="progressStatus" label="进度状态" width="100">
              <template #default="scope">
                <span :class="getProgressStatusClass(scope.row.progressStatus)">
                  {{ scope.row.progressStatus || '-' }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <div v-else>
        <el-empty description="暂无详细数据"></el-empty>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showDetailDialog = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.team-load {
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
  margin: 16px;
  flex-wrap: wrap;
}

.title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  letter-spacing: 0.2px;
  color: var(--text-primary);
  font-family: var(--font-family-base);
  margin: 0;
}

.sub {
  margin-top: 6px;
  font-size: var(--font-size-sm);
  color: var(--text-tertiary);
  font-family: var(--font-family-base);
  margin: 0;
}

.card {
  background: var(--bg-primary);
  border: 1px solid rgba(232, 232, 232, 0.8);
  border-radius: var(--radius-lg);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  margin: 0 16px 16px 16px;
}

.card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06);
  transform: translateY(-2px);
  border-color: rgba(255, 36, 66, 0.2);
}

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
  padding: 20px;
  height: calc(100% - 58px);
  display: flex;
  flex-direction: column;
}

.empty-view {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
  color: var(--text-tertiary);
  font-size: var(--font-size-md);
}

/* 修复表格对齐问题 */
.content-card :deep(.el-table) {
  display: table !important;
  width: 100% !important;
}

.content-card :deep(.el-table__header-wrapper) {
  overflow: hidden;
}

.content-card :deep(.el-table__body-wrapper) {
  overflow: auto;
}

.content-card :deep(.el-table__header) {
  width: 100% !important;
}

.content-card :deep(.el-table__body) {
  width: 100% !important;
}

/* 延期任务行样式 */
:deep(.delayed-task-row) {
  background-color: #fff1f0 !important;
}

:deep(.delayed-task-row:hover) {
  background-color: #ffccc7 !important;
}

/* 进度状态样式 */
.status-delayed {
  color: #ff4d4f;
  font-weight: bold;
}

.status-warning {
  color: #faad14;
  font-weight: bold;
}
</style>