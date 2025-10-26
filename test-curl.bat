@echo off
echo Testing webhook with curl...

REM Replace YOUR_API_KEY with actual API key from dashboard
set API_KEY=YOUR_API_KEY

curl -X POST http://localhost:3001/webhook/%API_KEY% ^
  -H "Content-Type: application/json" ^
  -d "{\"action\":\"buy\",\"symbol\":\"EURUSD\",\"lots\":0.1}"

echo.
echo Check server console for webhook logs
pause