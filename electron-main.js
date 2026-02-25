const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn, exec } = require('child_process');
const fs = require('fs');

let mainWindow;
let backendProcess;
let frontendProcess;

// 判断是否是开发环境
const isDev = process.env.NODE_ENV === 'development';

// 获取资源路径 - 根据当前文件位置计算
const getResourcePath = (relativePath) => {
  // 在打包后的应用中，resources目录与当前文件的位置关系
  // electron-main.js 在 resources/app/ 目录下
  return path.join(__dirname, '..', relativePath);
};

// 启动后端服务
function startBackend() {
  return new Promise((resolve, reject) => {
    const jarPath = getResourcePath('agile-backend/target/agile-backend-1.0-SNAPSHOT.jar');

    if (!fs.existsSync(jarPath)) {
      reject(new Error(`Backend JAR not found at: ${jarPath}`));
      return;
    }

    console.log('Starting backend server...');
    console.log('JAR Path:', jarPath);

    // 启动Java进程
    backendProcess = spawn('java', ['-jar', jarPath], {
      stdio: 'pipe',
      detached: false
    });

    let backendStarted = false;

    backendProcess.stdout.on('data', (data) => {
      const output = data.toString();
      console.log(`Backend: ${output}`);

      // 检测后端启动成功
      if (output.includes('Started AgileBackendApplication') ||
          output.includes('Tomcat started on port')) {
        backendStarted = true;
        console.log('Backend server started successfully on port 8081');
        resolve();
      }
    });

    backendProcess.stderr.on('data', (data) => {
      console.error(`Backend Error: ${data.toString()}`);
    });

    backendProcess.on('error', (error) => {
      console.error('Failed to start backend:', error);
      reject(error);
    });

    backendProcess.on('close', (code) => {
      console.log(`Backend process exited with code ${code}`);
      if (!backendStarted) {
        reject(new Error(`Backend process exited unexpectedly with code ${code}`));
      }
    });

    // 超时检测
    setTimeout(() => {
      if (!backendStarted) {
        reject(new Error('Backend startup timeout (30s)'));
      }
    }, 30000);
  });
}

// 创建主窗口
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'electron-preload.js'),
      // 允许跨域请求
      webSecurity: false
    },
    show: false // 先不显示，等加载完成后再显示
  });

  // 加载前端页面
  const frontendPath = getResourcePath('agile-frontend/dist/index.html');
  
  console.log('Checking frontend path:', frontendPath, 'exists:', fs.existsSync(frontendPath));

  if (fs.existsSync(frontendPath)) {
    // 生产环境：加载打包后的文件
    console.log('Loading frontend from:', frontendPath);
    mainWindow.loadFile(frontendPath).catch(err => {
      console.error('Failed to load frontend:', err);
    });
  } else {
    // 开发环境：加载开发服务器
    console.log('Loading frontend from dev server: http://localhost:5174');
    mainWindow.loadURL('http://localhost:5174').catch(err => {
      console.error('Failed to load dev server:', err);
    });
  }

  // 窗口加载完成后显示
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    // 始终打开开发者工具以便调试
    mainWindow.webContents.openDevTools();
  });

  // 监听页面加载失败
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Page failed to load:', errorCode, errorDescription);
  });

  // 监听控制台消息
  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    console.log(`[Renderer ${level}] ${message}`);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// 检查后端服务是否已启动
function checkBackendStatus() {
  return new Promise((resolve) => {
    const http = require('http');
    const options = {
      hostname: 'localhost',
      port: 8081,
      path: '/api/test',
      method: 'GET',
      timeout: 2000
    };

    const req = http.request(options, (res) => {
      resolve(true);
    });

    req.on('error', () => {
      resolve(false);
    });

    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });

    req.end();
  });
}

// 应用启动
async function initializeApp() {
  try {
    // 检查后端是否已运行
    const isBackendRunning = await checkBackendStatus();

    if (!isBackendRunning) {
      console.log('Backend not running, starting it...');
      await startBackend();
    } else {
      console.log('Backend is already running');
    }

    // 创建窗口
    createWindow();
  } catch (error) {
    console.error('Failed to initialize app:', error);
    // 即使后端启动失败，也尝试创建窗口
    createWindow();
  }
}

// Electron 应用事件
app.whenReady().then(initializeApp);

app.on('window-all-closed', () => {
  // 关闭后端进程
  if (backendProcess) {
    console.log('Stopping backend server...');
    if (process.platform === 'win32') {
      exec(`taskkill /pid ${backendProcess.pid} /T /F`, (err) => {
        if (err) {
          console.error('Error killing backend process:', err);
        }
      });
    } else {
      backendProcess.kill('SIGTERM');
    }
  }

  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC 通信
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

ipcMain.handle('check-backend-status', async () => {
  return await checkBackendStatus();
});
