package com.agiledata.entity;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class GanttInfo {
    private String assignedTo;
    private String requirementName;
    private String requirementStartTime;
    private String requirementEndTime;
    private BigDecimal totalEstimatedHours;
    private BigDecimal totalConsumedHours;
    private BigDecimal progress;
    private String requirementStatus;
}