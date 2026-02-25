## 问题分析

用户要求在获取任务数据时，过滤掉`taskStatus`为"cancel"的任务。当前SQL查询已经排除了"done"和"closed"状态的任务，但没有排除"cancel"状态的任务。

## 解决方案

在TaskMapper.xml文件的getTaskList SQL查询中，修改WHERE条件，将"cancel"状态添加到排除列表中。

## 实现步骤

1. **修改TaskMapper.xml文件**：

   * 找到`getTaskList`查询的WHERE条件

   * 在`taskStatus`的排除列表中添加"cancel"

   * 更新SQL查询，确保不返回取消状态的任务

2. **验证查询效果**：

   * 确保取消状态的任务不会被查询返回

   * 确保其他状态的任务正常返回

## 代码修改点

1. **文件**：`d:\workspace\agiledata6A5S\agile-backend\src\main\resources\mapper\TaskMapper.xml`

   * **查询**：`getTaskList` (第4-23行)

   * **修改位置**：WHERE条件中的`taskStatus`排除列表 (第21行)

## 预期效果

* 状态为"cancel"的任务不会被查询返回

* 前端不会收到取消状态的任务数据

* 任务列表中只显示有效状态的任务

## 技术细节

* 使用SQL的`NOT IN`子句来排除指定状态

* 保持查询性能高效，不增加额外的查询开销

* 确保与现有查询逻辑兼容

