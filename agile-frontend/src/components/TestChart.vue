<script setup>
import { ref, onMounted } from 'vue'
import { Column } from '@antv/g2plot'

const chartInstance = ref(null)

onMounted(() => {
  initChart()
})

const initChart = () => {
  const chartContainer = document.getElementById('test-chart')
  if (!chartContainer) return
  
  // 测试数据
  const testData = [
    { user: '高翔', type: '未完成任务数', value: 5 },
    { user: '高翔', type: '剩余工时', value: 66 },
    { user: '高翔', type: '未解决Bug数', value: 2 },
    { user: '张洋', type: '未完成任务数', value: 3 },
    { user: '张洋', type: '剩余工时', value: 24 },
    { user: '张洋', type: '未解决Bug数', value: 1 },
    { user: '李华', type: '未完成任务数', value: 4 },
    { user: '李华', type: '剩余工时', value: 32 },
    { user: '李华', type: '未解决Bug数', value: 0 }
  ]
  
  try {
    // 创建图表
    chartInstance.value = new Column(chartContainer, {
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
      data: testData
    })
    
    chartInstance.value.render()
    console.log('测试图表渲染成功')
  } catch (error) {
    console.error('测试图表渲染失败:', error)
  }
}
</script>

<template>
  <div class="test-chart-container">
    <h3>测试图表</h3>
    <div id="test-chart" style="height: 400px; width: 100%; border: 1px solid #e8e8e8;"></div>
  </div>
</template>

<style scoped>
.test-chart-container {
  padding: 20px;
}
</style>
