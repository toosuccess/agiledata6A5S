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
        fullPage: true
      });
      
      // 获取结果文本
      console.log('正在获取结果文本...');
      const chatArea = page.locator('.single-chat.owner-left').last();
      const resultText = await chatArea.textContent();
      
      // 记录结果
      results.push({
        question: question,
        resultText: resultText,
        screenshotPath: screenshotPath
      });
      
      console.log('结果获取成功!');
    }
    
    console.log('\n===== 所有查询完成 =====');
    return { success: true, results };
    
  } catch (error) {
    console.error('测试失败:', error);
    return { success: false, error: error.message };
  } finally {
    await browser.close();
  }
}

// 运行测试
runMultiChatTest().then(result => {
  if (result.success) {
    console.log('\n测试结果汇总:');
    result.results.forEach((item, index) => {
      console.log(`\n查询 ${index + 1}:`);
      console.log(`问题: ${item.question}`);
      console.log(`截图路径: ${item.screenshotPath}`);
      console.log(`结果预览: ${item.resultText.substring(0, 100)}...`);
    });
  } else {
    console.error('测试失败:', result.error);
  }
});
