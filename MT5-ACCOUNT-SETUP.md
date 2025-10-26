# MT5 Account Integration

## How It Works:
1. **Add MT5 credentials** to website dashboard
2. **Webhook receives signal** → Automatically trades on your MT5 account
3. **No EA required** → Direct web-based trading execution

## Setup Steps:

### Step 1: Get MT5 Account Details
- **Login**: Your MT5 account number (e.g., 12345678)
- **Password**: Your MT5 account password
- **Server**: Your broker's server (e.g., MetaQuotes-Demo, ICMarkets-Live01)

### Step 2: Add Account to Website
1. Go to dashboard: `http://localhost:3001/dashboard`
2. Find "MT5 Account Configuration" section
3. Enter your MT5 credentials:
   ```
   MT5 Login: 12345678
   MT5 Password: your_password
   MT5 Server: MetaQuotes-Demo
   ```
4. Click "Save MT5 Account"
5. Status should show "Connected"

### Step 3: Test Automatic Trading
```bash
# Send test signal
curl -X POST http://localhost:3001/webhook/YOUR_API_KEY \
  -H "Content-Type: application/json" \
  -d '{"action":"buy","symbol":"EURUSD","lots":0.1}'
```

## Expected Behavior:

**When signal received:**
1. ✅ Signal stored in database
2. 🚀 **Automatic MT5 trade executed**
3. ✅ Signal marked as processed
4. 📊 Trade appears in your MT5 account

**Server Logs:**
```
🔔 WEBHOOK RECEIVED: { action: 'buy', symbol: 'EURUSD', lots: 0.1 }
✅ SIGNAL STORED: 507f1f77bcf86cd799439011
🔌 Connecting to MT5: 12345678@MetaQuotes-Demo
✅ MT5 Connection established
📈 Executing BUY 0.1 lots of EURUSD
✅ Trade executed - Ticket: 123456, Price: 1.0850
🚀 DIRECT MT5 TRADE EXECUTED
```

## Advantages:

### ✅ Web-Based Trading:
- No MT5 EA installation required
- Works from anywhere with internet
- Automatic execution on signal receipt
- Real-time trade execution

### ✅ Secure Integration:
- Credentials stored securely in database
- Direct API connection to MT5
- No manual intervention needed

## Security Notes:

⚠️ **Important:**
- Use demo account for testing
- Never share MT5 credentials
- Monitor trades closely
- Set appropriate risk limits

## Troubleshooting:

**Connection Issues:**
- Verify MT5 login/password
- Check server name spelling
- Ensure account allows API trading
- Check broker's API permissions

**Trade Execution Errors:**
- Verify sufficient account balance
- Check symbol availability
- Ensure market is open
- Verify lot size limits

## Real MT5 Integration:

For production use, you'll need:
1. **MT5 WebAPI** from your broker
2. **MetaTrader 5 Gateway** setup
3. **Broker API credentials**
4. **Trading permissions** enabled

The current implementation simulates trades. Replace `mt5-direct-trading.js` with actual MT5 API integration for live trading.