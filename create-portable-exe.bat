@echo off
chcp 65001 >nul
echo ==========================================
echo 创建 AgileData 便携版 exe
echo ==========================================
echo.

set SOURCE_DIR=dist-electron\win-unpacked
set OUTPUT_DIR=dist-electron
set EXE_NAME=AgileData-Portable-1.0.0.exe

if not exist "%SOURCE_DIR%" (
    echo [错误] 未找到打包源文件: %SOURCE_DIR%
    echo 请先运行 npm run build:win 或 npm run pack
    pause
    exit /b 1
)

echo [1/2] 正在复制文件到临时目录...
set TEMP_DIR=%TEMP%\AgileData-Portable-Build
if exist "%TEMP_DIR%" rmdir /s /q "%TEMP_DIR%"
mkdir "%TEMP_DIR%"
xcopy /s /e /i /q "%SOURCE_DIR%\*" "%TEMP_DIR%\" >nul
echo 文件复制完成
echo.

echo [2/2] 正在创建自解压exe...
if exist "%OUTPUT_DIR%\%EXE_NAME%" del "%OUTPUT_DIR%\%EXE_NAME%"

:: 使用PowerShell创建自解压exe
echo $source = '%TEMP_DIR%'; > "%TEMP%\create-sfx.ps1"
echo $output = '%OUTPUT_DIR%\%EXE_NAME%'; >> "%TEMP%\create-sfx.ps1"
echo $exeName = 'AgileData.exe'; >> "%TEMP%\create-sfx.ps1"
echo. >> "%TEMP%\create-sfx.ps1"
echo # 创建7z压缩文件 >> "%TEMP%\create-sfx.ps1"
echo $sevenZip = 'C:\Program Files\7-Zip\7z.exe'; >> "%TEMP%\create-sfx.ps1"
echo if (-not (Test-Path $sevenZip)) { $sevenZip = 'C:\Program Files ^(x86^)\7-Zip\7z.exe' } >> "%TEMP%\create-sfx.ps1"
echo. >> "%TEMP%\create-sfx.ps1"
echo if (Test-Path $sevenZip) { >> "%TEMP%\create-sfx.ps1"
echo     $archive = [System.IO.Path]::GetTempFileName() + '.7z'; >> "%TEMP%\create-sfx.ps1"
echo     ^& $sevenZip 'a' '-r' $archive "$source\*" ^| Out-Null; >> "%TEMP%\create-sfx.ps1"
echo. >> "%TEMP%\create-sfx.ps1"
echo     # 获取7z安装目录 >> "%TEMP%\create-sfx.ps1"
echo     $sevenZipDir = Split-Path $sevenZip; >> "%TEMP%\create-sfx.ps1"
echo     $sfxModule = Join-Path $sevenZipDir '7zS.sfx'; >> "%TEMP%\create-sfx.ps1"
echo. >> "%TEMP%\create-sfx.ps1"
echo     if (Test-Path $sfxModule) { >> "%TEMP%\create-sfx.ps1"
echo         # 创建配置 >> "%TEMP%\create-sfx.ps1"
echo         $config = @'; >> "%TEMP%\create-sfx.ps1"
echo ;!@Install@!UTF-8! >> "%TEMP%\create-sfx.ps1"
echo Title="AgileData 敏捷数据管理系统" >> "%TEMP%\create-sfx.ps1"
echo BeginPrompt="是否运行 AgileData 敏捷数据管理系统?" >> "%TEMP%\create-sfx.ps1"
echo RunProgram="$exeName" >> "%TEMP%\create-sfx.ps1"
echo ;!@InstallEnd@! >> "%TEMP%\create-sfx.ps1"
echo '; >> "%TEMP%\create-sfx.ps1"
echo         $configFile = [System.IO.Path]::GetTempFileName(); >> "%TEMP%\create-sfx.ps1"
echo         [System.IO.File]::WriteAllText($configFile, $config); >> "%TEMP%\create-sfx.ps1"
echo. >> "%TEMP%\create-sfx.ps1"
echo         # 组合 sfx + config + archive >> "%TEMP%\create-sfx.ps1"
echo         [byte[]]$sfx = [System.IO.File]::ReadAllBytes($sfxModule); >> "%TEMP%\create-sfx.ps1"
echo         [byte[]]$cfg = [System.IO.File]::ReadAllBytes($configFile); >> "%TEMP%\create-sfx.ps1"
echo         [byte[]]$arc = [System.IO.File]::ReadAllBytes($archive); >> "%TEMP%\create-sfx.ps1"
echo. >> "%TEMP%\create-sfx.ps1"
echo         $stream = [System.IO.File]::OpenWrite($output); >> "%TEMP%\create-sfx.ps1"
echo         $stream.Write($sfx, 0, $sfx.Length); >> "%TEMP%\create-sfx.ps1"
echo         $stream.Write($cfg, 0, $cfg.Length); >> "%TEMP%\create-sfx.ps1"
echo         $stream.Write($arc, 0, $arc.Length); >> "%TEMP%\create-sfx.ps1"
echo         $stream.Close(); >> "%TEMP%\create-sfx.ps1"
echo. >> "%TEMP%\create-sfx.ps1"
echo         Remove-Item $archive; >> "%TEMP%\create-sfx.ps1"
echo         Remove-Item $configFile; >> "%TEMP%\create-sfx.ps1"
echo         Write-Host "成功创建: $output" -ForegroundColor Green; >> "%TEMP%\create-sfx.ps1"
echo     } else { >> "%TEMP%\create-sfx.ps1"
echo         Write-Host "未找到 7zS.sfx 模块，尝试使用简单方法..." -ForegroundColor Yellow; >> "%TEMP%\create-sfx.ps1"
echo         # 简单方法：直接复制文件夹 >> "%TEMP%\create-sfx.ps1"
echo         Copy-Item -Recurse -Force $source $output; >> "%TEMP%\create-sfx.ps1"
echo     } >> "%TEMP%\create-sfx.ps1"
echo } else { >> "%TEMP%\create-sfx.ps1"
echo     Write-Host "未找到 7-Zip，使用备用方法..." -ForegroundColor Yellow; >> "%TEMP%\create-sfx.ps1"
echo     # 创建zip文件 >> "%TEMP%\create-sfx.ps1"
echo     Add-Type -Assembly System.IO.Compression.FileSystem; >> "%TEMP%\create-sfx.ps1"
echo     [System.IO.Compression.ZipFile]::CreateFromDirectory($source, $output); >> "%TEMP%\create-sfx.ps1"
echo } >> "%TEMP%\create-sfx.ps1"

powershell -ExecutionPolicy Bypass -File "%TEMP%\create-sfx.ps1"
if errorlevel 1 (
    echo [警告] PowerShell脚本执行失败，使用简单复制方法...
    xcopy /s /e /i /q "%SOURCE_DIR%" "%OUTPUT_DIR%\AgileData-Portable\" >nul
    echo 文件已复制到: %OUTPUT_DIR%\AgileData-Portable\
)

:: 清理临时文件
if exist "%TEMP_DIR%" rmdir /s /q "%TEMP_DIR%"
if exist "%TEMP%\create-sfx.ps1" del "%TEMP%\create-sfx.ps1"

echo.
echo ==========================================
echo 便携版创建完成！
echo 输出位置: %OUTPUT_DIR%\%EXE_NAME%
echo ==========================================
echo.
pause
