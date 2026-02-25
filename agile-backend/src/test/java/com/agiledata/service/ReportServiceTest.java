package com.agiledata.service;

import com.agiledata.entity.ReportInfo;
import com.agiledata.mapper.ReportMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.ArrayList;
import java.util.List;
import java.time.LocalDate;
import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ReportServiceTest {

    @Mock
    private ReportMapper reportMapper;

    @InjectMocks
    private ReportService reportService;



    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void getReportInfo_shouldReturnReportList() {
        // 准备测试数据
        List<ReportInfo> reportList = new ArrayList<>();
        ReportInfo report1 = new ReportInfo();
        report1.setReporterName("吴建中");
        report1.setReportDate(LocalDate.parse("2026-01-05"));
        report1.setLeaveHours(BigDecimal.ZERO);
        report1.setTotalReportHours(BigDecimal.valueOf(8));
        report1.setStandardHoursAfterLeave(BigDecimal.valueOf(8));
        report1.setReportStandardization("规范");
        report1.setReportContentDetails("完成了数据看板开发");
        reportList.add(report1);

        // 模拟Mapper层返回
        when(reportMapper.getReportInfo("吴建中", "2026-01-01", "2026-01-31")).thenReturn(reportList);

        // 执行测试
        List<ReportInfo> result = reportService.getReportInfo("吴建中", "2026-01-01", "2026-01-31");

        // 验证结果
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("吴建中", result.get(0).getReporterName());
        assertEquals(BigDecimal.valueOf(8), result.get(0).getTotalReportHours());
        assertEquals("规范", result.get(0).getReportStandardization());

        // 验证Mapper方法被调用
        verify(reportMapper, times(1)).getReportInfo("吴建中", "2026-01-01", "2026-01-31");
    }

    @Test
    void getReportInfo_withNoData_shouldReturnEmptyList() {
        // 模拟Mapper层返回空列表
        when(reportMapper.getReportInfo("吴建中", "2026-01-01", "2026-01-31")).thenReturn(new ArrayList<>());

        // 执行测试
        List<ReportInfo> result = reportService.getReportInfo("吴建中", "2026-01-01", "2026-01-31");

        // 验证结果
        assertNotNull(result);
        assertTrue(result.isEmpty());

        // 验证Mapper方法被调用
        verify(reportMapper, times(1)).getReportInfo("吴建中", "2026-01-01", "2026-01-31");
    }

    @Test
    void getReportInfo_withNullParameters_shouldHandleGracefully() {
        // 模拟Mapper层返回数据
        List<ReportInfo> reportList = new ArrayList<>();
        when(reportMapper.getReportInfo(null, null, null)).thenReturn(reportList);

        // 执行测试
        List<ReportInfo> result = reportService.getReportInfo(null, null, null);

        // 验证结果
        assertNotNull(result);

        // 验证Mapper方法被调用
        verify(reportMapper, times(1)).getReportInfo(null, null, null);
    }
}