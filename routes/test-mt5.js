const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Test MT5 connection endpoint
router.post('/test-connection', auth, async (req, res) => {
  try {
    const { login, password, server } = req.body;
    
    if (!login || !password || !server) {
      return res.status(400).json({ error: 'All MT5 credentials required' });
    }
    
    const MT5DirectTrader = require('../mt5-direct-trading');
    const trader = new MT5DirectTrader(login, password, server);
    
    console.log(`🧪 Testing MT5 connection for: ${login}@${server}`);
    
    // Validate account
    const validation = await trader.validateAccount();
    
    if (!validation.valid) {
      return res.json({
        success: false,
        connected: false,
        message: validation.message,
        details: 'Account validation failed'
      });
    }
    
    // Test connection
    const connected = await trader.connect();
    
    if (connected) {
      res.json({
        success: true,
        connected: true,
        message: 'MT5 account verified and connected successfully',
        accountInfo: {
          login: login,
          server: server,
          status: 'Active'
        }
      });
    } else {
      res.json({
        success: false,
        connected: false,
        message: 'Failed to connect to MT5 account',
        details: 'Connection test failed'
      });
    }
    
  } catch (error) {
    console.error('❌ MT5 connection test error:', error.message);
    res.status(500).json({ 
      success: false,
      connected: false,
      error: 'Connection test failed',
      details: error.message
    });
  }
});

module.exports = router;