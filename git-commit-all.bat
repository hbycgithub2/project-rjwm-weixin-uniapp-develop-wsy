@echo off
chcp 65001 >nul
echo.
echo ========================================
echo   Git 完整提交脚本
echo ========================================
echo.

REM 检查是否已经初始化Git
if not exist .git (
    echo [步骤 1/8] 初始化Git仓库...
    git init
    if errorlevel 1 (
        echo 错误: Git初始化失败
        pause
        exit /b 1
    )
    echo ✓ Git仓库初始化成功
    echo.
) else (
    echo [步骤 1/8] Git仓库已存在，跳过初始化
    echo.
)

REM 检查远程仓库配置
echo [步骤 2/8] 检查远程仓库配置...
git remote -v | findstr "origin" >nul
if errorlevel 1 (
    echo 配置远程仓库...
    git remote add origin https://github.com/hbycgithub2/project-rjwm-weixin-uniapp-develop-wsy.git
    if errorlevel 1 (
        echo 错误: 远程仓库配置失败
        pause
        exit /b 1
    )
    echo ✓ 远程仓库配置成功
) else (
    echo ✓ 远程仓库已配置
    git remote -v
)
echo.

REM 查看当前状态
echo [步骤 3/8] 查看当前Git状态...
git status
echo.

REM 添加所有文件
echo [步骤 4/8] 添加所有文件到暂存区...
git add .
if errorlevel 1 (
    echo 错误: 添加文件失败
    pause
    exit /b 1
)
echo ✓ 文件添加成功
echo.

REM 查看将要提交的文件
echo [步骤 5/8] 查看将要提交的文件...
git status
echo.

REM 提交更改
echo [步骤 6/8] 提交更改...
git commit -m "feat: 完成WebSocket支付系统集成" -m "- 添加WebSocket基础工具类 (websocket.js)" -m "- 添加支付WebSocket模块 (payment-websocket.js)" -m "- 添加JWT解析工具 (jwt-util.js)" -m "- 集成支付页面WebSocket功能" -m "- 修复SCSS编译错误 (::v-deep)" -m "- 添加项目文档 (README.md, 测试指南等)" -m "- 完成端到端测试验证"
if errorlevel 1 (
    echo 警告: 提交失败或没有更改需要提交
    echo.
    echo 检查是否有未提交的更改...
    git status
    echo.
    echo 如果显示 "nothing to commit"，说明所有更改已经提交
    echo 继续推送到远程仓库...
    echo.
) else (
    echo ✓ 提交成功
    echo.
)

REM 查看提交历史
echo [步骤 7/8] 查看最近的提交...
git log --oneline -5
echo.

REM 推送到GitHub
echo [步骤 8/8] 推送到GitHub...
echo 正在推送到 origin master...
git push -u origin master
if errorlevel 1 (
    echo.
    echo 推送失败，尝试推送到 main 分支...
    git push -u origin main
    if errorlevel 1 (
        echo.
        echo ========================================
        echo 推送失败！可能的原因：
        echo 1. 需要身份验证
        echo 2. 远程仓库已有内容，需要先拉取
        echo 3. 分支名称不匹配
        echo ========================================
        echo.
        echo 尝试以下命令：
        echo.
        echo 方法1 - 先拉取再推送：
        echo   git pull origin master --allow-unrelated-histories
        echo   git push -u origin master
        echo.
        echo 方法2 - 强制推送（谨慎使用）：
        echo   git push -u origin master --force
        echo.
        echo 方法3 - 使用Token认证：
        echo   git push https://YOUR_TOKEN@github.com/hbycgithub2/project-rjwm-weixin-uniapp-develop-wsy.git master
        echo.
        pause
        exit /b 1
    )
)
echo ✓ 推送成功
echo.

echo ========================================
echo   ✓ 所有操作完成！
echo ========================================
echo.
echo 代码已成功提交到GitHub仓库：
echo https://github.com/hbycgithub2/project-rjwm-weixin-uniapp-develop-wsy
echo.
pause
