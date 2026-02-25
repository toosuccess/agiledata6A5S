// 性能测试脚本
// 用于测试团队负载页面的加载性能

import api from './agile-frontend/src/utils/api.js';
import axios from 'axios';

async function testPerformance() {
  console.log('开始性能测试...');
  console.log('=====================================');
  
  const startTime = Date.now();
  
  try {
    // 测试1: 获取人员列表
    console.log('测试1: 获取人员列表');
    const userStartTime = Date.now();
    const currentDate = new Date().toISOString().split('T')[0];
    const users = await api.getUserList(currentDate);
    const userEndTime = Date.now();
    console.log(`✓ 获取到 ${users.length} 个用户，耗时: ${userEndTime - userStartTime}ms`);
    
    // 测试2: 并行获取所有用户数据
    console.log('\n测试2: 并行获取所有用户数据');
    const parallelStartTime = Date.now();
    
    const userPromises = users.map(async (user) => {
      const userName = user.username;
      try {
        const [tasks, bugs] = await Promise.all([
          api.getTaskList(userName),
          api.getBugList(userName)
        ]);
        return {
          user: userName,
          taskCount: tasks.length,
          bugCount: bugs.length
        };
      } catch (err) {
        return {
          user: userName,
          taskCount: 0,
          bugCount: 0
        };
      }
    });
    
    const userData = await Promise.all(userPromises);
    const parallelEndTime = Date.now();
    console.log(`✓ 并行获取完成，耗时: ${parallelEndTime - parallelStartTime}ms`);
    
    // 测试3: 计算总耗时
    const endTime = Date.now();
    const totalTime = endTime - startTime;
    console.log('\n=====================================');
    console.log(`总测试耗时: ${totalTime}ms`);
    
    // 分析结果
    console.log('\n性能分析:');
    console.log('=====================================');
    console.log('1. 并行请求 vs 串行请求:');
    console.log('   - 优化前: 每个用户串行请求任务和Bug数据');
    console.log('   - 优化后: 所有用户并行请求，每个用户内部也并行请求任务和Bug数据');
    console.log('   - 预期提升: 取决于用户数量和网络延迟，理论上可提升数倍速度');
    
    console.log('\n2. 图表渲染优化:');
    console.log('   - 优化前: 每次数据变化都重新创建图表实例');
    console.log('   - 优化后: 重用图表实例，只更新数据');
    console.log('   - 预期提升: 减少DOM操作和图表初始化时间');
    
    console.log('\n3. 代码结构优化:');
    console.log('   - 移除了不必要的computed属性');
    console.log('   - 使用watch监听数据变化，自动更新图表');
    console.log('   - 简化了数据流转逻辑');
    
    console.log('\n测试结论:');
    console.log('=====================================');
    if (totalTime < 2000) {
      console.log('✓ 性能良好: 加载时间 < 2秒');
    } else if (totalTime < 5000) {
      console.log('⚠️ 性能一般: 加载时间 2-5秒');
    } else {
      console.log('❌ 性能较差: 加载时间 > 5秒');
    }
    
    console.log(`\n实际测试加载时间: ${totalTime}ms`);
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

testPerformance();
