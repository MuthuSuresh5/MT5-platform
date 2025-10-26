const express = require('express');
const Signal = require('../models/Signal');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/dashboard', auth, async (req, res) => {
  try {
    const totalSignals = await Signal.countDocuments({ userId: req.user._id });
    const processedSignals = await Signal.countDocuments({ userId: req.user._id, processed: true });
    const pendingSignals = await Signal.countDocuments({ userId: req.user._id, processed: false });
    
    const recentSignals = await Signal.find({ userId: req.user._id })
      .sort({ timestamp: -1 })
      .limit(10);

    res.json({
      user: {
        email: req.user.email,
        apiKey: req.user.apiKey
      },
      stats: {
        totalSignals,
        processedSignals,
        pendingSignals
      },
      recentSignals
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/signals', async (req, res) => {
  try {
    const { apiKey } = req.query;
    
    if (!apiKey) {
      return res.status(400).json({ error: 'API key required' });
    }

    const user = await User.findOne({ apiKey });
    if (!user) {
      return res.status(404).json({ error: 'Invalid API key' });
    }

    const signals = await Signal.find({ 
      userId: user._id, 
      processed: false 
    }).sort({ timestamp: 1 });

    res.json({ signals });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/signals/:id/processed', async (req, res) => {
  try {
    const { id } = req.params;
    const { apiKey } = req.body;

    if (!apiKey) {
      return res.status(400).json({ error: 'API key required' });
    }

    const user = await User.findOne({ apiKey });
    if (!user) {
      return res.status(404).json({ error: 'Invalid API key' });
    }

    const signal = await Signal.findOneAndUpdate(
      { _id: id, userId: user._id },
      { processed: true },
      { new: true }
    );

    if (!signal) {
      return res.status(404).json({ error: 'Signal not found' });
    }

    res.json({ success: true, signal });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/mt5-account', auth, async (req, res) => {
  try {
    const { login, password, server } = req.body;
    
    // Validate MT5 account before saving
    const MT5DirectTrader = require('../mt5-direct-trading');
    const trader = new MT5DirectTrader(login, password, server);
    
    console.log('🔍 Validating MT5 account for user:', req.user.email);
    const validation = await trader.validateAccount();
    
    if (!validation.valid) {
      return res.status(400).json({ 
        error: 'MT5 Account Validation Failed', 
        details: validation.message 
      });
    }
    
    // Save only if validation passes
    await User.findByIdAndUpdate(req.user._id, {
      'mt5Account.login': login,
      'mt5Account.password': password,
      'mt5Account.server': server,
      'mt5Account.isConnected': true
    });
    
    console.log('✅ MT5 account validated and saved for user:', req.user.email);
    res.json({ 
      success: true, 
      message: 'MT5 account validated and configured successfully' 
    });
  } catch (error) {
    console.error('❌ MT5 account configuration error:', error.message);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/mt5-account', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      login: user.mt5Account.login,
      server: user.mt5Account.server,
      isConnected: user.mt5Account.isConnected,
      tradingSettings: user.tradingSettings
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/trading-settings', auth, async (req, res) => {
  try {
    const { defaultVolume, allowedSymbols, maxVolume, minVolume, volumeMultiplier } = req.body;
    
    await User.findByIdAndUpdate(req.user._id, {
      'tradingSettings.defaultVolume': defaultVolume,
      'tradingSettings.allowedSymbols': allowedSymbols,
      'tradingSettings.maxVolume': maxVolume,
      'tradingSettings.minVolume': minVolume,
      'tradingSettings.volumeMultiplier': volumeMultiplier
    });
    
    res.json({ success: true, message: 'Trading settings updated' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;