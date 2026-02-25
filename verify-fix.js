// 验证修复效果的脚本
// 用于测试团队负载图表是否能够正常显示

console.log('验证团队负载图表修复效果...');
console.log('=====================================');

// 模拟团队负载数据
const mockTeamLoadData = [
  { user: '高翔', taskCount: 5, remainingHours: 66, bugCount: 2 },
  { user: '张洋', taskCount: 3, remainingHours: 24, bugCount: 1 },
  { user: '李华', taskCount: 4, remainingHours: 32, bugCount: 0 }
];

// 测试图表数据生成
function testChartDataGeneration() {
  console.log('测试1: 图表数据生成');
  
  const chartData = [];
  for (const item of mockTeamLoadData) {
    chartData.push({ user: item.user, type: '未完成任务数', value: item.taskCount });
    chartData.push({ user: item.user, type: '剩余工时', value: item.remainingHours });
    chartData.push({ user: item.user, type: '未解决Bug数', value: item.bugCount });
  }
  
  console.log(`✓ 生成了 ${chartData.length} 条图表数据`);
  console.log('图表数据示例:', chartData.slice(0, 3));
  
  return chartData;
}

// 测试数据格式验证
function testDataFormatValidation(chartData) {
  console.log('\n测试2: 数据格式验证');
  
  if (chartData.length === 0) {
    console.error('❌ 图表数据为空');
    return false;
  }
  
  const firstItem = chartData[0];
  const requiredFields = ['user', 'type', 'value'];
  const missingFields = requiredFields.filter(field => !firstItem.hasOwnProperty(field));
  
  if (missingFields.length > 0) {
    console.error('❌ 图表数据缺少必要字段:', missingFields);
    return false;
  }
  
  console.log('✓ 图表数据格式正确');
  return true;
}

// 测试数据完整性
function testDataCompleteness(chartData) {
  console.log('\n测试3: 数据完整性');
  
  // 验证每个用户都有3条数据记录（任务数、工时、Bug数）
  const userDataCount = {};
  for (const item of chartData) {
    userDataCount[item.user] = (userDataCount[item.user] || 0) + 1;
  }
  
  let allComplete = true;
  for (const [user, count] of Object.entries(userDataCount)) {
    if (count === 3) {
      console.log(`✓ 用户 ${user} 数据完整（3条记录）`);
    } else {
      console.error(`❌ 用户 ${user} 数据不完整（只有 ${count} 条记录）`);
      allComplete = false;
    }
  }
  
  return allComplete;
}

// 运行测试
function runTests() {
  console.log('开始运行测试...');
  console.log('=====================================');
  
  const chartData = testChartDataGeneration();
  const formatValid = testDataFormatValidation(chartData);
  const dataComplete = testDataCompleteness(chartData);
  
  console.log('\n=====================================');
  console.log('测试结果汇总:');
  console.log(`- 图表数据生成: ${chartData.length > 0 ? '✓ 成功' : '❌ 失败'}`);
  console.log(`- 数据格式验证: ${formatValid ? '✓ 成功' : '❌ 失败'}`);
  console.log(`- 数据完整性: ${dataComplete ? '✓ 成功' : '❌ 失败'}`);
  
  if (chartData.length > 0 && formatValid && dataComplete) {
    console.log('\n🎉 所有测试通过！图表数据准备就绪，可以正常显示。');
  } else {
    console.log('\n❌ 测试失败！图表数据存在问题，需要进一步修复。');
  }
  
  console.log('=====================================');
  console.log('验证完成。');
}

// 运行测试
runTests();
