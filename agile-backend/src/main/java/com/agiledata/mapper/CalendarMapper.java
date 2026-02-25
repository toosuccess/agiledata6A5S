package com.agiledata.mapper;

import com.agiledata.entity.CalendarInfo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface CalendarMapper {
    // 获取指定日期范围内的日历数据
    @Select("SELECT * FROM calendar WHERE calendar_date BETWEEN #{startDate} AND #{endDate} ORDER BY calendar_date ASC")
    List<CalendarInfo> getCalendarList(String startDate, String endDate);

    // 获取过去N个工作日的日期
    @Select("SELECT calendar_date FROM calendar WHERE calendar_date < #{endDate} AND is_workday = 1 ORDER BY calendar_date DESC LIMIT #{days}")
    List<String> getLastWorkingDays(String endDate, Integer days);
}
