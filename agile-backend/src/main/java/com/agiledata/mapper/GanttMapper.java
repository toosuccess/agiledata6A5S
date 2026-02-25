package com.agiledata.mapper;

import com.agiledata.entity.GanttInfo;
import com.agiledata.entity.RequirementGanttInfo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface GanttMapper {
    @Select("SELECT " +
            "   `指派给` AS `assignedTo`, " +
            "    `需求名称` AS `requirementName`, " +
            "    `需求开始时间` AS `requirementStartTime`, " +
            "    `需求结束时间` AS `requirementEndTime`, " +
            "    `预计工时累计` AS `totalEstimatedHours`, " +
            "    `已耗工时累计` AS `totalConsumedHours`, " +
            "    `进度` AS `progress`, " +
            "    `需求状态` AS `requirementStatus` " +
            "FROM ( " +
            "    SELECT " + 
            "        `指派给`, " +
            "        `需求名称`, " +
            "        MIN(`计划开始`) AS `需求开始时间`, " +
            "        MAX(`计划结束`) AS `需求结束时间`, " +
            "        SUM(`预计工时`) AS `预计工时累计`, " +
            "        SUM(`已耗工时`) AS `已耗工时累计`, " +
            "        IFNULL(SUM(`已耗工时`) / NULLIF(SUM(`预计工时`), 0), 0) AS `进度`, " +
            "        CASE " +
            "            WHEN COUNT(CASE WHEN `进度状况` = '延期' THEN 1 END) > 0 THEN '延期' " +
            "            WHEN COUNT(CASE WHEN `进度状况` = '滞后' THEN 1 END) > 0 THEN '滞后' " +
            "            WHEN COUNT(CASE WHEN `进度状况` = '缓慢' THEN 1 END) > 0 THEN '缓慢' " +
            "            ELSE '正常' " +
            "        END AS `需求状态` " +
            "    FROM `weekly_report_task` " +
            "    WHERE `指派给` = #{assignedTo} " +
            "      AND `需求名称` IS NOT NULL AND `需求ID` <> 0  " +
            "      AND EXISTS ( " +
            "          SELECT 1 " +
            "          FROM `weekly_report_task` t2 " +
            "          WHERE t2.`需求名称` = `weekly_report_task`.`需求名称` " +
            "            AND t2.`指派给` = `weekly_report_task`.`指派给` " +
            "            AND t2.`需求名称` IS NOT NULL AND t2.`需求ID` <> 0 " +
            "            AND t2.`任务状态` <> 'done' " +
            "      ) " +
            "    GROUP BY `指派给`, `需求名称` " +
            ") AS task_summary " +
            "ORDER BY `需求名称`, `指派给`")
    List<GanttInfo> getGanttList(String assignedTo);
    
    @Select({
        "SELECT ",
        "    `迭代名称` AS `executionName`, ",
        "    `需求ID` AS `requirementId`, ",
        "    `需求名称` AS `requirementName`, ",
        "    `指派给` AS `assignedTo`, ",
        "    `任务类型` AS `workType`, ",
        "    `需求开始时间` AS `requirementStartTime`, ",
        "    `需求结束时间` AS `requirementEndTime`, ",
        "    `预计工时累计` AS `totalEstimatedHours`, ",
        "    `已耗工时累计` AS `totalConsumedHours`, ",
        "    `进度` AS `progress`, ",
        "    `进度状态` AS `requirementStatus`, ",
        "    `需求状态` AS `storyStatus` ",
        "FROM ( ",
        "    SELECT ",
        "        `迭代名称`, ",
        "        `指派给`, ",
        "        `需求ID`, ",
        "        `需求名称`, ",
        "        `任务类型`, ",
        "        MIN(`计划开始`) AS `需求开始时间`, ",
        "        MAX(`计划结束`) AS `需求结束时间`, ",
        "        SUM(`预计工时`) AS `预计工时累计`, ",
        "        SUM(`已耗工时`) AS `已耗工时累计`, ",
        "        IFNULL(SUM(`已耗工时`) / NULLIF(SUM(`预计工时`), 0), 0) AS `进度`, ",
        "        CASE ",
        "            WHEN COUNT(CASE WHEN `进度状况` = '延期' THEN 1 END) > 0 THEN '延期' ",
        "            WHEN COUNT(CASE WHEN `进度状况` = '滞后' THEN 1 END) > 0 THEN '滞后' ",
        "            WHEN COUNT(CASE WHEN `进度状况` = '缓慢' THEN 1 END) > 0 THEN '缓慢' ",
        "            ELSE '正常' ",
        "        END AS `进度状态`, ",
        "        CASE ",
        "            WHEN COUNT(CASE WHEN `需求状态` = '完成' THEN 1 END) > 0 THEN '完成' ",
        "            WHEN COUNT(CASE WHEN `需求状态` = '未完成' THEN 1 END) > 0 THEN '未完成' ",
        "            ELSE '完成' ",
        "        END AS `需求状态` ",
        "    FROM `weekly_report_task` ",
        "    WHERE `指派给` IS NOT NULL ",
        "      AND `需求名称` IS NOT NULL AND `需求ID` <> 0  AND  `任务类型` not in ('demand','leave')  AND  `任务状态` NOT IN ('cancel')  ",
        "      AND (#{requirementId} IS NULL OR `需求ID` = #{requirementId}) ",
        "    GROUP BY `指派给`, `需求ID`, `需求名称`, `任务类型`, `迭代名称` ",
        ") AS tweekly_report_task_en ",
        "ORDER BY `迭代名称` desc , `需求ID` desc , `需求名称`, `任务类型`, `指派给`"
    })
    List<RequirementGanttInfo> getRequirementsGanttList(@Param("requirementId") Integer requirementId);
}