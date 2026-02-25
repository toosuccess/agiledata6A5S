package com.agiledata.controller;

import com.agiledata.entity.UserInfo;
import com.agiledata.entity.ReportInfo;
import com.agiledata.entity.TaskInfo;
import com.agiledata.entity.BugInfo;
import com.agiledata.entity.GanttInfo;
import com.agiledata.entity.CalendarInfo;
import com.agiledata.entity.AssignedHours;
import com.agiledata.entity.Sprint;
import com.agiledata.entity.EffortInfo;
import com.agiledata.service.UserService;
import com.agiledata.service.ReportService;
import com.agiledata.service.TaskService;
import com.agiledata.service.BugService;
import com.agiledata.service.GanttService;
import com.agiledata.service.SprintService;
import com.agiledata.service.EffortService;
import com.agiledata.mapper.AssignedHoursMapper;
import com.agiledata.mapper.CalendarMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/agile")
@CrossOrigin(origins = "*")
public class AgileController {
    @Autowired
    private UserService userService;

    @Autowired
    private ReportService reportService;

    @Autowired
    private TaskService taskService;

    @Autowired
    private BugService bugService;

    @Autowired
    private GanttService ganttService;

    @Autowired
    private AssignedHoursMapper assignedHoursMapper;
    
    @Autowired
    private CalendarMapper calendarMapper;
    
    @Autowired
    private SprintService sprintService;

    @Autowired
    private EffortService effortService;

    // 获取人员列表（含请假状态）
    @GetMapping("/users")
    public List<UserInfo> getUserList(@RequestParam String date) {
        return userService.getUserList(date);
    }

    // 获取报工情况
    @GetMapping("/reports")
    public List<ReportInfo> getReportInfo(@RequestParam String reporterName, @RequestParam String startDate, @RequestParam String endDate) {
        return reportService.getReportInfo(reporterName, startDate, endDate);
    }

    // 获取任务清单
    @GetMapping("/tasks")
    public List<TaskInfo> getTaskList(@RequestParam String assignee, @RequestParam(required = false) String requirementId) {
        if (requirementId != null && !requirementId.isEmpty()) {
            return taskService.getTaskListByRequirementId(assignee, requirementId);
        } else {
            return taskService.getTaskList(assignee);
        }
    }

    // 获取Bug列表
    @GetMapping("/bugs")
    public List<BugInfo> getBugList(@RequestParam String bugOwner) {
        return bugService.getBugList(bugOwner);
    }

    // 获取需求甘特图数据
    @GetMapping("/gantt")
    public List<GanttInfo> getGanttList(@RequestParam String assignedTo) {
        return ganttService.getGanttList(assignedTo);
    }
    
    // 获取需求列表
    @GetMapping("/requirements")
    public List<TaskInfo> getRequirements(@RequestParam String assignee) {
        return taskService.getRequirements(assignee);
    }

    // 获取已分配工时
    @GetMapping("/assigned-hours")
    public AssignedHours getAssignedHours(@RequestParam String responsiblePerson) {
        return assignedHoursMapper.findByResponsiblePerson(responsiblePerson);
    }
    
    // 获取指定日期范围内的日历数据
    @GetMapping("/calendar")
    public List<CalendarInfo> getCalendarList(@RequestParam String startDate, @RequestParam String endDate) {
        return calendarMapper.getCalendarList(startDate, endDate);
    }
    
    // 获取过去N个工作日的日期
    @GetMapping("/calendar/last-working-days")
    public List<String> getLastWorkingDays(@RequestParam String endDate, @RequestParam Integer days) {
        return calendarMapper.getLastWorkingDays(endDate, days);
    }
    
    // 获取所有迭代信息，按开始日期倒序排列
    @GetMapping("/sprints")
    public List<Sprint> getAllSprints() {
        return sprintService.getAllSprints();
    }
    
    // 根据执行名称获取迭代信息，按开始日期倒序排列
    @GetMapping("/sprints/by-name")
    public List<Sprint> getSprintsByExecutionName(@RequestParam String executionName) {
        return sprintService.getSprintsByExecutionName(executionName);
    }
    
    // 手工同步数据
    @GetMapping("/sync-data")
    public String syncData(@RequestParam String executionName) {
        java.net.HttpURLConnection connection = null;
        java.io.BufferedReader reader = null;
        
        try {
            // 对executionName进行URL编码，避免特殊字符问题
            String encodedExecutionName = java.net.URLEncoder.encode(executionName, "UTF-8");
            
            // 构建同步数据的URL
            String syncUrl = String.format("http://localhost:33333/mobile/zen/scheduleAgileDataWork?executionName=%s", encodedExecutionName);
            
            // 使用HTTP客户端调用外部同步服务
            connection = (java.net.HttpURLConnection) new java.net.URL(syncUrl).openConnection();
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(5000);
            connection.setReadTimeout(30000);
            connection.setRequestProperty("Accept", "text/plain; charset=UTF-8");
            
            int responseCode = connection.getResponseCode();
            if (responseCode == 200) {
                // 读取响应内容，指定UTF-8编码
                reader = new java.io.BufferedReader(
                    new java.io.InputStreamReader(connection.getInputStream(), "UTF-8"));
                
                StringBuilder responseBuilder = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    responseBuilder.append(line);
                }
                
                String response = responseBuilder.toString();
                return "同步成功：" + response;
            } else {
                // 读取错误响应内容
                StringBuilder errorBuilder = new StringBuilder();
                try {
                    if (connection.getErrorStream() != null) {
                        java.io.BufferedReader errorReader = new java.io.BufferedReader(
                            new java.io.InputStreamReader(connection.getErrorStream(), "UTF-8"));
                        String errorLine;
                        while ((errorLine = errorReader.readLine()) != null) {
                            errorBuilder.append(errorLine);
                        }
                        errorReader.close();
                    }
                } catch (Exception e) {
                    // 忽略错误响应读取时的异常
                }
                
                String errorResponse = errorBuilder.toString();
                if (!errorResponse.isEmpty()) {
                    return String.format("同步失败，响应码：%d，错误信息：%s", responseCode, errorResponse);
                } else {
                    return String.format("同步失败，响应码：%d", responseCode);
                }
            }
        } catch (java.net.MalformedURLException e) {
            return "同步失败，URL格式错误：" + e.getMessage();
        } catch (java.io.IOException e) {
            return "同步失败，网络请求错误：" + e.getMessage();
        } catch (Exception e) {
            return "同步失败，系统错误：" + e.getMessage();
        } finally {
            // 确保资源正确关闭
            if (reader != null) {
                try {
                    reader.close();
                } catch (java.io.IOException e) {
                    // 忽略关闭时的异常
                }
            }
            if (connection != null) {
                connection.disconnect();
            }
        }
    }
    
    // 获取报工数据
    @GetMapping("/efforts")
    public List<EffortInfo> getEffortByUserAndDates(
        @RequestParam String reportUserName, 
        @RequestParam String startDate, 
        @RequestParam String endDate
    ) {
        return effortService.getEffortByUserAndDates(reportUserName, startDate, endDate);
    }
}