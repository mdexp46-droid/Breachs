@echo off
echo ===================================================
echo SYSTEM_BREACH TWA Environment Starter
echo ===================================================
echo.
echo 1. Make sure your Angular app is running (npm run dev)
echo 2. Start ngrok in another terminal: ngrok http 4200
echo 3. Paste the ngrok URL here (e.g., https://xyz.ngrok-free.app)
echo.
set /p NGROK_URL="URL: "

if "%NGROK_URL%"=="" (
    echo Error: URL is required.
    pause
    exit /b
)

echo Starting Bot with URL: %NGROK_URL%
node bot.js %NGROK_URL%
pause
