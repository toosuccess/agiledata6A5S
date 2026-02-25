package com.agiledata.mapper;

import com.agiledata.entity.UserInfo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface UserMapper {
    @Select("SELECT u.`报工用户` as username, IF(f.leave_period IS NULL, '正常', f.leave_period) AS leavePeriod FROM weekly_report_user u " +
            "LEFT JOIN " +
            "(" +
            " SELECT * FROM leave_form f WHERE DATE_FORMAT(f.leave_date, '%Y-%m-%d') = #{date} " +
            ") AS f " +
            "ON u.`报工用户` = f.username")
    List<UserInfo> getUserList(String date);
}