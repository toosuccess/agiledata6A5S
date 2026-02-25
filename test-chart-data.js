// 测试图表数据生成
// 用于验证团队负载数据的格式是否正确

import api from './agile-frontend/src/utils/api.js';

async function testChartData() {
  console.log('开始测试图表数据生成...');
  console.log('=====================================');
  
  try {
    // 获取当前日期
    const currentDate = new Date().toISOString().split('T')[0];
    
    // 测试1: 获取人员列表
    console.log('测试1: 获取人员列表');
    const users = await api.getUserList(currentDate);
    console.log(`✓ 获取到 ${users.length} 个用户`);
    console.log('用户列表:', users.map(user => user.username));
    
    if (users.length === 0) {
      console.error('错误: 没有获取到用户数据');
      return;
    }
    
    // 测试2: 并行获取用户数据
    console.log('\n测试2: 并行获取用户数据');
    const userPromises = users.map(async (user) => {
      const userName = user.username;
      
      try {
        // 并行获取任务和Bug数据
        const [tasks, bugs] = await Promise.all([
          api.getTaskList(userName),
          api.getBugList(userName)
        ]);
        
        // 计算未完成任务数
        const taskCount = tasks.length;
        
        // 计算剩余工时
        let remainingHours = 0;
        for (const task of tasks) {
          const estimated = parseFloat(task.estimatedHours) || 0;
          const spent = parseFloat(task.spentHours) || 0;
          const taskRemaining = Math.max(0, estimated - spent);
          remainingHours += taskRemaining;
        }
        
        // 计算未解决Bug数
        const bugCount = bugs.length;
        
        return {
          user: userName,
          taskCount,
          remainingHours: Math.round(remainingHours * 10) / 10,
          bugCount
        };
      } catch (err) {
        console.error(`获取 ${userName} 数据失败:`, err);
        return {
          user: userName,
          taskCount: 0,
          remainingHours: 0,
          bugCount: 0
        };
      }
    });
    
    const teamLoadData = await Promise.all(userPromises);
    console.log(`✓ 获取到 ${teamLoadData.length} 个用户的负载数据`);
    console.log('团队负载数据:', teamLoadData);
    
    // 测试3: 生成图表数据
    console.log('\n测试3: 生成图表数据');
    const chartData = [];
    
    for (const item of teamLoadData) {
      chartData.push({
        user: item.user,
        type: '未完成任务数',
        value: item.taskCount
      });
      chartData.push({
        user: item.user,
        type: '剩余工时',
        value: item.remainingHours
      });
      chartData.push({
        user: item.user,
        type: '未解决Bug数',
        value: item.bugCount
      });
    }
    
    console.log(`✓ 生成了 ${chartData.length} 条图表数据`);
    console.log('图表数据:', chartData);
    
    // 验证图表数据格式
    console.log('\n测试4: 验证图表数据格式');
    if (chartData.length === 0) {
      console.error('错误: 图表数据为空');
    } else {
      const firstItem = chartData[0];
      console.log('第一条图表数据:', firstItem);
      
      // 验证必要字段
      const requiredFields = ['user', 'type', 'value'];
      const missingFields = requiredFields.filter(field => !firstItem.hasOwnProperty(field));
      
      if (missingFields.length > 0) {
        console.error('错误: 图表数据缺少必要字段:', missingFields);
      } else {
        console.log('✓ 图表数据格式正确');
      }
    }
    
    console.log('\n=====================================');
    console.log('测试完成!');
    console.log('=====================================');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

testChartData();
