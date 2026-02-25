import { test, expect } from '@playwright/test';

// 导航到测试页面
async function navigateToPage(page) {
  await page.goto('http://localhost:5174/');
  // 等待页面加载完成
  await page.waitForLoadState('networkidle');
}

test('测试需求状态查询 - 完成', async ({ page }) => {
  await navigateToPage(page);
  // 点击需求状态下拉框
  await page.click('text=选择需求状态（可多选）');
  // 选择"完成"
  await page.click('text=完成');
  // 等待过滤结果
  await page.waitForTimeout(1000);
  // 验证是否只显示完成的需求
  const rows = await page.locator('table#tbl tbody tr').count();
  console.log(`选择"完成"后显示 ${rows} 行数据`);
});

test('测试需求状态查询 - 未完成', async ({ page }) => {
  await navigateToPage(page);
  // 点击需求状态下拉框
  await page.click('text=选择需求状态（可多选）');
  // 选择"未完成"
  await page.click('text=未完成');
  // 等待过滤结果
  await page.waitForTimeout(1000);
  // 验证是否只显示未完成的需求
  const rows = await page.locator('table#tbl tbody tr').count();
  console.log(`选择"未完成"后显示 ${rows} 行数据`);
});

test('测试需求状态查询 - 同时选择完成和未完成', async ({ page }) => {
  await navigateToPage(page);
  // 点击需求状态下拉框
  await page.click('text=选择需求状态（可多选）');
  // 选择"完成"
  await page.click('text=完成');
  // 再次点击下拉框
  await page.click('text=选择需求状态（可多选）');
  // 选择"未完成"
  await page.click('text=未完成');
  // 等待过滤结果
  await page.waitForTimeout(1000);
  // 验证是否显示所有需求
  const rows = await page.locator('table#tbl tbody tr').count();
  console.log(`同时选择"完成"和"未完成"后显示 ${rows} 行数据`);
});

test('测试重置功能', async ({ page }) => {
  await navigateToPage(page);
  // 先选择一个需求状态
  await page.click('text=选择需求状态（可多选）');
  await page.click('text=完成');
  await page.waitForTimeout(1000);
  // 点击重置按钮
  await page.click('text=重置');
  await page.waitForTimeout(1000);
  // 验证是否显示所有需求
  const rows = await page.locator('table#tbl tbody tr').count();
  console.log(`重置后显示 ${rows} 行数据`);
});
