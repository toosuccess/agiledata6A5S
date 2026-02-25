package com.agiledata.service;

import com.agiledata.entity.EffortInfo;
import com.agiledata.mapper.EffortMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EffortService {
    @Autowired
    private EffortMapper effortMapper;

    public List<EffortInfo> getEffortByUserAndDates(String reportUserName, String startDate, String endDate) {
        return effortMapper.getEffortByUserAndDates(reportUserName, startDate, endDate);
    }
}
