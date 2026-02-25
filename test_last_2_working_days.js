// 测试脚本：验证获取最近两个工作日的报工记录

const axios = require('axios');

// 创建axios实例
const api = axios.create({
  baseURL: 'http://localhost:8081/api/agile',
  timeout: 10000
});

// 响应拦截器
api.interceptors.response.use(
  response => response.data,
  error => Promise.reject(error)
);

async function testLast2WorkingDays() {
  console.log('=== 测试最近两个工作日的报工记录获取 ===\n');
  
  try {
    // 1. 获取最近两个工作日
    console.log('1. 获取最近两个工作日...');
    const today = new Date().toISOString().split('T')[0];
    const last2WorkingDays = await api.get('/calendar/last-working-days', {
      params: { endDate: today, days: 2 }
    });
    
    console.log('✅ 成功获取最近两个工作日:', last2WorkingDays);
    console.log('');
    
    if (!last2WorkingDays || last2WorkingDays.length < 2) {
      console.error('❌ 未获取到足够的工作日数据');
      return;
    }
    
    // 2. 使用这些日期获取报工记录
    console.log('2. 使用这些日期获取报工记录...');
    const reporterName = '黄立伟';
    const startDate = last2WorkingDays.sort()[0];
    const endDate = last2WorkingDays.sort()[1];
    
    console.log(`   查询参数：`);
    console.log(`   - 报工人：${reporterName}`);
    console.log(`   - 开始日期：${startDate}`);
    console.log(`   - 结束日期：${endDate}`);
    
    const reportData = await api.get('/reports', {
      params: { reporterName, startDate, endDate }
    });
    
    console.log(`✅ 成功获取报工记录，共 ${reportData.length} 条`);
    console.log('');
    
    // 3. 验证获取的记录是否在指定日期范围内
    console.log('3. 验证获取的记录是否在指定日期范围内...');
    
    reportData.forEach((