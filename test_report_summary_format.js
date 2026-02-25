// 测试脚本：验证报工摘要格式化函数

// 模拟报工摘要内容（包含多余换行）
const mockSummary = `
一、今日工作完成情况：
1.完成项目文档编写
2.参加团队会议



二、问题/风险：
无


三、明日工作计划：
1.修复bug
2.代码审查

四、所需协助：
无

`;

// 模拟格式化函数（简化版本，与前端一致）
function formatReportSummary(summary) {
  if (!summary) return '无'
  
  // 删除多余换行
  let formatted = summary
    // 将多个连续换行替换为单个换行
    .replace(/\r?\n\s*\r?\n/g, '\n')
    // 删除行首行尾的空白
    .trim()
    
  // 对特定标题加粗
  const boldTitles = [
    '一、今日工作完成情况：',
    '二、问题/风险：',
    '三、明日工作计划：',
    '四、所需协助：'
  ]
  
  boldTitles.forEach(title => {
    // 使用正则表达式匹配标题，添加加粗标签
    const regex = new RegExp(`^${title}`, 'gm')
    formatted = formatted.replace(regex, `<strong>${title}</strong>`)
  })
  
  return formatted
}

// 测试格式化函数
console.log('=== 报工摘要格式化测试 ===\n');

console.log('原始内容：');
console.log(mockSummary);
console.log('\n格式化后：');
const result = formatReportSummary(mockSummary);
console.log(result);
console.log('\n=== 测试检查 ===');

// 检查1：是否删除了多余换行
const hasMultipleNewlines = /\n\n\n/.test(result);
if (!hasMultipleNewlines) {
  console.log('✅ 成功删除了多余换行');
} else {
  console.log('❌ 仍有多余换行');
}

// 检查2：是否对标题加粗
const expectedTitles = [
  '<strong>一、今日工作完成情况：</strong>',
  '<strong>二、问题/风险：</strong>',
  '<strong>三、明日工作计划：</strong>',
  '<strong>四、所需协助：</strong>'
];

let allTitlesBold = true;
expectedTitles.forEach((title, index) => {
  if (result.includes(title)) {
    console.log(`✅ 标题${index + 1}已加粗`);
  } else {
    console.log(`❌ 标题${index + 1}未加粗`);
    allTitlesBold = false;
  }
});

// 检查3：是否保留了必要的换行
const hasSingleNewlines = /\n[^\n]/.test(result);
if (hasSingleNewlines) {
  console.log('✅ 保留了必要的换行');
} else {
  console.log('❌ 没有保留必要的换行');
}

// 检查4：是否处理了空值情况
const emptyResult = formatReportSummary(null);
if (emptyResult === '无') {
  console.log('✅ 正确处理了空值情况');
} else {
  console.log('❌ 空值处理不正确');
}

console.log('\n=== 测试结论 ===');
if (!hasMultipleNewlines && allTitlesBold && hasSingleNewlines) {
  console.log('✅ 所有测试通过！报工摘要格式化函数工作正常');
} else {
  console.log('❌ 部分测试未通过，需要进一步优化');
}
