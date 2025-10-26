# Volume and Symbol Options Features

## Overview
Configure default trading parameters, volume limits, and allowed symbols for automated trading.

## Features Added:

### 1. Volume Management
- **Default Volume**: Set default lot size when signal doesn't specify volume
- **Min/Max Volume**: Set volume limits for risk management
- **Volume Multiplier**: Scale all incoming signal volumes by a factor

### 2. Symbol Filtering
- **Allowed Symbols**: Whitelist specific trading pairs
- **Symbol Validation**: Block trades on unauthorized symbols

## Configuration:

### Dashboard Settings:
1. Go to **Trading Settings** section in dashboard
2. Configure volume parameters:
   ```
   Default Volume: 0.1    (used when signal has no volume)
   Min Volume: 0.01       (minimum allowed lot size)
   Max Volume: 1.0        (maximum allowed lot size)
   Volume Multiplier: 1.0 (multiply all volumes by this factor)
   ```

3. Set allowed symbols:
   ```
   Allowed Symbols: EURUSD,GBPUSD,USDJPY,XAUUSD
   ```

### How Volume Processing Works:

**Signal Processing Order:**
1. **Original Volume**: Use volume from webhook signal
2. **Apply Multiplier**: `adjustedVolume = originalVolume × multiplier`
3. **Apply Default**: If no volume specified, use default volume
4. **Apply Limits**: Ensure volume is within min/max range

**Examples:**

```javascript
// Signal: {"action":"buy","symbol":"EURUSD","lots":0.05}
// Settings: multiplier=2.0, min=0.01, max=1.0
// Result: 0.05 × 2.0 = 0.1 lots

// Signal: {"action":"buy","symbol":"EURUSD"} (no lots)
// Settings: default=0.2, multiplier=1.5
// Result: 0.2 × 1.5 = 0.3 lots

// Signal: {"action":"buy","symbol":"EURUSD","lots":2.0}
// Settings: max=1.0
// Result: Capped at 1.0 lots (max limit)
```

### Symbol Filtering:

**Allowed Symbols List:**
- Enter comma-separated symbols: `EURUSD,GBPUSD,USDJPY`
- Leave empty to allow all symbols
- Symbols are case-insensitive

**Filtering Behavior:**
```javascript
// Allowed: EURUSD,GBPUSD
// Signal: {"action":"buy","symbol":"EURUSD","lots":0.1}
// Result: ✅ Trade executed

// Signal: {"action":"buy","symbol":"XAUUSD","lots":0.1}  
// Result: ❌ Trade blocked (symbol not allowed)
```

## API Endpoints:

### Save Trading Settings:
```bash
POST /api/trading-settings
Authorization: Bearer <token>

{
  "defaultVolume": 0.1,
  "minVolume": 0.01,
  "maxVolume": 1.0,
  "volumeMultiplier": 1.0,
  "allowedSymbols": ["EURUSD", "GBPUSD", "USDJPY"]
}
```

### Get Trading Settings:
```bash
GET /api/mt5-account
Authorization: Bearer <token>

Response includes tradingSettings object
```

## Webhook Signal Examples:

### Basic Signal (uses default volume):
```json
{
  "action": "buy",
  "symbol": "EURUSD"
}
```

### Signal with Volume:
```json
{
  "action": "sell",
  "symbol": "GBPUSD",
  "lots": 0.2
}
```

### TradingView Alert Format:
```json
{
  "action": "{{strategy.order.action}}",
  "symbol": "{{ticker}}",
  "lots": {{strategy.position_size}}
}
```

## Risk Management Benefits:

1. **Volume Control**: Prevent oversized trades
2. **Symbol Filtering**: Trade only approved instruments  
3. **Default Fallbacks**: Ensure consistent lot sizes
4. **Scaling Options**: Adjust position sizes dynamically

## Testing:

```bash
# Test with volume settings
curl -X POST http://localhost:3001/webhook/YOUR_API_KEY \
  -H "Content-Type: application/json" \
  -d '{"action":"buy","symbol":"EURUSD","lots":0.05}'

# Test symbol filtering  
curl -X POST http://localhost:3001/webhook/YOUR_API_KEY \
  -H "Content-Type: application/json" \
  -d '{"action":"buy","symbol":"XAUUSD","lots":0.1}'
```

The system now provides comprehensive volume and symbol management for safer automated trading!