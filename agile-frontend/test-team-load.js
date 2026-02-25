// 测试团队负载菜单功能
import { chromium } from 'playwright';

(async () => {
  // 启动浏览器
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  try {
    // 访问应用
    await page.goto('http://localhost:5176');
    
    // 等待页面加载完成
    await page.waitForSelector('.app-root');
    
    console.log('应用加载成功');
    
    // 获取所有菜单项
    const menuItems = await page.evaluate(() => {
      const items = document.querySelectorAll('.el-menu-item');
      return Array.from(items).map(item => item.textContent.trim());
    });
    console.log('所有菜单项:', menuItems);
    
    // 点击团队负载菜单
    await page.click('.el-menu-item:nth-child(2)');
    
    // 等待1秒，确保页面更新
    await page.waitForTimeout(1000);
    
    // 直接检查DOM结构
    const htmlContent = await page.content();
    console.log('页面包含Iframe:', htmlContent.includes('https://www.kdocs.cn/wo/sl/v11rMKBr'));
    
    // 检查团队负载视图是否显示
    const teamLoadView = await page.$$('div.team-load-section');
    console.log('团队负载视图元素数量:', teamLoadView.length);
    
    // 检查Iframe是否在DOM中
    const iframeElements = await page.$$('iframe[src="https://www.kdocs.cn/wo/sl/v11rMKBr"]');
    console.log('Iframe元素数量:', iframeElements.length);
    
    // 检查菜单是否被点击
    const menuItemClass = await page.evaluate(() => {
      return document.querySelector('.el-menu-item:nth-child(2)').className;
    });
    console.log('团队负载菜单项类名:', menuItemClass);
    
    console.log('\n测试结果:');
    console.log('1. 所有菜单项:', menuItems);
    console.log('2. 团队负载视图元素数量:', teamLoadView.length);
    console.log('3. 页面包含Iframe:', htmlContent.includes('https://www.kdocs.cn/wo/sl/v11rMKBr'));
    console.log('4. 页面包含团队负载视图:', htmlContent.includes('v-else-if="activeMenu === \'2\'"'));
    console.log('5. 团队负载菜单项类名:', menuItemClass);
    
  } catch (error) {
    console.error('测试过程中出现错误:', error);
  } finally {
    // 关闭浏览器
    await browser.close();
  }
})();