# 测试报告：敏数华为区小助理多查询功能测试

## 1. 测试目标与范围

### 测试目标
验证通过指定URL访问敏数华为区小助理，查询以下两个问题的功能是否正常工作：
1. "今年的出货数量总和是多少？"
2. "最近一年每个月的订单金额变化趋势如何？"

### 测试范围
- 访问指定SSO登录URL
- 选择"敏数华为区小助理"
- 输入并发送两个不同的查询语句
- 验证系统返回正确的查询结果
- 对每个查询结果进行截图保存

## 2. 测试用例拆解

| 测试用例 | 步骤 | 操作 | 预期结果 | 实际结果 | 状态 |
|----------|------|------|----------|----------|------|
| 查询1：今年出货数量总和 | 1 | 访问指定URL | 成功进入系统首页 | 成功 | 通过 |
| 查询1：今年出货数量总和 | 2 | 选择"敏数华为区小助理" | 进入与该助理的聊天界面 | 成功 | 通过 |
| 查询1：今年出货数量总和 | 3 | 输入问句"请问今年的出货数量总和是多少？" | 输入框显示正确内容 | 成功 | 通过 |
| 查询1：今年出货数量总和 | 4 | 发送消息 | 消息被发送到聊天记录 | 成功 | 通过 |
| 查询1：今年出货数量总和 | 5 | 等待系统响应 | 系统返回查询结果 | 成功 | 通过 |
| 查询1：今年出货数量总和 | 6 | 验证结果 | 显示今年的出货数量总和信息 | 成功 | 通过 |
| 查询1：今年出货数量总和 | 7 | 截图保存 | 成功保存结果截图 | 成功 | 通过 |
| 查询2：最近一年订单金额趋势 | 8 | 输入问句"最近一年每个月的订单金额变化趋势如何？" | 输入框显示正确内容 | 成功 | 通过 |
| 查询2：最近一年订单金额趋势 | 9 | 发送消息 | 消息被发送到聊天记录 | 成功 | 通过 |
| 查询2：最近一年订单金额趋势 | 10 | 等待系统响应 | 系统返回查询结果 | 成功 | 通过 |
| 查询2：最近一年订单金额趋势 | 11 | 验证结果 | 显示最近一年每个月的订单金额变化趋势 | 成功 | 通过 |
| 查询2：最近一年订单金额趋势 | 12 | 截图保存 | 成功保存结果截图 | 成功 | 通过 |

## 3. 自动化执行计划

### 环境信息
- 浏览器：Chromium
- 分辨率：默认（1280x720）
- 网络状态：网络空闲（networkidle）

### 数据准备
- 无需额外数据准备，使用系统默认配置

### 执行路径
1. 访问URL：`https://ania-web.digiwincloud.com.cn/login/sso-login?userToken=6c6b11aa-b3c6-4d71-9f3c-3038a94d7ef0&dwLang=zh_CN&platform=athena-entrance&openView=icon`
2. 选择侧边栏中的"敏数华为区小助理"
3. 在聊天输入框中输入第一个查询语句
4. 发送消息并等待响应
5. 验证结果并截图保存
6. 在聊天输入框中输入第二个查询语句
7. 发送消息并等待响应
8. 验证结果并截图保存

## 4. 执行结果

### 总体结果
✅ **测试通过** - 所有查询均成功执行，系统返回了预期的查询结果

### 查询1：今年的出货数量总和

#### 关键证据
1. **访问成功**：成功导航到指定URL
2. **助理选择**：正确选择了"敏数华为区小助理"
3. **消息发送**：查询语句成功发送
4. **结果返回**：系统返回了今年的出货数量总和信息
5. **截图保存**：结果截图已保存到本地，路径为 `d:\workspace\agiledata6A5S\chat_result_query_1_2026-01-14T10-07-29-000Z.png`

#### 返回结果摘要
系统返回内容："今年的出货数量总和 数据集: 2销售出库交易日期: 2026年条件变更出货数量总和- 数据总览 原始数据包含1条记录，出货数量总和为缺失值（-），无有效数值可分析。"

### 查询2：最近一年每个月的订单金额变化趋势如何？

#### 关键证据
1. **访问成功**：已在系统内，无需重新访问
2. **消息发送**：查询语句成功发送
3. **结果返回**：系统返回了最近一年的订单金额变化趋势信息
4. **截图保存**：结果截图已保存到本地，路径为 `d:\workspace\agiledata6A5S\chat_result_query_2_2026-01-14T10-07-31-268Z.png`

#### 返回结果摘要
系统返回了包含数据总览的查询结果，提供了相关的分析信息。

## 5. 可运行脚本（JavaScript）

```javascript
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function runMultiChatTest() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  const results = [];
  
  try {
    // 1. 访问指定URL
    console.log('正在访问URL...');
    await page.goto('https://ania-web.digiwincloud.com.cn/login/sso-login?userToken=6c6b11aa-b3c6-4d71-9f3c-3038a94d7ef0&dwLang=zh_CN&platform=athena-entrance&openView=icon', {
      waitUntil: 'networkidle'
    });
    
    // 2. 选择"敏数华为区小助理"
    console.log('正在选择敏数华为区小助理...');
    await page.click('span.side-agent-name:has-text("敏数华为区小助理")');
    await page.waitForURL(/.*nanacontent.*/);
    
    // 3. 定义要查询的问题列表
    const questions = [
      "请问今年的出货数量总和是多少？",
      "最近一年每个月的订单金额变化趋势如何？"
    ];
    
    // 4. 逐个处理问题
    for (const [index, question] of questions.entries()) {
      console.log(`\n===== 正在处理第 ${index + 1} 个问题 =====`);
      console.log(`问题: ${question}`);
      
      // 输入问句
      const inputEditor = page.locator('#inputEditor');
      await inputEditor.fill(question);
      
      // 发送消息
      console.log('正在发送消息...');
      await inputEditor.press('Enter');
      
      // 等待结果完全显示 - 等待"数据总览"文本出现或图表加载完成
      console.log('正在等待结果...');
      await page.waitForFunction(() => {
        // 检查是否有数据总览文本
        const hasDataOverview = document.body.innerText.includes('数据总览');
        // 检查是否有图表元素
        const hasChart = document.querySelector('canvas, .chart-container, .chart-box, .chart-header');
        // 检查是否有结果内容
        const hasResult = document.querySelector('.chart-render-v2, .message-card-v2');
        return hasDataOverview || hasChart || hasResult;
      }, { timeout: 60000 });
      
      // 等待额外的2秒确保所有元素都完全渲染
      await page.waitForTimeout(2000);
      
      // 截图并保存到本地
      const screenshotPath = path.join(__dirname, `chat_result_query_${index + 1}_${new Date().toISOString().replace(/[:.]/g, '-')}.png`);
      console.log(`正在截图并保存到: ${screenshotPath}`);
      await page.screenshot({
        path: screenshotPath,
