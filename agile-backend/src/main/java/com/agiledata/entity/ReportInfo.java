package com.agiledata.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ReportInfo {
    private String reporterName;
    private LocalDate reportDate;
    private BigDecimal leaveHours;
    private BigDecimal totalReportHours;
    private BigDecimal standardHoursAfterLeave;
    private String reportStandardization;
    private String reportContentDetails;
    private String reportSummary;
}