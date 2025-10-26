const express = require('express');
const User = require('../models/User');
const Signal = require('../models/Signal');
const router = express.Router();

router.post('/:apiKey', async (req, res) => {
  try {
    const { apiKey } = req.params;
    const { action, symbol, lots } = req.body;
    
    console.log('🔔 WEBHOOK RECEIVED:', {
      apiKey: apiKey.substring(0, 8) + '...',
      signal: { action, symbol, lots },
      timestamp: new Date().toISOString()
    });

    const user = await User.findOne({ apiKey });
    if (!user) {
      return res.status(404).json({ error: 'Invalid API key' });
    }

    if (!action || !symbol || !lots) {
      return res.status(400).json({ error: 'Missing required fields: action, symbol, lots' });
    }

    if (!['buy', 'sell'].includes(action.toLowerCase())) {
      return res.status(400).json({ error: 'Action must be "buy" or "sell"' });
    }

    const signal = new Signal({
      userId: user._id,
      action: action.toLowerCase(),
      symbol: symbol.toUpperCase(),
      lots: parseFloat(lots)
    });

    await signal.save();
    
    console.log('✅ SIGNAL STORED:', signal._id);
    
    // Execute direct MT5 trade if user has MT5 account configured
    if (user.mt5Account && user.mt5Account.isConnected) {
      try {
        // Apply trading settings
        const settings = user.tradingSettings || {};
        
        // Check if symbol is allowed
        if (settings.allowedSymbols && settings.allowedSymbols.length > 0) {
          if (!settings.allowedSymbols.includes(symbol.toUpperCase())) {
            console.log(`⚠️  Symbol ${symbol} not in allowed list: [${settings.allowedSymbols.join(', ')}]`);
            return res.json({ success: true, message: `Signal received but symbol ${symbol} not allowed`, signalId: signal._id });
          }
        }
        
        // Apply volume settings
        let adjustedLots = lots;
        if (settings.volumeMultiplier) {
          adjustedLots = lots * settings.volumeMultiplier;
        }
        if (!adjustedLots && settings.defaultVolume) {
          adjustedLots = settings.defaultVolume;
        }
        
        // Apply volume limits
        if (settings.maxVolume && adjustedLots > settings.maxVolume) {
          adjustedLots = settings.maxVolume;
          console.log(`📊 Volume capped at ${settings.maxVolume}`);
        }
        if (settings.minVolume && adjustedLots < settings.minVolume) {
          adjustedLots = settings.minVolume;
          console.log(`📊 Volume increased to minimum ${settings.minVolume}`);
        }
        
        const MT5DirectTrader = require('../mt5-direct-trading');
        const trader = new MT5DirectTrader(
          user.mt5Account.login,
          user.mt5Account.password,
          user.mt5Account.server
        );
        
        await trader.connect();
        const tradeResult = await trader.executeTrade({ action, symbol, lots: adjustedLots });
        
        console.log('🚀 DIRECT MT5 TRADE EXECUTED:', tradeResult);
        
        // Mark signal as processed since we executed it directly
        signal.processed = true;
        await signal.save();
      } catch (error) {
        console.error('❌ Direct MT5 trade failed:', error.message);
      }
    }
    
    res.json({ 
      success: true, 
      message: 'Signal received and stored',
      signalId: signal._id
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;