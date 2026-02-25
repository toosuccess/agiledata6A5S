package com.agiledata.entity;

import lombok.Data;

import java.util.Date;

@Data
public class CalendarInfo {
    private Date calendarDate;
    private Integer year;
    private Integer month;
    private Integer day;
    private Integer weekday;
    private Integer isWeekend;
    private Integer isHoliday;
    private String holidayName;
    private Integer isWorkdayMakeup;
    private Integer isWorkday;
}