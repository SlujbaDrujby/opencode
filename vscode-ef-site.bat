@echo off
setlocal
set "PROJECT_DIR=H:\ef-site"
set "VSCODE_DATA=%LOCALAPPDATA%\vscode-ef-site"
start "" "G:\Program Files\Microsoft VS Code\Code.exe" --user-data-dir="%VSCODE_DATA%" "%PROJECT_DIR%" %*
endlocal
