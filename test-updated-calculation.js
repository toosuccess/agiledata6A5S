import axios from 'axios';

// 创建axios实例
const api = axios.create({
  baseURL: 'http://localhost:8081/api/agile',
  timeout: 10000
});

// 测试更新后的工时计算逻辑
async function testUpdatedCalculation() {
  try {
    console.log('测试更新后的工时计算逻辑...');
    console.log('=====================================');
    
    // 调用任务清单接口获取高翔的任务
    const response = await api.get('/tasks', {
      params: { assignee: '高翔' }
    });
    
    const tasks = response.data;
    console.log(`获取到 ${tasks.length} 个任务`);
    console.log('\n任务明细:');
    
    let totalEstimated = 0;
    let totalSpent = 0;
    let totalRemainingOld = 0; // 旧逻辑计算的剩余工时
    let totalRemainingNew = 0; // 新逻辑计算的剩余工时
    
    tasks.forEach((task, index) => {
      const estimated = parseFloat(task.estimatedHours) || 0;
      const spent = parseFloat(task.spentHours) || 0;
      const remainingOld = estimated - spent;
      const remainingNew = Math.max(0, estimated - spent); // 新逻辑：剩余工时不能为负数
      
      totalEstimated += estimated;
      totalSpent += spent;
      totalRemainingOld += remainingOld;
      totalRemainingNew += remainingNew;
      
      console.log(`${index + 1}. 任务ID: ${task.taskId}`);
      console.log(`   任务名称: ${task.taskName}`);
      console.log(`   预计工时: ${estimated}`);
      console.log(`   已耗工时: ${spent}`);
      console.log(`   旧逻辑剩余: ${remainingOld}`);
      console.log(`   新逻辑剩余: ${remainingNew}`);
      console.log('');
    });
    
    console.log('\n计算结果对比:');
    console.log('=====================================');
    console.log(`总预计工时: ${totalEstimated}`);
    console.log(`总已耗工时: ${totalSpent}`);
    console.log(`旧逻辑总剩余: ${totalRemainingOld}`);
    console.log(`新逻辑总剩余: ${totalRemainingNew}`);
    console.log('=====================================');
    
    console.log('\n测试结论:');
    if (totalRemainingNew === 66) {
      console.log('✓ 新逻辑计算结果为66，与用户预期一致');
    } else {
      console.log('✗ 新逻辑计算结果与用户预期不一致');
    }
    
    return {
      totalEstimated,
      totalSpent,
      totalRemainingOld,
      totalRemainingNew
    };
  } catch (error) {
    console.error('测试失败:', error.message);
    return null;
  }
}

// 执行测试
testUpdatedCalculation();
