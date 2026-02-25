package com.agiledata.service;

import com.agiledata.entity.TaskInfo;
import com.agiledata.mapper.TaskMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class TaskService {
    @Autowired
    private TaskMapper taskMapper;

    public List<TaskInfo> getTaskList(String assignee) {
        try {
            List<TaskInfo> tasks = taskMapper.getTaskList(assignee);
            
            // 添加临期任务逻辑：任务结束时间等于当前时间
            LocalDate currentDate = LocalDate.now();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            
            for (TaskInfo task : tasks) {
                if (task.getPlannedEndDate() != null) {
                    // 解析计划结束日期
                    LocalDate endDate = LocalDate.parse(task.getPlannedEndDate(), formatter);
                    
                    // 如果结束日期早于当前日期，且任务状态不是已完成，则标记为延期
                    if (endDate.isBefore(currentDate)) {
                        if (!"已完成".equals(task.getTaskStatus()) && !"已关闭".equals(task.getTaskStatus())) {
                            task.setProgressStatus("延期");
                        }
                    }
                    // 如果结束日期等于当前日期，且任务状态不是已完成，则标记为临期
                    else if (endDate.equals(currentDate)) {
                        if (!"已完成".equals(task.getTaskStatus()) && !"已关闭".equals(task.getTaskStatus())) {
                            task.setProgressStatus("临期");
                        }
                    }
                }
            }
            
            return tasks;
        } catch (Exception e) {
            System.out.println("获取任务清单失败: " + e.getMessage());
            // 返回空列表，避免前端崩溃
            return new ArrayList<>();
        }
    }
    
    public List<TaskInfo> getTaskListByRequirementId(String assignee, String requirementId) {
        try {
            List<TaskInfo> tasks = taskMapper.getTaskListByRequirementId(assignee, requirementId);
            
            // 添加临期任务逻辑：任务结束时间等于当前时间
            LocalDate currentDate = LocalDate.now();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            
            for (TaskInfo task : tasks) {
                if (task.getPlannedEndDate() != null) {
                    // 解析计划结束日期
                    LocalDate endDate = LocalDate.parse(task.getPlannedEndDate(), formatter);
                    
                    // 如果结束日期早于当前日期，且任务状态不是已完成，则标记为延期
                    if (endDate.isBefore(currentDate)) {
                        if (!"已完成".equals(task.getTaskStatus()) && !"已关闭".equals(task.getTaskStatus())) {
                            task.setProgressStatus("延期");
                        }
                    }
                    // 如果结束日期等于当前日期，且任务状态不是已完成，则标记为临期
                    else if (endDate.equals(currentDate)) {
                        if (!"已完成".equals(task.getTaskStatus()) && !"已关闭".equals(task.getTaskStatus())) {
                            task.setProgressStatus("临期");
                        }
                    }
                }
            }
            
            return tasks;
        } catch (Exception e) {
            System.out.println("获取任务清单失败: " + e.getMessage());
            // 返回空列表，避免前端崩溃
            return new ArrayList<>();
        }
    }
    
    public List<TaskInfo> getRequirements(String assignee) {
        try {
            return taskMapper.getRequirements(assignee);
        } catch (Exception e) {
            System.out.println("获取需求列表失败: " + e.getMessage());
            // 返回空列表，避免前端崩溃
            return new ArrayList<>();
        }
    }
}