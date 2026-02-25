package com.agiledata.mapper;

import com.agiledata.entity.AssignedHours;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface AssignedHoursMapper {

    @Select("SELECT " +
            "  v.责任人 AS responsiblePerson, " +
            "  SUM(v.已分配工时) AS assignedHours " +
            "FROM ( " +
            "    SELECT " +
            "      *, " +
            "      GREATEST((v.`预估工时` - v.`报工工时`), 0) AS `已分配工时` " +
            "    FROM agile_task_proccess_wps_view v " +
            "    WHERE " +
            "      v.`责任人` = #{responsiblePerson} " +
            "      AND v.`任务状态` IN ('doing','wait','active') " +
            "      AND v.executionName IN ( " +
            "          SELECT s1.executionName " +
            "          FROM sprint s1 " +
            "          WHERE ( " +
            "              SELECT COUNT(*) " +
            "              FROM sprint s2 " +
            "              WHERE s2.begindate > s1.begindate " +
            "          ) < 4 " +
            "          ORDER BY s1.begindate DESC " +
            "      ) " +
            ") v " +
            "GROUP BY v.责任人")
    AssignedHours findByResponsiblePerson(@Param("responsiblePerson") String responsiblePerson);
}
