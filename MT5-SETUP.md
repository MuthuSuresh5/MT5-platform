# MT5 Automatic Trading Setup

## How It Works:
1. **Webhook receives signal** → Server stores in database
2. **MT5 EA polls server** → Gets unprocessed signals every 3 seconds  
3. **EA executes trade** → Automatically BUY/SELL based on signal
4. **Marks signal processed** → Prevents duplicate trades

## MT5 EA Installation:

### Step 1: Copy EA File
```
Copy MT5_EA.mq5 to: MT5_Installation_Folder\MQL5\Experts\
```

### Step 2: Compile EA
1. Open MetaEditor (F4 in MT5)
2. Open MT5_EA.mq5
3. Click Compile (F7)
4. Check for errors in Toolbox

### Step 3: Attach EA to Chart
1. Open any chart (EURUSD recommended)
2. Drag EA from Navigator → Experts → MT5_EA
3. Configure settings:
   - **API_KEY**: Your API key from dashboard
   - **SERVER_URL**: http://localhost:3001
   - **ENABLE_AUTO_TRADING**: true
   - **CHECK_INTERVAL**: 3 seconds

### Step 4: Enable Auto Trading
1. Click "Auto Trading" button in MT5 toolbar (should be green)
2. Allow DLL imports when prompted
3. Allow WebRequest to your server URL

## EA Configuration:

```mql5
input string API_KEY = "your-api-key-here";        // From dashboard
input string SERVER_URL = "http://localhost:3001";  // Your server
input int CHECK_INTERVAL = 3;                       // Check every 3 seconds
input double DEFAULT_LOTS = 0.1;                    // Default trade size
input bool ENABLE_AUTO_TRADING = true;              // Enable/disable trading
input bool SHOW_TRADE_LOGS = true;                  // Show detailed logs
```

## Testing Automatic Trading:

### Method 1: Demo Signal Generator
```bash
# Start server
npm start

# Run demo signals (edit with your API key first)
node demo-signal-generator.js
```

### Method 2: Manual Test
```bash
# Send test signal
curl -X POST http://localhost:3001/webhook/YOUR_API_KEY \
  -H "Content-Type: application/json" \
  -d '{"action":"buy","symbol":"EURUSD","lots":0.1}'
```

## Expected Behavior:

**When signal is received:**
1. Server logs: `🔔 WEBHOOK RECEIVED`
2. EA logs: `✅ TRADE EXECUTED #1`
3. MT5 shows new position in Terminal
4. Dashboard shows signal as "Processed"

**EA Logs Example:**
```
🚀 TradingView Webhook EA Started
📡 Server URL: http://localhost:3001
🔑 API Key: 513b91b5...
✅ EA Initialization Complete - Ready for signals!
✅ TRADE EXECUTED #1
   Type: BUY
   Symbol: EURUSD
   Lots: 0.1
   Price: 1.0850
   Ticket: 123456789
```

## Troubleshooting:

**EA Not Trading:**
- Check "Auto Trading" is enabled (green button)
- Verify API key matches dashboard
- Check server URL is correct
- Enable WebRequest for your domain

**Connection Issues:**
- Ensure server is running on port 3001
- Check Windows Firewall settings
- Verify MT5 WebRequest permissions

**Trade Execution Errors:**
- Check account balance
- Verify symbol is available
- Check market hours
- Ensure sufficient margin

## Security Notes:
- Use demo account for testing
- Set appropriate lot sizes
- Monitor trades closely
- Never risk more than you can afford to lose