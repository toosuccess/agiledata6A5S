package com.agiledata.controller;

import com.agiledata.entity.UserInfo;
import com.agiledata.entity.ReportInfo;
import com.agiledata.entity.TaskInfo;
import com.agiledata.entity.BugInfo;
import com.agiledata.entity.GanttInfo;
import com.agiledata.service.UserService;
import com.agiledata.service.ReportService;
import com.agiledata.service.TaskService;
import com.agiledata.service.BugService;
import com.agiledata.service.GanttService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.time.LocalDate;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AgileControllerTest {

    private MockMvc mockMvc;

    @Mock
    private UserService userService;

    @Mock
    private ReportService reportService;

    @Mock
    private TaskService taskService;

    @Mock
    private BugService bugService;

    @Mock
    private GanttService ganttService;

    @InjectMocks
    private AgileController agileController;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        mockMvc = MockMvcBuilders.standaloneSetup(agileController).build();
    }

    @Test
    void getUserList_shouldReturnUserList() throws Exception {
        // 准备测试数据
        List<UserInfo> userList = new ArrayList<>();
        UserInfo user1 = new UserInfo();
        user1.setUsername("黄立伟");
        user1.setLeavePeriod("正常");
        userList.add(user1);

        UserInfo user2 = new UserInfo();
        user2.setUsername("韦春燕");
        user2.setLeavePeriod("请假");
        userList.add(user2);

        // 模拟Service层返回
        when(userService.getUserList("2026-01-09")).thenReturn(userList);

        // 执行测试
        mockMvc.perform(get("/api/agile/users")
                .param("date", "2026-01-09")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].username").value("黄立伟"))
                .andExpect(jsonPath("$[0].leavePeriod").value("正常"))
                .andExpect(jsonPath("$[1].username").value("韦春燕"))
                .andExpect(jsonPath("$[1].leavePeriod").value("请假"));

        // 验证Service方法被调用
        verify(userService, times(1)).getUserList("2026-01-09");
    }

    @Test
    void getUserList_withInvalidDateFormat_shouldHandleGracefully() throws Exception {
        // 执行测试，使用无效的日期格式
        mockMvc.perform(get("/api/agile/users")
                .param("date", "2026/01/09")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk()); // 控制器应该能处理这个请求，即使日期格式错误

        // 验证Service方法被调用
        verify(userService, times(1)).getUserList("2026/01/09");
    }

    @Test
    void getReportInfo_shouldReturnReportList() throws Exception {
        // 准备测试数据
        List<ReportInfo> reportList = new ArrayList<>();
        ReportInfo report = new ReportInfo();
        report.setReporterName("吴建中");
        report.setReportDate(LocalDate.parse("2026-01-05"));
        report.setLeaveHours(new BigDecimal(0));
        report.setTotalReportHours(new BigDecimal(8));
        report.setStandardHoursAfterLeave(new BigDecimal(8));
        report.setReportStandardization("规范");
        report.setReportContentDetails("今日完成工作：...");
        reportList.add(report);

        // 模拟Service层返回
        when(reportService.getReportInfo("吴建中", "2026-01-05", "2026-01-09")).thenReturn(reportList);

        // 执行测试
        mockMvc.perform(get("/api/agile/reports")
                .param("reporterName", "吴建中")
                .param("startDate", "2026-01-05")
                .param("endDate", "2026-01-09")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].reporterName").value("吴建中"))
                .andExpect(jsonPath("$[0].totalReportHours").value(8))
                .andExpect(jsonPath("$[0].reportStandardization").value("规范"));

        // 验证Service方法被调用
        verify(reportService, times(1)).getReportInfo("吴建中", "2026-01-05", "2026-01-09");
    }

    @Test
    void getTaskList_shouldReturnTaskList() throws Exception {
        // 准备测试数据
        List<TaskInfo> taskList = new ArrayList<>();
        TaskInfo task = new TaskInfo();
        task.setSprintName("Sprint 1");
        task.setTaskId("314040");
        task.setRequirementId("54846");
        task.setRequirementName("对大模型并发量做压测和结果对比");
        task.setTaskName("压测私有化模型安装-侯征明");
        task.setAssignee("刘康");
        task.setTaskType("开发");
        task.setTaskStatus("doing");
        task.setPlannedStartDate("2026-01-05");
        task.setPlannedEndDate("2026-01-08");
        task.setEstimatedHours(new BigDecimal(20));
        task.setSpentHours(new BigDecimal(16));
        task.setProgressStatus("延期");
        taskList.add(task);

        // 模拟Service层返回
        when(taskService.getTaskList("刘康")).thenReturn(taskList);

        // 执行测试
        mockMvc.perform(get("/api/agile/tasks")
                .param("assignee", "刘康")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].assignee").value("刘康"))
                .andExpect(jsonPath("$[0].taskId").value("314040"))
                .andExpect(jsonPath("$[0].progressStatus").value("延期"));

        // 验证Service方法被调用
        verify(taskService, times(1)).getTaskList("刘康");
    }

    @Test
    void getBugList_shouldReturnBugList() throws Exception {
        // 准备测试数据
        List<BugInfo> bugList = new ArrayList<>();
        BugInfo bug = new BugInfo();
        bug.setBugId(193732L);
        bug.setProductId("PROD001");
        bug.setExecutionId("EXEC001");
        bug.setExecutionName("Sprint 1");
        bug.setBugTitle("ppt未生成成功时，点击开启会话，当ppt生成");
        bug.setBugStatus("open");
        bug.setBugType("功能bug");
        bug.setAssignee("刘康");
        bug.setAssignDate(new Date());
        bug.setCreateDate(new Date());
        bug.setBugReporter("陈言");
        bug.setBugOwner("刘康");
        bug.setBugSource("QC");
        bug.setSeverityLevel("一般bug");
        bugList.add(bug);

        // 模拟Service层返回
        when(bugService.getBugList("刘康")).thenReturn(bugList);

        // 执行测试
        mockMvc.perform(get("/api/agile/bugs")
                .param("bugOwner", "刘康")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].bugId").value(193732))
                .andExpect(jsonPath("$[0].bugOwner").value("刘康"))
                .andExpect(jsonPath("$[0].bugStatus").value("open"));

        // 验证Service方法被调用
        verify(bugService, times(1)).getBugList("刘康");
    }

    @Test
    void getGanttList_shouldReturnGanttList() throws Exception {
        // 准备测试数据
        List<GanttInfo> ganttList = new ArrayList<>();
        GanttInfo gantt = new GanttInfo();
        gantt.setAssignedTo("刘康");
        gantt.setRequirementName("新架构页面优化");
        gantt.setRequirementStartTime("2026-01-02");
        gantt.setRequirementEndTime("2026-01-06");
        gantt.setTotalEstimatedHours(new BigDecimal(40));
        gantt.setTotalConsumedHours(new BigDecimal(20));
        gantt.setProgress(new BigDecimal(0.5));
        gantt.setRequirementStatus("滞后");
        ganttList.add(gantt);

        // 模拟Service层返回
        when(ganttService.getGanttList("刘康")).thenReturn(ganttList);

        // 执行测试
        mockMvc.perform(get("/api/agile/gantt")
                .param("assignedTo", "刘康")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].assignedTo").value("刘康"))
                .andExpect(jsonPath("$[0].requirementName").value("新架构页面优化"))
                .andExpect(jsonPath("$[0].progress").value(0.5));

        // 验证Service方法被调用
        verify(ganttService, times(1)).getGanttList("刘康");
    }
}