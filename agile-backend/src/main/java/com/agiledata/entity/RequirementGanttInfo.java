package com.agiledata.entity;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class RequirementGanttInfo {
    private String executionName;
    private Integer requirementId;
    private String requirementName;
    private String assignedTo;
    private String workType;
    private String requirementStartTime;
    private String requirementEndTime;
    private BigDecimal totalEstimatedHours;
    private BigDecimal totalConsumedHours;
    private BigDecimal progress;
    private String requirementStatus;
    private String storyStatus;
}