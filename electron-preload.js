const { contextBridge, ipcRenderer } = require('electron');

// 暴露安全的API给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 获取应用版本
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),

  // 检查后端状态
  checkBackendStatus: () => ipcRenderer.invoke('check-backend-status'),

  // 平台信息
  platform: process.platform,

  // 是否是Electron环境
  isElectron: true
});
