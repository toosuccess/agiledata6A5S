@echo off
chcp 65001 >nul
echo ==========================================
echo AgileData 桌面应用打包脚本
echo ==========================================
echo.

:: 检查Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到Node.js，请先安装Node.js
    pause
    exit /b 1
)

:: 检查Java
java -version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到Java，请先安装Java 11或更高版本
    pause
    exit /b 1
)

:: 检查Maven
mvn --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到Maven，请先安装Maven
    pause
    exit /b 1
)

echo [1/5] 安装Electron依赖...
call npm install
echo.

echo [2/5] 构建前端项目...
cd agile-frontend
call npm install
call npm run build
if errorlevel 1 (
    echo [错误] 前端构建失败
    pause
    exit /b 1
)
cd ..
echo.

echo [3/5] 构建后端项目...
cd agile-backend
call mvn clean package -DskipTests
if errorlevel 1 (
    echo [错误] 后端构建失败
    pause
    exit /b 1
)
cd ..
echo.

echo [4/5] 打包Electron应用...
call npm run build:win
if errorlevel 1 (
    echo [错误] Electron打包失败
    pause
    exit /b 1
)
echo.

echo [5/5] 打包完成！
echo.
echo ==========================================
echo 输出文件位置：
echo   - 安装包: dist-electron\AgileData Setup 1.0.0.exe
echo   - 便携版: dist-electron\AgileData-Portable-1.0.0.exe
echo ==========================================
echo.
pause
