package com.agiledata.entity;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class TaskInfo {
    private String sprintName;
    private String taskId;
    private String requirementId;
    private String requirementName;
    private String taskName;
    private String assignee;
    private String taskType;
    private String taskStatus;
    private String plannedStartDate;
    private String plannedEndDate;
    private BigDecimal estimatedHours;
    private BigDecimal spentHours;
    private String progressStatus;
    private String taskCategory;
    private String taskIds;
    private Integer isDelayed;
    private Integer isAllCompleted;
}