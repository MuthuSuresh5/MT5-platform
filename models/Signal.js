const mongoose = require('mongoose');

const signalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: ['buy', 'sell']
  },
  symbol: {
    type: String,
    required: true
  },
  lots: {
    type: Number,
    required: true,
    min: 0.01
  },
  processed: {
    type: Boolean,
    default: false
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Signal', signalSchema);