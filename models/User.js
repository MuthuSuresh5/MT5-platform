const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  apiKey: {
    type: String,
    unique: true,
    default: uuidv4
  },
  mt5Account: {
    login: { type: String, default: '' },
    password: { type: String, default: '' },
    server: { type: String, default: '' },
    isConnected: { type: Boolean, default: false }
  },
  tradingSettings: {
    defaultVolume: { type: Number, default: 0.1 },
    allowedSymbols: [{ type: String }],
    maxVolume: { type: Number, default: 1.0 },
    minVolume: { type: Number, default: 0.01 },
    volumeMultiplier: { type: Number, default: 1.0 }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);