import axios from 'axios';

// 测试需求状态查询功能
async function testRequirementsProgress() {
  console.log('开始测试需求状态查询功能...');
  
  try {
    // 测试1: 获取所有数据
    console.log('\n测试1: 获取所有数据');
    const response = await axios.get('http://localhost:8081/api/agile/requirements-gantt/list');
    const allData = response.data;
    console.log(`获取到 ${allData.length} 条数据`);
    
    // 测试2: 检查数据结构
    console.log('\n测试2: 检查数据结构');
    if (allData.length > 0) {
      const firstItem = allData[0];
      console.log('数据结构包含以下字段:');
      console.log('- requirementId:', firstItem.requirementId);
      console.log('- requirementName:', firstItem.requirementName);
      console.log('- storyStatus:', firstItem.storyStatus);
      console.log('- totalConsumedHours:', firstItem.totalConsumedHours);
      console.log('- totalEstimatedHours:', firstItem.totalEstimatedHours);
    }
    
    // 测试3: 检查完成状态的数据
    console.log('\n测试3: 检查完成状态的数据');
    const completedData = allData.filter(item => item.storyStatus === '完成');
    console.log(`完成状态的数据: ${completedData.length} 条`);
    
    // 测试4: 检查未完成状态的数据
    console.log('\n测试4: 检查未完成状态的数据');
    const notCompletedData = allData.filter(item => item.storyStatus !== '完成');
    console.log(`未完成状态的数据: ${notCompletedData.length} 条`);
    
    console.log('\n测试完成!');
    return {
      total: allData.length,
      completed: completedData.length,
      notCompleted: notCompletedData.length
    };
  } catch (error) {
    console.error('测试失败:', error.message);
    return null;
  }
}

// 运行测试
testRequirementsProgress().then(result => {
  if (result) {
    console.log('\n测试结果:');
    console.log(`总数据量: ${result.total}`);
    console.log(`完成状态: ${result.completed}`);
    console.log(`未完成状态: ${result.notCompleted}`);
  }
});
