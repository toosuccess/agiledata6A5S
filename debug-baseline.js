// 调试基准线计算
const today = new Date().toISOString().split('T')[0];
console.log('=== 基准线计算调试 ===');
console.log('当前日期:', today);

// 模拟迭代数据
const mockSprints = [
  { id: 1, name: 'Sprint 1', startDate: '2026-02-01', endDate: '2026-02-28' },
  { id: 2, name: 'Sprint 2', startDate: '2026-03-01', endDate: '2026-03-31' },
  { id: 3, name: 'Sprint 3', startDate: '2026-04-01', endDate: '2026-04-30' }
];

// 按结束时间排序，获取最新迭代
const sortedSprints = mockSprints.sort((a, b) => {
  const endDateA = new Date(a.endDate);
  const endDateB = new Date(b.endDate);
  return endDateB - endDateA;
});

const latestSprint = sortedSprints[0];
console.log('最新迭代:', latestSprint);

// 计算工作日天数
function getWorkingDaysCount(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  console.log('计算工作日天数:', startDate, '到', endDate);
  
  // 处理迭代已结束的情况
  if (end < new Date()) {
    console.log('迭代已结束，返回0');
    return 0;
  }
  
  let count = 0;
  const current = new Date(start);
  
  // 2026年节假日（示例数据）
  const holidays = [
    '2026-01-01', // 元旦
    '2026-02-01', '2026-02-02', '2026-02-03', '2026-02-04', '2026-02-05', // 春节
    '2026-04-04', // 清明节
    '2026-05-01', '2026-05-02', '2026-05-03', // 劳动节
    '2026-06-25', // 端午节
    '2026-09-29', '2026-09-30', '2026-10-01', '2026-10-02', '2026-10-03', '2026-10-04', '2026-10-05', // 国庆节
  ];
  
  // 2026年补班（示例数据）
  const workdays = [
    '2026-01-04', // 元旦补班
    '2026-02-08', '2026-02-09', // 春节补班
    '2026-04-05', // 清明节补班
    '2026-04-26', // 劳动节补班
    '2026-05-04', // 劳动节补班
    '2026-09-27', // 国庆节补班
    '2026-10-11', // 国庆节补班
  ];
  
  while (current <= end) {
    const dateStr = current.toISOString().split('T')[0];
    const dayOfWeek = current.getDay();
    
    // 检查是否是周末
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    // 检查是否是节假日
    const isHoliday = holidays.includes(dateStr);
    // 检查是否是补班
    const isWorkday = workdays.includes(dateStr);
    
    const isWorkingDay = (!isWeekend && !isHoliday) || isWorkday;
    console.log(`${dateStr} (${['周日', '周一', '周二', '周三', '周四', '周五', '周六'][dayOfWeek]}) - 周末:${isWeekend}, 节假日:${isHoliday}, 补班:${isWorkday}, 工作日:${isWorkingDay}`);
    
    if (isWorkingDay) {
      count++;
    }
    
    // 移到下一天
    current.setDate(current.getDate() + 1);
  }
  
  console.log('计算结果:', count, '个工作日');
  return count;
}

// 计算基准工时
function calculateBaseHours(sprint) {
  if (!sprint) {
    console.log('无迭代数据，返回0');
    return 0;
  }
  
  const endDate = sprint.endDate;
  const days = getWorkingDaysCount(today, endDate);
  const baseHours = days * 8;
  
  console.log('基准工时计算:', days, '天 * 8小时 =', baseHours, '小时');
  
  return baseHours;
}

// 执行计算
const baseHours = calculateBaseHours(latestSprint);
console.log('=== 计算完成 ===');
console.log('基准工时:', baseHours, '小时');
console.log('是否显示基准线:', baseHours > 0);
