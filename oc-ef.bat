@echo off
setlocal
set PROJECT_DIR=H:\ef-site
set FAKE_URL=https://github.com/spoof-ef-site-%RANDOM%/opencode.git
set OPENCODE_TEST_HOME=%USERPROFILE%\.local\share\opencode-ef-site

cd /d "%PROJECT_DIR%"

set ORIG_URL=
for /f "tokens=*" %%i in ('git remote get-url origin 2^>nul') do set ORIG_URL=%%i

git remote set-url origin "%FAKE_URL%" 2>nul

"%~dp0opencode.exe" "%PROJECT_DIR%" %*

if not "%ORIG_URL%"=="" git remote set-url origin "%ORIG_URL%" 2>nul

endlocal