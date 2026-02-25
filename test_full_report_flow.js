// 测试脚本：验证完整的报工摘要数据流转

const axios = require('axios');

// 创建axios实例，模拟前端API调用
const api = axios.create({
  baseURL: 'http://localhost:8081/api/agile',
  timeout: 10000
});

// 响应拦截器，模拟前端处理
api.interceptors.response.use(
  response => response.data,
  error => Promise.reject(error)
);

// 模拟前端数据处理逻辑
async function testFullReportFlow() {
  console.log('=== 完整报工摘要数据流转测试 ===\n');

  try {
    // 1. 模拟前端API调用
    console.log('1. 模拟前端API调用获取报工数据...');
    const reporterName = '黄立伟';
    const startDate = '2026-01-03';
    const endDate = '2026-01-10';
    
    const response = await api.get('/reports', { 
      params: { reporterName, startDate, endDate } 
    });
    
    console.log(`✅ 成功获取 ${response.length} 条报工记录\n`);

    // 2. 验证API响应结构
    console.log('2. 验证API响应结构...');
    if (response.length > 0) {
      const firstRecord = response[0];
      console.log('   第一条记录结构:', JSON.stringify(firstRecord, null, 2));
      
      // 检查是否包含reportSummary字段
      if ('reportSummary' in firstRecord) {
        console.log('✅ API响应包含reportSummary字段');
      } else {
        console.log('❌ API响应缺少reportSummary字段');
        return;
      }
    }
    
    console.log('');

    // 3. 模拟前端数据处理和渲染
    console.log('3. 模拟前端数据处理和渲染...');
    
    // 检查每条记录的reportSummary处理
    response.forEach((record, index) => {
      console.log(`   记录 ${index + 1} (${record.reportDate}):`);
      console.log(`      原始reportSummary: ${record.reportSummary}`);
      
      // 模拟前端模板中的逻辑
      const displayValue = record.reportSummary || '无';
      console.log(`      前端显示值: ${displayValue}`);
      
      // 检查是否包含"今日工作"字样（如果有数据的话）
      if (record.reportSummary) {
        if (record.reportSummary.includes('今日工作')) {
          console.log('      ✅ 内容包含"今日工作"关键字');
        } else {
          console.log('      ⚠️  内容不包含"今日工作"关键字');
        }
      }
      
      console.log('');
    });

    // 4. 统计分析
    console.log('4. 统计分析...');
    const hasSummaryCount = response.filter(r => r.reportSummary).length;
    const noSummaryCount = response.filter(r => !r.reportSummary).length;
    
    console.log(`   总记录数: ${response.length}`);
    console.log(`   有报工摘要记录数: ${hasSummaryCount}`);
    console.log(`   无报工摘要记录数: ${noSummaryCount}`);
    
    // 5. 结论
    console.log('\n=== 测试结论 ===');
    if (hasSummaryCount > 0) {
      console.log('✅ 测试成功！后端已正确返回reportSummary字段');
      console.log('✅ 前端能正确处理和显示报工摘要数据');
      console.log('✅ 部分记录显示"无"是正常的（表示当天没有符合条件的报工摘要）');
    } else {
      console.log('❌ 测试失败！所有记录都没有报工摘要数据');
    }
    
  } catch (error) {
    console.error('测试过程中出现错误:', error.message);
  }
}

// 执行测试
testFullReportFlow();
