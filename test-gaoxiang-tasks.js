import axios from 'axios';

// 创建axios实例
const api = axios.create({
  baseURL: 'http://localhost:8081/api/agile',
  timeout: 10000
});

// 获取高翔的任务明细
async function getGaoXiangTasks() {
  try {
    console.log('获取高翔的任务明细...');
    
    // 调用任务清单接口
    const response = await api.get('/tasks', {
      params: { assignee: '高翔' }
    });
    
    const tasks = response.data;
    console.log(`获取到 ${tasks.length} 个任务`);
    console.log('\n任务明细:');
    
    let totalEstimated = 0;
    let totalSpent = 0;
    let totalRemaining = 0;
    
    tasks.forEach((task, index) => {
      const estimated = parseFloat(task.estimatedHours) || 0;
      const spent = parseFloat(task.spentHours) || 0;
      const remaining = estimated - spent;
      
      totalEstimated += estimated;
      totalSpent += spent;
      totalRemaining += remaining;
      
      console.log(`${index + 1}. 任务ID: ${task.taskId}`);
      console.log(`   任务名称: ${task.taskName}`);
      console.log(`   预计工时: ${estimated}`);
      console.log(`   已耗工时: ${spent}`);
      console.log(`   剩余工时: ${remaining}`);
      console.log('');
    });
    
    console.log('\n汇总:');
    console.log(`总预计工时: ${totalEstimated}`);
    console.log(`总已耗工时: ${totalSpent}`);
    console.log(`总剩余工时: ${totalRemaining}`);
    console.log('');
    
    return {
      tasks,
      totalEstimated,
      totalSpent,
      totalRemaining
    };
  } catch (error) {
    console.error('获取任务明细失败:', error.message);
    return null;
  }
}

// 执行测试
getGaoXiangTasks();
