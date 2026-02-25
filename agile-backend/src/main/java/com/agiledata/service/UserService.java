package com.agiledata.service;

import com.agiledata.entity.UserInfo;
import com.agiledata.mapper.UserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    @Autowired
    private UserMapper userMapper;

    public List<UserInfo> getUserList(String date) {
        return userMapper.getUserList(date);
    }
}