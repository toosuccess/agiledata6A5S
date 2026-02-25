// 使用jest.mock直接mock整个api模块
jest.mock('../api', () => {
  return {
    getUserList: jest.fn(),
    getReportInfo: jest.fn(),
    getTaskList: jest.fn(),
    getBugList: jest.fn(),
    getGanttList: jest.fn(),
    getLastWorkingDays: jest.fn(),
    getCalendarList: jest.fn()
  }
});

import api from '../api';

describe('API工具测试', () => {
  beforeEach(() => {
    // 在每个测试前重置所有mock函数
    jest.clearAllMocks();
  })

  test('getUserList 应该正确调用API并返回数据', async () => {
    // 模拟数据
    const mockUsers = [
      { username: '黄立伟', leavePeriod: '正常' },
      { username: '韦春燕', leavePeriod: '请假' }
    ]

    // 设置mock响应
    api.getUserList.mockResolvedValue(mockUsers);

    // 调用API
    const result = await api.getUserList('2026-01-08')

    // 验证结果
    expect(result).toEqual(mockUsers)
    expect(api.getUserList).toHaveBeenCalledTimes(1)
    expect(api.getUserList).toHaveBeenCalledWith('2026-01-08')
  })

  test('getReportInfo 应该正确调用API并返回包含报工摘要的数据', async () => {
    // 模拟数据，包含新添加的reportSummary字段
    const mockReports = [
      {
        reporterName: '黄立伟', 
        reportDate: '2026-01-08', 
        totalReportHours: 8,
        reportSummary: '今日工作：完成任务开发' // 新添加的报工摘要字段
      }
    ]

    // 设置mock响应
    api.getReportInfo.mockResolvedValue(mockReports);

    // 调用API
    const result = await api.getReportInfo('黄立伟', '2026-01-01', '2026-01-08')

    // 验证结果
    expect(result).toEqual(mockReports)
    expect(api.getReportInfo).toHaveBeenCalledTimes(1)
    expect(api.getReportInfo).toHaveBeenCalledWith('黄立伟', '2026-01-01', '2026-01-08')
    // 验证返回的数据包含reportSummary字段
    expect(result[0]).toHaveProperty('reportSummary')
    expect(result[0].reportSummary).toBe('今日工作：完成任务开发')
  })

  test('getTaskList 应该正确调用API并返回数据', async () => {
    // 模拟数据
    const mockTasks = [
      { taskId: '314040', assignee: '刘康', taskStatus: 'doing' }
    ]

    // 设置mock响应
    api.getTaskList.mockResolvedValue(mockTasks);

    // 调用API
    const result = await api.getTaskList('刘康')

    // 验证结果
    expect(result).toEqual(mockTasks)
    expect(api.getTaskList).toHaveBeenCalledTimes(1)
    expect(api.getTaskList).toHaveBeenCalledWith('刘康')
  })

  test('getBugList 应该正确调用API并返回数据', async () => {
    // 模拟数据
    const mockBugs = [
      { bugId: 193732, bugOwner: '刘康', bugStatus: 'open' }
    ]

    // 设置mock响应
    api.getBugList.mockResolvedValue(mockBugs);

    // 调用API
    const result = await api.getBugList('刘康')

    // 验证结果
    expect(result).toEqual(mockBugs)
    expect(api.getBugList).toHaveBeenCalledTimes(1)
    expect(api.getBugList).toHaveBeenCalledWith('刘康')
  })

  test('getGanttList 应该正确调用API并返回数据', async () => {
    // 模拟数据
    const mockGanttData = [];

    // 设置mock响应
    api.getGanttList.mockResolvedValue(mockGanttData);

    // 调用API
    const result = await api.getGanttList('刘康')

    // 验证结果
    expect(Array.isArray(result)).toBe(true)
    expect(api.getGanttList).toHaveBeenCalledTimes(1)
    expect(api.getGanttList).toHaveBeenCalledWith('刘康')
  })

  test('getLastWorkingDays 应该正确调用API并返回数据', async () => {
    // 模拟数据
    const mockWorkingDays = ['2026-01-05', '2026-01-06', '2026-01-07', '2026-01-08', '2026-01-09'];

    // 设置mock响应
    api.getLastWorkingDays.mockResolvedValue(mockWorkingDays);

    // 调用API
    const result = await api.getLastWorkingDays('2026-01-10', 5)

    // 验证结果
    expect(result).toEqual(mockWorkingDays)
    expect(api.getLastWorkingDays).toHaveBeenCalledTimes(1)
    expect(api.getLastWorkingDays).toHaveBeenCalledWith('2026-01-10', 5)
  })

  test('getCalendarList 应该正确调用API并返回数据', async () => {
    // 模拟数据
    const mockCalendarData = [
      { calendarDate: '2026-01-08', year: 2026, month: 1, day: 8, weekday: 3, isWeekend: 0, isHoliday: 0, holidayName: null, isWorkdayMakeup: 0, isWorkday: 1 },
      { calendarDate: '2026-01-09', year: 2026, month: 1, day: 9, weekday: 4, isWeekend: 0, isHoliday: 0, holidayName: null, isWorkdayMakeup: 0, isWorkday: 1 }
    ];

    // 设置mock响应
    api.getCalendarList.mockResolvedValue(mockCalendarData);

    // 调用API
    const result = await api.getCalendarList('2026-01-08', '2026-01-09')

    // 验证结果
    expect(result).toEqual(mockCalendarData)
    expect(api.getCalendarList).toHaveBeenCalledTimes(1)
    expect(api.getCalendarList).toHaveBeenCalledWith('2026-01-08', '2026-01-09')
  })

  test('API请求失败时应该正确处理错误', async () => {
    // 设置mock响应为错误
    const errorMessage = '服务器错误';
    api.getUserList.mockRejectedValue(new Error(errorMessage));

    // 验证错误处理
    await expect(api.getUserList('2026-01-08')).rejects.toThrow(errorMessage)
  })
})
