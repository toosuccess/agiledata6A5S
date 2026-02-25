package com.agiledata.service;

import com.agiledata.entity.GanttInfo;
import com.agiledata.mapper.GanttMapper;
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

class GanttServiceTest {

    @Mock
    private GanttMapper ganttMapper;

    @InjectMocks
    private GanttService ganttService;

    private SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void getGanttList_shouldReturnGanttList() {
        // 准备测试数据
        List<GanttInfo> ganttList = new ArrayList<>();
        GanttInfo gantt1 = new GanttInfo();
        gantt1.setAssignedTo("刘康");
        gantt1.setRequirementName("新架构页面优化");
        gantt1.setRequirementStartTime("2026-01-02");
        gantt1.setRequirementEndTime("2026-01-10");
        gantt1.setTotalEstimatedHours(BigDecimal.valueOf(40));
        gantt1.setTotalConsumedHours(BigDecimal.valueOf(20));
        gantt1.setProgress(BigDecimal.valueOf(0.5));
        gantt1.setRequirementStatus("进行中");
        ganttList.add(gantt1);

        // 模拟Mapper层返回
        when(ganttMapper.getGanttList("刘康")).thenReturn(ganttList);

        // 执行测试
        List<GanttInfo> result = ganttService.getGanttList("刘康");

        // 验证结果
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("刘康", result.get(0).getAssignedTo());
        assertEquals("新架构页面优化", result.get(0).getRequirementName());
        assertEquals(BigDecimal.valueOf(40), result.get(0).getTotalEstimatedHours());
        assertEquals(BigDecimal.valueOf(20), result.get(0).getTotalConsumedHours());
        assertEquals(BigDecimal.valueOf(0.5), result.get(0).getProgress());

        // 验证Mapper方法被调用
        verify(ganttMapper, times(1)).getGanttList("刘康");
    }

    @Test
    void getGanttList_withNoData_shouldReturnEmptyList() {
        // 模拟Mapper层返回空列表
        when(ganttMapper.getGanttList("刘康")).thenReturn(new ArrayList<>());

        // 执行测试
        List<GanttInfo> result = ganttService.getGanttList("刘康");

        // 验证结果
        assertNotNull(result);
        assertTrue(result.isEmpty());

        // 验证Mapper方法被调用
        verify(ganttMapper, times(1)).getGanttList("刘康");
    }

    @Test
    void getGanttList_withNullAssignedTo_shouldHandleGracefully() {
        // 模拟Mapper层返回数据
        List<GanttInfo> ganttList = new ArrayList<>();
        when(ganttMapper.getGanttList(null)).thenReturn(ganttList);

        // 执行测试
        List<GanttInfo> result = ganttService.getGanttList(null);

        // 验证结果
        assertNotNull(result);

        // 验证Mapper方法被调用
        verify(ganttMapper, times(1)).getGanttList(null);
    }
}