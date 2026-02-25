import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  // 使用相对路径，使构建后的资源能在Electron中正确加载
  base: './',
  server: {
    port: 5174, // 设置固定端口
    proxy: {
      // 配置API代理
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        rewrite: (path) => path,
      },
      // 直接调用外部Zen服务的代理
      '/external-zen': {
        target: 'http://localhost:33333/mobile/zen',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/external-zen/, ''),
      },
    },
  },
})
