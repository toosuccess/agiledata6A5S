package com.agiledata.service;

import com.agiledata.entity.ReportInfo;
import com.agiledata.mapper.ReportMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ReportService {
    @Autowired
    private ReportMapper reportMapper;

    public List<ReportInfo> getReportInfo(String reporterName, String startDate, String endDate) {
        try {
            return reportMapper.getReportInfo(reporterName, startDate, endDate);
        } catch (Exception e) {
            System.out.println("获取报工情况失败: " + e.getMessage());
            // 返回空列表，避免前端崩溃
            return new ArrayList<>();
        }
    }
}