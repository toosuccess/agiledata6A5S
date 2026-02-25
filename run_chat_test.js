const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function runChatTest() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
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
    
    // 3. 输入问句
    console.log('正在输入问句...');
    const inputEditor = page.locator('#inputEditor');
    await inputEditor.fill('请问今年的出货数量总和是多少？');
    
    // 4. 发送消息
    console.log('正在发送消息...');
    await inputEditor.press('Enter');
    
    // 5. 等待结果完全显示 - 等待"数据总览"文本出现
    console.log('正在等待结果...');
    await page.waitForSelector('text=数据总览', { timeout: 30000 });
    
    // 6. 截图并保存到本地
    const screenshotPath = path.join(__dirname, `chat_result_${new Date().toISOString().replace(/[:.]/g, '-')}.png`);
    console.log(`正在截图并保存到: ${screenshotPath}`);
    await page.screenshot({
      path: screenshotPath,
      fullPage: true
    });
    
    // 7. 验证结果
    console.log('正在验证结果...');
    const resultText = await page.textContent('text=数据总览');
    console.log('结果验证成功:', resultText ? '找到数据总览' : '未找到数据总览');
    
    console.log('\n测试完成!');
    console.log(`截图已保存到: ${screenshotPath}`);
    
    return { success: true, screenshotPath };
    
  } catch (error) {
    console.error('测试失败:', error);
    return { success: false, error: error.message };
  } finally {
    await browser.close();
  }
}

// 运行测试
runChatTest();
