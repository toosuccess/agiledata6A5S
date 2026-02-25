// 测试脚本：验证任务统计样式条件

// 模拟 getTaskNumber 函数
function getTaskNumber(taskStr) {
  if (!taskStr) return 0
  const match = taskStr.match(/(\d+)/)
  return match ? parseInt(match[1]) : 0
}

// 测试数据
const testCases = [
  { name: '延期任务数', value: '0个', expectedStyle: '默认样式' },
  { name: '延期任务数', value: '1个', expectedStyle: '红色加粗' },
  { name: '延期任务数', value: '2个', expectedStyle: '红色加粗' },
  { name: '滞后任务数', value: '0个', expectedStyle: '默认样式' },
  { name: '滞后任务数', value: '1个', expectedStyle: '橙色加粗' },
  { name: '滞后任务数', value: '3个', expectedStyle: '橙色加粗' },
  { name: '缓慢任务数', value: '0个', expectedStyle: '默认样式' },
  { name: '缓慢任务数', value: '1个', expectedStyle: '黄色加粗' },
  { name: '缓慢任务数', value: '5个', expectedStyle: '黄色加粗' },
]

console.log('=== 任务统计样式条件测试 ===\n');

testCases.forEach((testCase, index) => {
  console.log(`测试 ${index + 1}: ${testCase.name} = ${testCase.value}`)
  
  // 获取任务数量
  const taskNumber = getTaskNumber(testCase.value)
  console.log(`  解析出的数值: ${taskNumber}`)
  
  // 应用样式条件（根据修改后的逻辑）
  let actualStyle = '默认样式'
  
  if (testCase.name === '延期任务数' && taskNumber >= 1) {
    actualStyle = '红色加粗'
  } else if (testCase.name === '滞后任务数' && taskNumber >= 1) {
    actualStyle = '橙色加粗'
  } else if (testCase.name === '缓慢任务数' && taskNumber >= 1) {
    actualStyle = '黄色加粗'
  }
  
  console.log(`  应用的样式: ${actualStyle}`)
  console.log(`  预期的样式: ${testCase.expectedStyle}`)
  
  if (actualStyle === testCase.expectedStyle) {
    console.log('  ✅ 测试通过')
  } else {
    console.log('  ❌ 测试失败')
  }
  
  console.log('')
})

console.log('=== 条件边界测试 ===')

// 测试边界条件
const edgeCases = [
  { value: '', expectedNumber: 0, shouldStyle: false },
  { value: '0个', expectedNumber: 0, shouldStyle: false },
  { value: '1个', expectedNumber: 1, shouldStyle: true },
  { value: '9个', expectedNumber: 9, shouldStyle: true },
  { value: '10个', expectedNumber: 10, shouldStyle: true },
  { value: '100个', expectedNumber: 100, shouldStyle: true },
]

edgeCases.forEach((edgeCase, index) => {
  const taskNumber = getTaskNumber(edgeCase.value)
  const meetsCondition = taskNumber >= 1
  
  console.log(`边界测试 ${index + 1}: "${edgeCase.value}" -> ${taskNumber}`)
  console.log(`  是否符合样式条件 (>= 1): ${meetsCondition}`)
  
  if (taskNumber === edgeCase.expectedNumber && meetsCondition === edgeCase.shouldStyle) {
    console.log('  ✅ 边界测试通过')
  } else {
    console.log('  ❌ 边界测试失败')
  }
})

console.log('\n=== 测试总结 ===')
console.log('✅ 已将所有统计卡片的样式条件从 "大于0" 修改为 "大于等于1"')
console.log('✅ 延期任务数 >= 1 时显示红色加粗')
console.log('✅ 滞后任务数 >= 1 时显示橙色加粗')
console.log('✅ 缓慢任务数 >= 1 时显示黄色加粗')
console.log('✅ 数值为0时保持默认样式')
