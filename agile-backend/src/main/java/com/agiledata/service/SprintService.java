package com.agiledata.service;

import com.agiledata.entity.Sprint;
import com.agiledata.mapper.SprintMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SprintService {
    @Autowired
    private SprintMapper sprintMapper;

    // 获取所有迭代信息，按开始日期倒序排列
    public List<Sprint> getAllSprints() {
        return sprintMapper.getAllSprints();
    }

    // 根据执行ID获取迭代信息
    public Sprint getSprintById(Integer executionId) {
        return sprintMapper.getSprintById(executionId);
    }

    // 根据执行名称获取迭代信息，按开始日期倒序排列
    public List<Sprint> getSprintsByExecutionName(String executionName) {
        return sprintMapper.getSprintsByExecutionName(executionName);
    }
}