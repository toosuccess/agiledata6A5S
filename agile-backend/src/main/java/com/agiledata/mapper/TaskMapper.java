package com.agiledata.mapper;

import com.agiledata.entity.TaskInfo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface TaskMapper {
    List<TaskInfo> getTaskList(String assignee);
    List<TaskInfo> getTaskListByRequirementId(String assignee, String requirementId);
    List<TaskInfo> getRequirements(String assignee);
}