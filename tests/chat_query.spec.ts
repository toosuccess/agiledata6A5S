import { test, expect } from '@playwright/test';

test('测试敏数华为区小助理出货数量查询', async ({ page }) => {
  // 1. 访问指定URL
  await page.goto('https://ania-web.digiwincloud.com.cn/login/sso-login?userToken=6c6b11aa-b3c6-4d71-9f3c-3038a94d7ef0&dwLang=zh_CN&platform=athena-entrance&openView=icon', {
    waitUntil: 'networkidle'
  });

  // 2. 选择"敏数华为区小助理"
  await page.click('span.side-agent-name:has-text("敏数华为区小助理")');
  await expect(page).toHaveURL(/.*nanacontent.*/);

  // 3. 输入问句
  const inputEditor = page.locator('#inputEditor');
  await inputEditor.fill('请问今年的出货数量总和是多少？');
  await inputEditor.press('Enter');

  // 4. 等待并验证结果
  await page.waitForSelector('.single-chat.owner-left');
  await page.waitForTimeout(10000); // 等待系统处理查询

  const chatArea = page.locator('.single-chat.owner-left');
  const messages = chatArea.locator('[class*="message"]');

  // 5. 截图保存结果
  await chatArea.last().screenshot({
    path: `d:\\workspace\\agiledata6A5S\\chat_result_screenshot-${new Date().toISOString().replace(/:/g, '-')}.png`,
    fullPage: false
  });

  // 6. 验证返回内容
  const lastMessage = messages.nth(messages.count() - 1);
  await expect(lastMessage).toContainText('今年的出货数量总和');
});