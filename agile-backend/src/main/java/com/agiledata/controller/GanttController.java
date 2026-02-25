package com.agiledata.controller;

import com.agiledata.entity.RequirementGanttInfo;
import com.agiledata.mapper.GanttMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/agile/requirements-gantt")
@Tag(name = "需求甘特图管理", description = "需求甘特图相关操作接口")
public class GanttController {

    @Autowired
    private GanttMapper ganttMapper;

    @GetMapping("/list")
    @Operation(summary = "获取需求甘特图列表", description = "根据需求ID查询需求甘特图数据，如果需求ID为空则返回所有需求")
    public List<RequirementGanttInfo> getRequirementsGanttList(
            @RequestParam(value = "requirementId", required = false) Integer requirementId) {
        return ganttMapper.getRequirementsGanttList(requirementId);
    }
}