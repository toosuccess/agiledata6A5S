package com.agiledata.mapper;

import com.agiledata.entity.ReportInfo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ReportMapper {
    List<ReportInfo> getReportInfo(String reporterName, String startDate, String endDate);
}