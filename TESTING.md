# Testing Guide

## Prerequisites
1. **MongoDB**: Ensure MongoDB is running on `mongodb://localhost:27017`
2. **Node.js**: Version 16+ installed
3. **Dependencies**: Run `npm install`

## Quick Test Steps

### 1. Start the Server
```bash
npm start
```
Expected: Server starts on port 3001, connects to MongoDB

### 2. Run Automated Tests
```bash
node test-webhook.js
```
Expected: All 5 tests pass ✅

### 3. Manual Browser Tests

**A. Visit Landing Page**
- Go to: `http://localhost:3001`
- Expected: See landing page with features

**B. Test Registration**
- Go to: `http://localhost:3001/signup`
- Create account with email/password
- Expected: Redirect to dashboard with API key

**C. Test Dashboard**
- Should show: Webhook URL, stats (0 signals initially)
- Copy webhook URL for TradingView

### 4. Test Webhook Manually

**Using curl:**
```bash
curl -X POST http://localhost:3001/webhook/YOUR_API_KEY \
  -H "Content-Type: application/json" \
  -d '{"action":"buy","symbol":"EURUSD","lots":0.1}'
```

**Using Postman:**
- POST to: `http://localhost:3001/webhook/YOUR_API_KEY`
- Body (JSON):
```json
{
  "action": "buy",
  "symbol": "EURUSD", 
  "lots": 0.1
}
```

Expected: Response `{"success": true, "signalId": "..."}`

### 5. Verify Signal Storage
- Refresh dashboard
- Expected: See new signal in "Recent Signals" table
- Stats should show: Total=1, Pending=1

### 6. Test MT5 Endpoint
```bash
curl "http://localhost:3001/api/signals?apiKey=YOUR_API_KEY"
```
Expected: JSON with unprocessed signals array

## Common Issues

**MongoDB Connection Error**
- Start MongoDB: `mongod` or MongoDB service
- Check connection string in `.env`

**Port Already in Use**
- Change PORT in `.env` file
- Or kill process using port 3001

**JWT Token Issues**
- Check JWT_SECRET in `.env`
- Clear browser localStorage if needed

## Success Indicators

✅ Server starts without errors  
✅ Can register new users  
✅ Dashboard loads with API key  
✅ Webhook receives and stores signals  
✅ MT5 endpoint returns signals  
✅ Signals marked as processed  

## TradingView Integration Test

1. Copy webhook URL from dashboard
2. Create TradingView alert with webhook
3. Use this message format:
```json
{
  "action": "{{strategy.order.action}}",
  "symbol": "{{ticker}}",
  "lots": 0.1
}
```
4. Trigger alert
5. Check dashboard for new signal

## MT5 EA Testing

1. Copy `MT5_EA.mq5` to MT5 Experts folder
2. Compile in MetaEditor
3. Attach to chart
4. Set inputs:
   - API_KEY: Your API key from dashboard
   - SERVER_URL: http://localhost:3001
5. Enable AutoTrading
6. Send webhook signal
7. Check MT5 for executed trade