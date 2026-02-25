package com.agiledata.entity;

import java.util.Date;

public class Sprint {
    private Integer executionId;
    private String executionName;
    private Integer devDays;
    private Date begindate;
    private Date enddate;

    public Integer getExecutionId() {
        return executionId;
    }

    public void setExecutionId(Integer executionId) {
        this.executionId = executionId;
    }

    public String getExecutionName() {
        return executionName;
    }

    public void setExecutionName(String executionName) {
        this.executionName = executionName;
    }

    public Integer getDevDays() {
        return devDays;
    }

    public void setDevDays(Integer devDays) {
        this.devDays = devDays;
    }

    public Date getBegindate() {
        return begindate;
    }

    public void setBegindate(Date begindate) {
        this.begindate = begindate;
    }

    public Date getEnddate() {
        return enddate;
    }

    public void setEnddate(Date enddate) {
        this.enddate = enddate;
    }
}