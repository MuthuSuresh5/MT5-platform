@echo off
echo Deploying TradingView MT5 Platform...

REM Install PM2 globally if not installed
npm install -g pm2

REM Copy production environment
copy .env.production .env

REM Install dependencies
npm install --production

REM Start with PM2
pm2 start ecosystem.config.js --env production

REM Show status
pm2 status

echo.
echo Deployment complete!
echo Access at: http://localhost
echo Logs: pm2 logs tradingview-mt5
pause