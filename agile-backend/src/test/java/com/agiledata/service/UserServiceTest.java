package com.agiledata.service;

import com.agiledata.entity.UserInfo;
import com.agiledata.mapper.UserMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class UserServiceTest {

    @Mock
    private UserMapper userMapper;

    @InjectMocks
    private UserService userService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void getUserList_shouldReturnUserList() {
        // 准备测试数据
        List<UserInfo> userList = new ArrayList<>();
        UserInfo user1 = new UserInfo();
        user1.setUsername("黄立伟");
        user1.setLeavePeriod("正常");
        userList.add(user1);

        UserInfo user2 = new UserInfo();
        user2.setUsername("韦春燕");
        user2.setLeavePeriod("请假");
        userList.add(user2);

        // 模拟Mapper层返回
        when(userMapper.getUserList("2026-01-09")).thenReturn(userList);

        // 执行测试
        List<UserInfo> result = userService.getUserList("2026-01-09");

        // 验证结果
        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals("黄立伟", result.get(0).getUsername());
        assertEquals("正常", result.get(0).getLeavePeriod());
        assertEquals("韦春燕", result.get(1).getUsername());
        assertEquals("请假", result.get(1).getLeavePeriod());

        // 验证Mapper方法被调用
        verify(userMapper, times(1)).getUserList("2026-01-09");
    }

    @Test
    void getUserList_withNoData_shouldReturnEmptyList() {
        // 模拟Mapper层返回空列表
        when(userMapper.getUserList("2026-01-09")).thenReturn(new ArrayList<>());

        // 执行测试
        List<UserInfo> result = userService.getUserList("2026-01-09");

        // 验证结果
        assertNotNull(result);
        assertTrue(result.isEmpty());

        // 验证Mapper方法被调用
        verify(userMapper, times(1)).getUserList("2026-01-09");
    }

    @Test
    void getUserList_withNullDate_shouldHandleGracefully() {
        // 模拟Mapper层返回数据
        List<UserInfo> userList = new ArrayList<>();
        when(userMapper.getUserList(null)).thenReturn(userList);

        // 执行测试
        List<UserInfo> result = userService.getUserList(null);

        // 验证结果
        assertNotNull(result);

        // 验证Mapper方法被调用
        verify(userMapper, times(1)).getUserList(null);
    }
}