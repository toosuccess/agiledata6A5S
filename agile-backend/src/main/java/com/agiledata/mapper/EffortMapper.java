package com.agiledata.mapper;

import com.agiledata.entity.EffortInfo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface EffortMapper {
    List<EffortInfo> getEffortByUserAndDates(
        @Param("reportUserName") String reportUserName,
        @Param("startDate") String startDate,
        @Param("endDate") String endDate
    );
}
