package com.agiledata.mapper;

import com.agiledata.entity.Sprint;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface SprintMapper {
    // 获取所有迭代信息，按开始日期倒序排列
    @Select("SELECT * FROM sprint ORDER BY begindate DESC")
    List<Sprint> getAllSprints();

    // 根据执行ID获取迭代信息
    @Select("SELECT * FROM sprint WHERE executionId = #{executionId}")
    Sprint getSprintById(Integer executionId);

    // 根据执行名称获取迭代信息，按开始日期倒序排列
    @Select("SELECT * FROM sprint WHERE executionName = #{executionName} ORDER BY begindate DESC")
    List<Sprint> getSprintsByExecutionName(String executionName);
}