package com.agiledata.mapper;

import com.agiledata.entity.BugInfo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface BugMapper {
    @Select("SELECT " +
            "  v.bugId AS bugId, " +
            "  v.产品id AS productId, " +
            "  v.执行ID AS executionId, " +
            "  v.执行名称 AS executionName, " +
            "  v.bug标题 AS bugTitle, " +
            "  v.bug状态 AS bugStatus, " +
            "  v.Bug类型 AS bugType, " +
            "  v.Bug解决方案 AS bugSolution, " +
            "  v.指派给谁 AS assignee, " +
            "  v.指派日期 AS assignDate, " +
            "  v.创建日期 AS createDate, " +
            "  v.Bug提出人 AS bugReporter, " +
            "  v.Bug解决人 AS bugResolver, " +
            "  v.`bug耗时（分钟）` AS bugDurationMin, " +
            "  v.`bug耗时（分钟）去除节假日` AS bugDurationMinExclHoliday, " +
            "  v.解决日期 AS resolveDate, " +
            "  v.严重级别 AS severityLevel, " +
            "  v.`bug归属人` AS bugOwner, " +
            "  v.`bug来源(QC/ISV)` AS bugSource, " +
            "  v.创建时间 AS createTime " +
            "FROM agile_bug_proccess_wps_view v " +
            "WHERE " +
            "  v.`bug归属人` = #{bugOwner} " +
            "  AND v.`bug状态` NOT IN ('closed','resolved') " +
            "ORDER BY v.创建时间 DESC")
    List<BugInfo> getBugList(String bugOwner);
}