package com.agiledata.entity;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class EffortInfo {
    private String reportId;
    private String reportUserName;
    private String reportContent;
    private BigDecimal consumed;
    private String reportType;
    private String reportDate;
    private String executionId;
    private String executionName;
    private String requirementName;
    private String requirementId;
    private String taskId;
    private String taskName;
    private String taskType;
    private String taskStatus;
    private String bugId;
    private String bugTitle;
    private String bugStatus;
    private String bugSeverity;
    private String taskCategory;
    private String taskIds;
}
