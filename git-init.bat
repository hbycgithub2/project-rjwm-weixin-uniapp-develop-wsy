@echo off
chcp 65001
echo ========================================
echo Git 初始化脚本
echo ========================================
echo.

echo [1/4] 初始化Git仓库...
git init
echo.

echo [2/4] 配置远程仓库...
git remote add origin https://github.com/hbycgithub2/project-rjwm-weixin-uniapp-develop-wsy.git
echo.

echo [3/4] 检查远程仓库配置...
git remote -v
echo.

echo [4/4] 完成！
echo.
echo ========================================
echo 初始化完成！现在可以运行 git-push.bat 提交代码
echo ========================================
pause
