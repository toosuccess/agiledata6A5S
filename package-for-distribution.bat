@echo off
chcp 65001 >nul
echo ==========================================
echo AgileData 应用打包脚本
echo ==========================================
echo.

set SOURCE_DIR=dist-electron\win-unpacked
set OUTPUT_DIR=dist-electron
set ZIP_NAME=AgileData-v1.0.0-Windows-x64.zip

if not exist "%SOURCE_DIR%" (
    echo [错误] 未找到打包源文件: %SOURCE_DIR%
    echo 请先运行 npm run pack 或 npm run build:win
    pause
    exit /b 1
)

echo [1/3] 正在清理旧文件...
if exist "%OUTPUT_DIR%\%ZIP_NAME%" del "%OUTPUT_DIR%\%ZIP_NAME%"
if exist "%OUTPUT_DIR%\AgileData-Portable" rmdir /s /q "%OUTPUT_DIR%\AgileData-Portable"
echo 清理完成
echo.

echo [2/3] 正在复制文件...
mkdir "%OUTPUT_DIR%\AgileData-Portable"
xcopy /s /e /i /q "%SOURCE_DIR%\*" "%OUTPUT_DIR%\AgileData-Portable\" >nul
echo 复制完成
echo.

echo [3/3] 正在创建压缩包...
:: 使用PowerShell创建zip文件
powershell -Command "Add-Type -Assembly System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('%OUTPUT_DIR%\AgileData-Portable', '%OUTPUT_DIR%\%ZIP_NAME%')"
if errorlevel 1 (
    echo [警告] 压缩失败，保留文件夹形式
) else (
    echo 压缩包创建成功
)
echo.

echo ==========================================
echo 打包完成！
echo ==========================================
echo.
echo 输出文件：
echo   - 文件夹: %OUTPUT_DIR%\AgileData-Portable\
echo   - 压缩包: %OUTPUT_DIR%\%ZIP_NAME%
echo.
echo 使用说明：
echo   1. 解压压缩包到任意位置
echo   2. 确保已安装Java 11或更高版本
echo   3. 运行 AgileData.exe 启动应用
echo.
echo 注意：
echo   - 首次启动可能需要几秒钟加载后端服务
echo   - 应用会自动启动后端服务(端口8081)
echo   - 关闭窗口时会自动停止后端服务
echo.
pause
