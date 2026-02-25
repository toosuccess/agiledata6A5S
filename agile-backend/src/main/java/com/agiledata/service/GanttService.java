package com.agiledata.service;

import com.agiledata.entity.GanttInfo;
import com.agiledata.mapper.GanttMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class GanttService {
    @Autowired
    private GanttMapper ganttMapper;

    public List<GanttInfo> getGanttList(String assignedTo) {
        try {
            return ganttMapper.getGanttList(assignedTo);
        } catch (Exception e) {
            System.out.println("获取需求甘特图数据失败: " + e.getMessage());
            // 返回空列表，避免前端崩溃
            return new ArrayList<>();
        }
    }
}