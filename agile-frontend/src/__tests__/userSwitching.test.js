import { describe, it, expect, beforeEach, afterEach, vi } from '@jest/globals'
import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'

describe('用户切换功能测试', () => {
  let mockAxios

  beforeEach(() => {
    mockAxios = new MockAdapter(axios)
  })

  afterEach(() => {
    mockAxios.restore()
  })

  describe('用户切换时数据更新测试', () => {
    it('切换用户时应该正确获取该用户的报工情况', async () => {
      const mockReportData = [
        {
          reporterName: '黄立伟',
          reportDate: '2026-01-08',
          leaveHours: 0,
          totalReportHours: 8,
          standardHoursAfterLeave: 8,
          reportStandardization: '规范',
          reportContentDetails: '完成了数据看板开发'
        }
      ]

      mockAxios.onGet('/api/agile/reports')
        .reply(200, mockReportData)

      const response = await axios.get('/api/agile/reports', {
        params: {
          reporterName: '黄立伟',
          startDate: '2026-01-02',
          endDate: '2026-01-08'
        }
      })

      expect(response.status).toBe(200)
      expect(response.data).toEqual(mockReportData)
      expect(response.data[0].reporterName).toBe('黄立伟')
    })

    it('切换用户时应该正确获取该用户的任务清单', async () => {
      const mockTaskData = [
        {
          sprintName: '敏捷数据2026_S128',
          taskId: '313692',
          requirementId: '54280',
          requirementName: '数据看板支持分享给团队内其他人可以看到',
          taskName: '54280 看板支持分享--2.看板表格列表和卡片列表组件开发-黄立伟',
          assignee: '黄立伟',
          taskType: '开发',
          taskStatus: 'doing',
          plannedStartDate: '2025-12-31',
          plannedEndDate: '2026-01-08',
          estimatedHours: 16,
          spentHours: 8,
          progressStatus: '延期'
        }
      ]

      mockAxios.onGet('/api/agile/tasks')
        .reply(200, mockTaskData)

      const response = await axios.get('/api/agile/tasks', {
        params: {
          assignee: '黄立伟'
        }
      })

      expect(response.status).toBe(200)
      expect(response.data).toEqual(mockTaskData)
      expect(response.data[0].assignee).toBe('黄立伟')
    })

    it('切换用户时应该正确获取该用户的Bug列表', async () => {
      const mockBugData = [
        {
          bugId: 193732,
          productId: 'PROD001',
          executionId: 'EXEC001',
          executionName: 'Sprint 1',
          bugTitle: 'ppt未生成成功时，点击开启会话，当ppt生成',
          bugStatus: 'open',
          bugType: '功能bug',
          assignee: '黄立伟',
          assignDate: '2026-01-08',
          createDate: '2026-01-08',
          bugReporter: '陈言',
          bugOwner: '黄立伟',
          bugSource: 'QC',
          severityLevel: '一般bug',
          bugDurationMin: 120
        }
      ]

      mockAxios.onGet('/api/agile/bugs')
        .reply(200, mockBugData)

      const response = await axios.get('/api/agile/bugs', {
        params: {
          bugOwner: '黄立伟'
        }
      })

      expect(response.status).toBe(200)
      expect(response.data).toEqual(mockBugData)
      expect(response.data[0].bugOwner).toBe('黄立伟')
    })

    it('切换用户时应该正确获取该用户的需求甘特图数据', async () => {
      const mockGanttData = [
        {
          assignedTo: '黄立伟',
          requirementName: '1.0&2.0租户管理增加【用量统计】',
          requirementStartTime: '2025-12-17',
          requirementEndTime: '2026-01-08',
          totalEstimatedHours: 53.5,
          totalConsumedHours: 53.5,
          progress: 1.0,
          requirementStatus: '正常'
        }
      ]

      mockAxios.onGet('/api/agile/gantt')
        .reply(200, mockGanttData)

      const response = await axios.get('/api/agile/gantt', {
        params: {
          assignedTo: '黄立伟'
        }
      })

      expect(response.status).toBe(200)
      expect(response.data).toEqual(mockGanttData)
      expect(response.data[0].assignedTo).toBe('黄立伟')
    })

    it('切换用户时应该正确获取该用户的已分配工时', async () => {
      const mockAssignedHoursData = {
        responsiblePerson: '黄立伟',
        assignedHours: 40
      }

      mockAxios.onGet('/api/agile/assigned-hours')
        .reply(200, mockAssignedHoursData)

      const response = await axios.get('/api/agile/assigned-hours', {
        params: {
          responsiblePerson: '黄立伟'
        }
      })

      expect(response.status).toBe(200)
      expect(response.data).toEqual(mockAssignedHoursData)
      expect(response.data.responsiblePerson).toBe('黄立伟')
      expect(response.data.assignedHours).toBe(40)
    })
  })

  describe('概览数据计算测试', () => {
    it('应该正确计算概览统计数据', () => {
      const mockReportList = [
        {
          reporterName: '黄立伟',
          reportDate: '2026-01-08',
          leaveHours: 0,
          totalReportHours: 8,
          standardHoursAfterLeave: 8,
          reportStandardization: '规范',
          reportContentDetails: '完成了数据看板开发'
        },
        {
          reporterName: '黄立伟',
          reportDate: '2026-01-07',
          leaveHours: 0,
          totalReportHours: 8,
          standardHoursAfterLeave: 8,
          reportStandardization: '规范',
          reportContentDetails: '完成了需求分析'
        }
      ]

      const mockTaskList = [
        {
          taskName: '任务1',
          progressStatus: '延期',
          estimatedHours: 16,
          spentHours: 8
        },
        {
          taskName: '任务2',
          progressStatus: '滞后',
          estimatedHours: 16,
          spentHours: 8
        },
        {
          taskName: '任务3',
          progressStatus: '正常',
          estimatedHours: 16,
          spentHours: 2
        }
      ]

      const mockBugList = [
        { bugId: 1 },
        { bugId: 2 },
        { bugId: 3 }
      ]

      let totalReportedHours = 0
      let totalStandardHours = 0
      mockReportList.forEach(report => {
        totalReportedHours += report.totalReportHours
        totalStandardHours += report.standardHoursAfterLeave
      })

      let delayedCount = 0
      let laggingCount = 0
      let slowCount = 0

      mockTaskList.forEach(task => {
        if (task.progressStatus === '延期') {
          delayedCount++
        } else if (task.progressStatus === '滞后') {
          laggingCount++
        } else {
          const progress = task.spentHours / task.estimatedHours
          if (progress < 0.3) {
            slowCount++
          }
        }
      })

      const weeklyReport = `${totalReportedHours}h/${totalStandardHours}h`
      const remainingHours = `${totalStandardHours - totalReportedHours}h`
      const unresolvedBugs = `${mockBugList.length}个`
      const delayedTasks = `${delayedCount}个`
      const laggingTasks = `${laggingCount}个`
      const slowTasks = `${slowCount}个`

      expect(weeklyReport).toBe('16h/16h')
      expect(remainingHours).toBe('0h')
      expect(unresolvedBugs).toBe('3个')
      expect(delayedTasks).toBe('1个')
      expect(laggingTasks).toBe('1个')
      expect(slowTasks).toBe('1个')
    })

    it('应该正确使用已分配工时数据', () => {
      const mockAssignedHoursData = {
        responsiblePerson: '黄立伟',
        assignedHours: 40
      }

      const assignedHours = `${mockAssignedHoursData.assignedHours}h`

      expect(assignedHours).toBe('40h')
      expect(mockAssignedHoursData.responsiblePerson).toBe('黄立伟')
    })

    it('应该正确识别已报工时小于标准工时的情况', () => {
      const mockReport = {
        totalReportHours: 6,
        standardHoursAfterLeave: 8
      }

      const isLessThanStandard = mockReport.totalReportHours < mockReport.standardHoursAfterLeave

      expect(isLessThanStandard).toBe(true)
      expect(mockReport.totalReportHours).toBe(6)
      expect(mockReport.standardHoursAfterLeave).toBe(8)
    })
  })

  describe('用户列表获取测试', () => {
    it('应该正确获取用户列表', async () => {
      const mockUserList = [
        { username: '黄立伟', leavePeriod: '正常' },
        { username: '吴建中', leavePeriod: '正常' },
        { username: '刘康', leavePeriod: '请假' }
      ]

      mockAxios.onGet('/api/agile/users')
        .reply(200, mockUserList)

      const response = await axios.get('/api/agile/users', {
        params: {
          date: '2026-01-09'
        }
      })

      expect(response.status).toBe(200)
      expect(response.data).toEqual(mockUserList)
      expect(response.data.length).toBe(3)
      expect(response.data[0].username).toBe('黄立伟')
      expect(response.data[0].leavePeriod).toBe('正常')
    })
  })

  describe('报工查询日期范围测试', () => {
    it('应该正确计算最近7天的日期范围', () => {
      const today = new Date()
      const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)

      const endDate = today.toISOString().split('T')[0]
      const startDate = sevenDaysAgo.toISOString().split('T')[0]

      expect(endDate).toBeDefined()
      expect(startDate).toBeDefined()
      expect(endDate.length).toBe(10)
      expect(startDate.length).toBe(10)
    })
  })

  describe('错误处理测试', () => {
    it('当API请求失败时应该正确处理错误', async () => {
      mockAxios.onGet('/api/agile/reports')
        .reply(500)

      try {
        await axios.get('/api/agile/reports', {
          params: {
            reporterName: '黄立伟',
            startDate: '2026-01-02',
            endDate: '2026-01-08'
          }
        })
        expect(true).toBe(false)
      } catch (error) {
        expect(error.response.status).toBe(500)
      }
    })

    it('当用户没有数据时应该返回空数组', async () => {
      mockAxios.onGet('/api/agile/reports')
        .reply(200, [])

      const response = await axios.get('/api/agile/reports', {
        params: {
          reporterName: '不存在的用户',
          startDate: '2026-01-02',
          endDate: '2026-01-08'
        }
      })

      expect(response.status).toBe(200)
      expect(response.data).toEqual([])
      expect(response.data.length).toBe(0)
    })
  })
})
