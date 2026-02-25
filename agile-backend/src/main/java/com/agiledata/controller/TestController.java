package com.agiledata.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/agile/test")
public class TestController {

    @GetMapping("/chinese")
    public String testChinese() {
        System.out.println("测试中文字符：张三");
        return "测试中文字符：张三";
    }
}