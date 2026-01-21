@echo off
chcp 65001
echo ========================================
echo Git 提交脚本
echo ========================================
echo.

echo [1/7] 检查Git状态...
git status
echo.

echo [2/7] 添加所有文件...
git add .
echo.

echo [3/7] 查看将要提交的文件...
git status
echo.

echo [4/7] 提交更改...
git commit -m "feat: 完成WebSocket支付系统集成 - 添加WebSocket基础工具类 - 添加支付WebSocket模块 - 添加JWT解析工具 - 集成支付页面WebSocket功能 - 修复SCSS编译错误 - 添加项目文档"
echo.

echo [5/7] 检查远程仓库...
git remote -v
echo.

echo [6/7] 推送到GitHub...
git push -u origin master
echo.

echo [7/7] 完成！
echo.
echo ========================================
echo 提交完成！
echo ========================================
pause
