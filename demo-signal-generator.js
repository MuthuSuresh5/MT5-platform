const axios = require('axios');

// Demo signal generator for testing without TradingView Premium
class DemoSignalGenerator {
    constructor(webhookUrl, interval = 30000) {
        this.webhookUrl = webhookUrl;
        this.interval = interval;
        this.isRunning = false;
        
        this.signals = [
            { action: 'buy', symbol: 'EURUSD', lots: 0.1 },
            { action: 'sell', symbol: 'EURUSD', lots: 0.1 },
            { action: 'buy', symbol: 'GBPUSD', lots: 0.05 },
            { action: 'sell', symbol: 'GBPUSD', lots: 0.05 },
            { action: 'buy', symbol: 'USDJPY', lots: 0.2 },
            { action: 'sell', symbol: 'USDJPY', lots: 0.2 },
            { action: 'buy', symbol: 'BTCUSD', lots: 0.01 },
            { action: 'sell', symbol: 'BTCUSD', lots: 0.01 },
            { action: 'buy', symbol: 'ETHUSD', lots: 0.1 },
            { action: 'sell', symbol: 'ETHUSD', lots: 0.1 }
        ];
    }

    start() {
        if (this.isRunning) return;
        
        console.log('🚀 Starting demo signal generator...');
        console.log(`📡 Webhook URL: ${this.webhookUrl}`);
        console.log(`⏱️  Interval: ${this.interval/1000} seconds\n`);
        
        this.isRunning = true;
        this.generateSignal(); // Send first signal immediately
        
        this.timer = setInterval(() => {
            this.generateSignal();
        }, this.interval);
    }

    stop() {
        if (!this.isRunning) return;
        
        clearInterval(this.timer);
        this.isRunning = false;
        console.log('\n⏹️  Demo signal generator stopped');
    }

    async generateSignal() {
        const signal = this.signals[Math.floor(Math.random() * this.signals.length)];
        
        try {
            const response = await axios.post(this.webhookUrl, signal);
            console.log(`✅ ${new Date().toLocaleTimeString()} - Signal sent: ${signal.action.toUpperCase()} ${signal.symbol} (${signal.lots} lots)`);
        } catch (error) {
            console.log(`❌ ${new Date().toLocaleTimeString()} - Failed to send signal:`, error.message);
        }
    }
}

// Usage example
if (require.main === module) {
    const API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your API key
    const webhookUrl = `http://localhost:3001/webhook/513b91b5-ec32-4ea2-9fc6-2154b8130e2d`;
    
    const generator = new DemoSignalGenerator(webhookUrl, 15000); // Every 15 seconds
    
    generator.start();
    
    // Stop after 5 minutes for demo
    setTimeout(() => {
        generator.stop();
        process.exit(0);
    }, 300000);
}

module.exports = DemoSignalGenerator;