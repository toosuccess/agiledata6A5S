package com.agiledata.entity;

import lombok.Data;

import java.util.Date;

@Data
public class BugInfo {
    private Long bugId;
    private String productId;
    private String executionId;
    private String executionName;
    private String bugTitle;
    private String bugStatus;
    private String bugType;
    private String bugSolution;
    private String assignee;
    private Date assignDate;
    private Date createDate;
    private String bugReporter;
    private String bugResolver;
    private Integer bugDurationMin;
    private Integer bugDurationMinExclHoliday;
    private Date resolveDate;
    private String severityLevel;
    private String bugOwner;
    private String bugSource;
    private Date createTime;
}