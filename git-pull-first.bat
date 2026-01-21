@echo off
chcp 65001 >nul
echo.
echo ========================================
echo   Git 拉取并推送脚本
echo   (用于远程仓库已有内容的情况)
echo ========================================
echo.

echo [步骤 1/5] 拉取远程仓库内容...
git pull origin master --allow-unrelated-histories
if errorlevel 1 (
    echo 尝试从 main 分支拉取...
    git pull origin main --allow-unrelated-histories
    if errorlevel 1 (
        echo 错误: 拉取失败
        pause
        exit /b 1
    )
)
echo ✓ 拉取成功
echo.

echo [步骤 2/5] 添加所有文件...
git add .
echo ✓ 文件添加成功
echo.

echo [步骤 3/5] 提交更改...
git commit -m "feat: 完成WebSocket支付系统集成"
echo ✓ 提交成功
echo.

echo [步骤 4/5] 推送到GitHub...
git push -u origin master
if errorlevel 1 (
    git push -u origin main
)
echo ✓ 推送成功
echo.

echo [步骤 5/5] 完成！
echo.
echo ========================================
echo   ✓ 所有操作完成！
echo ========================================
pause
