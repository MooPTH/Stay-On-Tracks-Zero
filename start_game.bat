@echo off
title Stay on Tracks: Zero - Launcher
echo Starting Stay on Tracks: Zero web server...
powershell -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
