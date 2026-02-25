<template>
  <div class="simple-gantt-chart">
    <div v-if="props.data.length === 0" class="no-data">
      暂无甘特图数据
    </div>
    <div v-else class="gantt-container">
      <!-- 图例 -->
      <div class="gantt-legend">
        <div class="legend-item">
          <span class="legend-color" style="background-color: #52c41a;"></span>
          <span class="legend-text">已完成</span>
        </div>
        <div class="legend-item">
          <span class="legend-color" style="background-color: #1890ff;"></span>
          <span class="legend-text">进行中</span>
        </div>
        <div class="legend-item">
          <span class="legend-color" style="background-color: #faad14;"></span>
          <span class="legend-text">未开始</span>
        </div>
        <div class="legend-item">
          <span class="legend-color" style="background-color: #f5222d;"></span>
          <span class="legend-text">延期</span>
        </div>
        <div class="legend-item">
          <span class="legend-color" style="background-color: #fa8c16;"></span>
          <span class="legend-text">滞后</span>
        </div>
      </div>
      
      <!-- 甘特图内容 -->
      <div class="gantt-content">
        <!-- 左侧任务名称 -->
        <div class="task-names">
          <div 
            v-for="item in props.data" 
            :key="item.requirementName" 
            class="task-name-item"
            :title="item.requirementName"
          >
            {{ item.requirementName }}
          </div>
        </div>
        
        <!-- 右侧甘特图 -->
        <div class="gantt-bars-container">
          <!-- 时间轴 -->
          <div class="gantt-timeline">
            <div 
              v-for="date in timelineDates" 
              :key="date.dateStr" 
              class="timeline-item"
            >
              {{ date.displayStr }}
            </div>
          </div>
          
          <!-- 任务条 -->
          <div class="gantt-bars">
            <div 
              v-for="item in props.data" 
              :key="item.requirementName" 
              class="gantt-bar-item"
            >
              <!-- 任务条 -->
              <div 
                class="gantt-bar"
                :style="getTaskBarStyle(item)"
                :title="`${item.requirementStatus} | ${item.requirementStartTime} 至 ${item.requirementEndTime} | 进度: ${Math.round(parseFloat(item.progress) * 100)}%`"
              >
                <!-- 进度条 -->
                <div 
                  class="gantt-progress"
                  :style="getProgressBarStyle(item)"
                ></div>
                <!-- 任务状态 -->
                <span class="task-status">{{ item.requirementStatus }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 底部信息 -->
      <div class="gantt-footer">
        <div class="footer-info">
          <span>任务总数: {{ props.data.length }}</span>
          <span>已完成: {{ completedCount }}</span>
          <span>进行中: {{ inProgressCount }}</span>
          <span>未开始: {{ notStartedCount }}</span>
          <span>延期/滞后: {{ delayedCount }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  height: {
    type: Number,
    default: 400
  }
})

// 计算任务统计
const completedCount = computed(() => {
  return props.data.filter(item => item.requirementStatus === '已完成').length
})

const inProgressCount = computed(() => {
  return props.data.filter(item => item.requirementStatus === '进行中').length
})

const notStartedCount = computed(() => {
  return props.data.filter(item => item.requirementStatus === '未开始').length
})

const delayedCount = computed(() => {
  return props.data.filter(item => ['延期', '滞后'].includes(item.requirementStatus)).length
})

// 生成时间轴日期
const timelineDates = computed(() => {
  if (props.data.length === 0) return []
  
  // 确保日期格式一致，避免因时间戳差异导致的问题
  const parseDate = (dateStr) => {
    if (!dateStr) {
      console.error('无效的日期字符串:', dateStr)
      return null
    }
    const date = new Date(dateStr)
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      console.error('无效的日期:', dateStr)
      return null
    }
    // 重置时间部分，只保留日期
    date.setHours(0, 0, 0, 0)
    return date
  }
  
  // 计算时间范围
  const allDates = []
  props.data.forEach(item => {
    const startDate = parseDate(item.requirementStartTime)
    const endDate = parseDate(item.requirementEndTime)
    if (startDate && endDate) {
      allDates.push(startDate, endDate)
    }
  })
  
  if (allDates.length === 0) {
    console.error('没有有效的日期数据')
    return []
  }
  
  const minTime = Math.min(...allDates.map(date => date.getTime()))
  const maxTime = Math.max(...allDates.map(date => date.getTime()))
  
  const startDate = new Date(minTime)
  const endDate = new Date(maxTime)
  
  // 添加3天的缓冲区
  startDate.setDate(startDate.getDate() - 3)
  endDate.setDate(endDate.getDate() + 3)
  
  // 生成日期数组
  const dates = []
  const currentDate = new Date(startDate)
  
  while (currentDate <= endDate) {
    const dateStr = currentDate.toISOString().split('T')[0]
    const displayStr = `${(currentDate.getMonth() + 1).toString().padStart(2, '0')}/${currentDate.getDate().toString().padStart(2, '0')}`
    dates.push({
      dateStr,
      displayStr
    })
    currentDate.setDate(currentDate.getDate() + 1)
  }
  
  return dates
})

// 每个日期项的固定宽度（单位：px）
const DATE_ITEM_WIDTH = 60

// 获取任务条样式
const getTaskBarStyle = (item) => {
  if (timelineDates.value.length === 0) return {}
  
  // 确保日期格式与时间轴一致
  const formatDate = (dateStr) => {
    if (!dateStr) {
      console.error('无效的日期字符串:', dateStr)
      return null
    }
    const date = new Date(dateStr)
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      console.error('无效的日期:', dateStr)
      return null
    }
    return date.toISOString().split('T')[0]
  }
  
  const startDateStr = formatDate(item.requirementStartTime)
  const endDateStr = formatDate(item.requirementEndTime)
  
  if (!startDateStr || !endDateStr) {
    console.error(`任务 ${item.requirementName} 的日期无效，跳过绘制`)
    return {
      backgroundColor: '#d9d9d9'
    }
  }
  
  // 查找任务开始时间在时间轴中的索引
  const startIndex = timelineDates.value.findIndex(date => date.dateStr === startDateStr)
  // 查找任务结束时间在时间轴中的索引
  const endIndex = timelineDates.value.findIndex(date => date.dateStr === endDateStr)
  
  // 如果找不到对应日期，返回默认样式
  if (startIndex === -1 || endIndex === -1) {
    console.warn(`任务 ${item.requirementName} 的日期不在时间轴范围内，开始索引: ${startIndex}, 结束索引: ${endIndex}`)
    return {
      backgroundColor: '#d9d9d9'
    }
  }
  
  // 计算任务开始位置（像素）
  const startPos = startIndex * DATE_ITEM_WIDTH
  
  // 计算任务持续宽度（像素）
  const durationColumns = endIndex - startIndex + 1
  const duration = durationColumns * DATE_ITEM_WIDTH
  
  // 获取状态颜色
  const statusColor = {
    '已完成': '#52c41a',
    '进行中': '#1890ff',
    '未开始': '#faad14',
    '延期': '#f5222d',
    '滞后': '#fa8c16',
    '正常': '#1890ff' // 添加正常状态的颜色
  }[item.requirementStatus] || '#d9d9d9'
  
  // 确保样式值是有效的数字
  const finalStartPos = isNaN(startPos) ? 0 : startPos
  const finalDuration = isNaN(duration) || duration < 0 ? DATE_ITEM_WIDTH : duration
  
  const style = {
    left: `${finalStartPos}px`,
    width: `${finalDuration}px`,
    backgroundColor: statusColor
  }
  
  return style
}

// 获取进度条样式
const getProgressBarStyle = (item) => {
  const progress = parseFloat(item.progress) * 100
  return {
    width: `${progress}%`
  }
}
</script>

<style scoped>
.simple-gantt-chart {
  width: 100%;
  height: 100%;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.no-data {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #999;
  font-size: 14px;
}

.gantt-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.gantt-legend {
  display: flex;
  padding: 12px 16px;
  background-color: #fafafa;
  border-bottom: 1px solid #e8e8e8;
  gap: 20px;
  flex-wrap: wrap;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #666;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.gantt-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.task-names {
  width: 200px;
  border-right: 1px solid #e8e8e8;
  overflow-y: auto;
  background-color: #fafafa;
}

.task-name-item {
  padding: 12px 16px;
  font-size: 12px;
  color: #333;
  border-bottom: 1px solid #e8e8e8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-name-item:last-child {
  border-bottom: none;
}

.gantt-bars-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: auto;
}

.gantt-timeline {
  display: flex;
  background-color: #fafafa;
  border-bottom: 1px solid #e8e8e8;
  padding: 8px 0;
  min-width: fit-content;
}

.timeline-item {
  width: 60px;
  text-align: center;
  font-size: 11px;
  color: #999;
  box-sizing: border-box;
}

.gantt-bars {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: fit-content;
}

.gantt-bar-item {
  position: relative;
  height: 40px;
  border-bottom: 1px solid #e8e8e8;
  overflow: hidden;
  width: 100%;
  min-width: 100%;
  box-sizing: border-box;
}

.gantt-bar-item:last-child {
  border-bottom: none;
}

.gantt-bar {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  padding: 0 8px;
  color: white;
  font-size: 11px;
  font-weight: 500;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.gantt-bar:hover {
  transform: scaleY(1.1);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.gantt-progress {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.3);
  transition: width 0.3s ease;
}

.task-status {
  position: relative;
  z-index: 1;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.gantt-footer {
  padding: 12px 16px;
  background-color: #fafafa;
  border-top: 1px solid #e8e8e8;
  font-size: 12px;
  color: #666;
}

.footer-info {
  display: flex;
  gap: 20px;
}

.footer-info span {
  display: flex;
  align-items: center;
}

/* 滚动条样式 */
.task-names::-webkit-scrollbar,
.gantt-bars-container::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.task-names::-webkit-scrollbar-track,
.gantt-bars-container::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.task-names::-webkit-scrollbar-thumb,
.gantt-bars-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.task-names::-webkit-scrollbar-thumb:hover,
.gantt-bars-container::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>