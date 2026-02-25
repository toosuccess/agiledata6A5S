package com.agiledata.service;

import com.agiledata.entity.BugInfo;
import com.agiledata.mapper.BugMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class BugServiceTest {

    @Mock
    private BugMapper bugMapper;

    @InjectMocks
    private BugService bugService;

    private SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void getBugList_shouldReturnBugList() throws ParseException {
        // 准备测试数据
        List<BugInfo> bugList = new ArrayList<>();
        BugInfo bug1 = new BugInfo();
        bug1.setBugId(789L);
        bug1.setProductId("PROD-1");
        bug1.setExecutionId("EXEC-202601");
        bug1.setExecutionName("回归测试");
        bug1.setBugTitle("登录页面显示异常");
        bug1.setBugStatus("进行中");
        bug1.setBugType("UI问题");
        bug1.setBugSolution("待处理");
        bug1.setAssignee("吴建中");
        bug1.setAssignDate(sdf.parse("2026-01-06"));
        bug1.setCreateDate(sdf.parse("2026-01-06"));
        bug1.setBugReporter("测试人员");
        bug1.setBugResolver(null);
        bug1.setBugDurationMin(120);
        bug1.setBugDurationMinExclHoliday(120);
        bug1.setResolveDate(null);
        bug1.setSeverityLevel("严重");
        bug1.setBugOwner("吴建中");
        bug1.setBugSource("QC");
        bug1.setCreateTime(sdf.parse("2026-01-06 10:30:00"));
        bugList.add(bug1);

        // 模拟Mapper层返回
        when(bugMapper.getBugList("吴建中")).thenReturn(bugList);

        // 执行测试
        List<BugInfo> result = bugService.getBugList("吴建中");

        // 验证结果
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(789L, result.get(0).getBugId());
        assertEquals("吴建中", result.get(0).getBugOwner());
        assertEquals(120, result.get(0).getBugDurationMin());
        assertEquals("严重", result.get(0).getSeverityLevel());

        // 验证Mapper方法被调用
        verify(bugMapper, times(1)).getBugList("吴建中");
    }

    @Test
    void getBugList_withNoData_shouldReturnEmptyList() {
        // 模拟Mapper层返回空列表
        when(bugMapper.getBugList("吴建中")).thenReturn(new ArrayList<>());

        // 执行测试
        List<BugInfo> result = bugService.getBugList("吴建中");

        // 验证结果
        assertNotNull(result);
        assertTrue(result.isEmpty());

        // 验证Mapper方法被调用
        verify(bugMapper, times(1)).getBugList("吴建中");
    }

    @Test
    void getBugList_withNullBugOwner_shouldHandleGracefully() {
        // 模拟Mapper层返回数据
        List<BugInfo> bugList = new ArrayList<>();
        when(bugMapper.getBugList(null)).thenReturn(bugList);

        // 执行测试
        List<BugInfo> result = bugService.getBugList(null);

        // 验证结果
        assertNotNull(result);

        // 验证Mapper方法被调用
        verify(bugMapper, times(1)).getBugList(null);
    }
}