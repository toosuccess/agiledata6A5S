# 团队负载图表基准线调试报告

## 问题描述

在柱状图上没有显示基准条线。

## 可能的问题原因

### 1. 基准线条件判断失败

**检查点**：`showBaseLine.value && baseHours.value > 0`

**可能原因**：
- `showBaseLine.value` 为 false
- `baseHours.value` 为 0 或负数
- 基准工时计算失败

**调试方法**：
1. 打开浏览器控制台（F12）
2. 查看控制台日志中的 `检查基准线条件` 输出
3. 确认 `showBaseLine` 和 `baseHours` 的值

### 2. 图表初始化时机问题

**检查点**：图表初始化函数 `initChart()`

**可能原因**：
- 图表在基准线数据计算完成之前就已经初始化
- `watch` 监听器没有正确触发
- 图表实例更新失败

**调试方法**：
1. 查看控制台日志中的 `=== 初始化图表 ===` 输出
2. 确认日志输出顺序：应该先计算基准工时，再初始化图表
3. 检查 `showBaseLine` 和 `baseHours` 的值是否正确

### 3. 图表配置问题

**检查点**：`chartOptions.annotations`

**可能原因**：
- 基准线配置格式不正确
- @antv/g2plot 版本不支持 annotations
- 图表类型不支持基准线

**调试方法**：
1. 查看控制台日志中的 `图表配置` 输出
2. 确认 `annotations` 属性是否存在
3. 检查 @antv/g2plot 版本是否支持 annotations

### 4. 数据加载顺序问题

**检查点**：`calculateTeamLoad()` 和 `calculateBaseHours()`

**可能原因**：
- 基准工时计算在图表初始化之后完成
- Promise.all 并行执行导致时序问题
- 数据加载失败导致基准线未计算

**调试方法**：
1. 查看控制台日志中的 `=== 开始计算基准工时 ===` 输出
2. 确认基准工时计算是否成功
3. 检查 `工作日天数` 和 `基准工时` 的计算结果

## 调试步骤

### 步骤 1：检查浏览器控制台

1. 打开浏览器，访问 http://localhost:5174
2. 按 F12 打开开发者工具
3. 切换到 "Console" 标签
4. 切换到 "团队负载" 页面
5. 查看控制台日志输出

**预期日志输出顺序**：
```
=== 开始计算基准工时 ===
获取到的迭代: {...}
当前日期: 2026-02-11
迭代结束日期: 2026-03-19
计算工作日天数: 2026-02-11 到 2026-03-19
开始计算: ... 到 ...
... (每天的日期计算日志)
计算结果: 26 个工作日
工作日天数: 26
基准工时: 208
是否显示基准线: true
=== 初始化图表 ===
teamLoadData: [...]
showBaseLine: true
baseHours: 208
检查基准线条件: true 208
添加基准线配置: 208
图表配置: {..., annotations: [...]}
创建新图表 / 更新现有图表
```

### 步骤 2：检查 API 响应

1. 打开浏览器，访问 http://localhost:8081/api/agile/sprints
2. 确认返回的迭代数据包含 `begindate` 和 `enddate` 字段
3. 确认日期格式正确（ISO 格式）

### 步骤 3：检查图表容器

1. 打开浏览器开发者工具
2. 切换到 "Elements" 标签
3. 搜索 `team-load-chart` 元素
4. 确认元素存在且可见

### 步骤 4：检查 @antv/g2plot 版本

1. 打开浏览器控制台
2. 输入 `Column` 查看是否有报错
3. 检查 @antv/g2plot 是否支持 annotations

## 常见问题解决方案

### 问题 1：基准工时计算失败

**症状**：控制台没有 `基准工时: xxx` 的输出

**解决方案**：
1. 检查 API 响应是否正常
2. 检查 `getLatestSprint()` 函数是否正确获取迭代数据
3. 检查 `getWorkingDaysCount()` 函数是否正确计算工作日

### 问题 2：基准线条件判断失败

**症状**：控制台输出 `不显示基准线`

**解决方案**：
1. 检查 `showBaseLine.value` 是否为 true
2. 检查 `baseHours.value` 是否大于 0
3. 检查基准工时计算是否成功

### 问题 3：图表配置问题

**症状**：控制台输出 `图表配置` 但没有 `annotations` 属性

**解决方案**：
1. 检查 @antv/g2plot 版本是否支持 annotations
2. 检查基准线配置格式是否正确
3. 尝试更新 @antv/g2plot 到最新版本

### 问题 4：图表初始化时机问题

**症状**：图表在基准线数据计算完成之前就已经初始化

**解决方案**：
1. 确保 `calculateBaseHours()` 在 `initChart()` 之前完成
2. 检查 `watch` 监听器是否正确触发
3. 手动调用 `initChart()` 更新图表

## 手动测试方法

### 方法 1：强制显示基准线

在浏览器控制台中执行：
```javascript
// 获取 Vue 组件实例
const vm = document.querySelector('.team-load').__vue__;

// 强制设置基准线数据
vm.baseHours = 200;
vm.showBaseLine = true;

// 手动更新图表
vm.initChart();
```

### 方法 2：检查图表配置

在浏览器控制台中执行：
```javascript
// 获取图表实例
const chart = document.querySelector('#team-load-chart').__chart__;

// 查看图表配置
console.log(chart.options);

// 查看是否有 annotations
console.log(chart.options.annotations);
```

### 方法 3：重新初始化图表

在浏览器控制台中执行：
```javascript
// 获取 Vue 组件实例
const vm = document.querySelector('.team-load').__vue__;

// 销毁现有图表
if (vm.chartInstance) {
  vm.chartInstance.destroy();
  vm.chartInstance = null;
}

// 重新初始化图表
vm.initChart();
```

## 结论

通过以上调试步骤，可以快速定位基准线不显示的问题原因。最常见的问题包括：

1. 基准工时计算失败
2. 基准线条件判断失败
3. 图表初始化时机问题
4. 图表配置问题

建议在浏览器控制台中查看详细的调试日志，根据日志输出定位具体问题。