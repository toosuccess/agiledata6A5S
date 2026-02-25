// 模拟API返回的数据
const mockReportData = [
  {
    "reporterName": "吴建中",
    "reportDate": "2026-01-09",
    "leaveHours": 0,
    "totalReportHours": 8,
    "standardHoursAfterLeave": 8,
    "reportStandardization": "规范",
    "reportContentDetails": "[{\"类型\":\"报工\",\"报工内容\":\"完成任务开发\",\"报工工时\":8}]",
    "reportSummary": "今日工作：完成任务开发，修复了一个bug"
  },
  {
    "reporterName": "吴建中",
    "reportDate": "2026-01-08",
    "leaveHours": 0,
    "totalReportHours": 8,
    "standardHoursAfterLeave": 8,
    "reportStandardization": "规范",
    "reportContentDetails": "[{\"类型\":\"报工\",\"报工内容\":\"开发新功能\",\"报工工时\":8}]",
    "reportSummary": "今日工作：开发新功能，编写单元测试"
  }
];

// 测试前端表格渲染逻辑
function testReportSummaryRendering() {
  console.log("测试报工摘要渲染功能...");
  
  // 模拟表格行数据
  mockReportData.forEach((row, index) => {
    console.log(`\n第${index + 1}行数据：`);
    console.log(`- 报工人：${row.reporterName}`);
    console.log(`- 报工日期：${row.reportDate}`);
    console.log(`- 报工摘要：${row.reportSummary || '无'}`);
    
    // 验证reportSummary字段是否存在
    if ('reportSummary' in row) {
      console.log("✅ reportSummary字段存在");
      if (row.reportSummary) {
        console.log("✅ reportSummary字段有值");
      } else {
        console.log("⚠️ reportSummary字段为空");
      }
    } else {
      console.log("❌ reportSummary字段不存在");
    }
  });
  
  console.log("\n测试完成");
}

// 执行测试
testReportSummaryRendering();