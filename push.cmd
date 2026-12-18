@echo off
chcp 65001 >nul
node "%~dp0scripts\push.mjs" %*
echo.
pause
