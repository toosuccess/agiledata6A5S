package com.agiledata.service;

import com.agiledata.entity.TaskInfo;
import com.agiledata.mapper.TaskMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.ArrayList;
import java.util.List;
import java.math.BigDecimal;
import java.text.SimpleDateFormat;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TaskServiceTest {

    @Mock
    private TaskMapper taskMapper;

    @InjectMocks
    private TaskService taskService;

    private SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void getTaskList_shouldReturnTaskList() {
        // 准备测试数据
        List<TaskInfo> taskList = new ArrayList<>();
        TaskInfo task1 = new TaskInfo();
        task1.setSprintName("迭代5");
        task1.setTaskId("TASK-123");
        task1.setRequirementId("REQ-456");
        task1.setRequirementName("用户管理模块");
        task1.setTaskName("实现用户登录");
        task1.setAssignee("刘康");
        task1.setTaskType("开发任务");
        task1.setTaskStatus("进行中");
        task1.setPlannedStartDate("2026-01-04");
        task1.setPlannedEndDate("2026-01-05");
        task1.setEstimatedHours(BigDecimal.valueOf(8));
        task1.setSpentHours(BigDecimal.valueOf(4));
        task1.setProgressStatus("正常");
        taskList.add(task1);

        // 模拟Mapper层返回
        when(taskMapper.getTaskList("刘康")).thenReturn(taskList);

        // 执行测试
        List<TaskInfo> result = taskService.getTaskList("刘康");

        // 验证结果
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("TASK-123", result.get(0).getTaskId());
        assertEquals("刘康", result.get(0).getAssignee());
        assertEquals(BigDecimal.valueOf(8), result.get(0).getEstimatedHours());
        assertEquals(BigDecimal.valueOf(4), result.get(0).getSpentHours());

        // 验证Mapper方法被调用
        verify(taskMapper, times(1)).getTaskList("刘康");
    }

    @Test
    void getTaskList_withNoData_shouldReturnEmptyList() {
        // 模拟Mapper层返回空列表
        when(taskMapper.getTaskList("刘康")).thenReturn(new ArrayList<>());

        // 执行测试
        List<TaskInfo> result = taskService.getTaskList("刘康");

        // 验证结果
        assertNotNull(result);
        assertTrue(result.isEmpty());

        // 验证Mapper方法被调用
        verify(taskMapper, times(1)).getTaskList("刘康");
    }

    @Test
    void getTaskList_withNullAssignee_shouldHandleGracefully() {
        // 模拟Mapper层返回数据
        List<TaskInfo> taskList = new ArrayList<>();
        when(taskMapper.getTaskList(null)).thenReturn(taskList);

        // 执行测试
        List<TaskInfo> result = taskService.getTaskList(null);

        // 验证结果
        assertNotNull(result);

        // 验证Mapper方法被调用
        verify(taskMapper, times(1)).getTaskList(null);
    }
}