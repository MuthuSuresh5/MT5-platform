# TradingView Webhook to MT5 Trading Platform

A complete SaaS web application that receives TradingView webhook alerts and enables automated trading through MT5 integration.

## Features

- **Webhook Integration**: Receive real-time trading signals from TradingView alerts
- **User Authentication**: Secure JWT-based authentication system
- **Dashboard**: Monitor and manage trading signals in real-time
- **MT5 Integration**: Expert Advisor for automated trade execution
- **API Management**: Unique API keys for each user

## Quick Start

### 1. Installation

```bash
npm install
```

### 2. Environment Setup

Create a `.env` file:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/tradingview-mt5
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=development
```

### 3. Start the Server

```bash
npm start
```

Visit `http://localhost:3000` to access the platform.

## Usage

### 1. User Registration
- Sign up at `/signup` to create an account
- Receive a unique API key for webhook integration

### 2. TradingView Setup
- Copy your webhook URL from the dashboard
- Create TradingView alerts with the webhook URL
- Use this JSON format in alert messages:

```json
{
  "action": "buy",
  "symbol": "EURUSD", 
  "lots": 0.1
}
```

### 3. MT5 Integration
- Copy `MT5_EA.mq5` to your MT5 `Experts` folder
- Compile and attach to any chart
- Configure your API key in EA settings
- Set server URL (default: `http://localhost:3000`)

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login

### Webhooks
- `POST /webhook/:apiKey` - Receive TradingView alerts

### Dashboard
- `GET /api/dashboard` - Dashboard data (protected)
- `GET /api/signals` - Fetch unprocessed signals
- `PUT /api/signals/:id/processed` - Mark signal as processed

## Database Schema

### User Model
```javascript
{
  email: String (unique, required),
  password: String (bcrypt hashed),
  apiKey: String (unique, auto-generated),
  createdAt: Date
}
```

### Signal Model
```javascript
{
  userId: ObjectId (reference to User),
  action: String ("buy" or "sell"),
  symbol: String (trading pair),
  lots: Number (trade volume),
  processed: Boolean (default: false),
  timestamp: Date
}
```

## Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Unique API keys per user
- Input validation and sanitization
- CORS protection

## Development

```bash
# Install dependencies
npm install

# Start development server with auto-reload
npm run dev

# Start production server
npm start
```

## Requirements

- Node.js 16+
- MongoDB 4.4+
- MetaTrader 5 platform
- TradingView account with alert capabilities

## License

Educational use only. Not for commercial trading without proper risk management.