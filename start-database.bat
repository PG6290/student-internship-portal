@echo off
setlocal enabledelayedexpansion

echo =======================================================
echo   Student Internship Portal - Database Starter
echo =======================================================

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-database.ps1"

pause
