const axios = require('axios');

// Physical testing with real TradingView simulation
class PhysicalTester {
    constructor(baseUrl = 'http://localhost') {
        this.baseUrl = baseUrl;
        this.testUser = null;
    }

    async runFullTest() {
        console.log('🚀 Starting Physical Test Suite...\n');
        
        try {
            await this.testServerHealth();
            await this.createTestUser();
            await this.simulateTradingViewAlert();
            await this.verifySignalStorage();
            await this.testMT5Integration();
            
            console.log('\n🎉 All physical tests PASSED!');
            console.log(`\n📊 Live Dashboard: ${this.baseUrl}/dashboard`);
            console.log(`🔗 Your Webhook URL: ${this.baseUrl}/webhook/${this.testUser.apiKey}`);
            
        } catch (error) {
            console.error('\n❌ Physical test FAILED:', error.message);
        }
    }

    async testServerHealth() {
        console.log('1. Testing server health...');
        const response = await axios.get(this.baseUrl);
        console.log('✅ Server is live and responding');
    }

    async createTestUser() {
        console.log('\n2. Creating test user...');
        const userData = {
            email: `trader${Date.now()}@test.com`,
            password: 'SecurePass123!'
        };

        const response = await axios.post(`${this.baseUrl}/api/auth/signup`, userData);
        this.testUser = response.data.user;
        
        console.log('✅ Test user created');
        console.log(`   Email: ${userData.email}`);
        console.log(`   API Key: ${this.testUser.apiKey}`);
    }

    async simulateTradingViewAlert() {
        console.log('\n3. Simulating TradingView alert...');
        
        const alerts = [
            { action: 'buy', symbol: 'EURUSD', lots: 0.1 },
            { action: 'sell', symbol: 'GBPUSD', lots: 0.05 },
            { action: 'buy', symbol: 'USDJPY', lots: 0.2 }
        ];

        for (const alert of alerts) {
            const response = await axios.post(
                `${this.baseUrl}/webhook/${this.testUser.apiKey}`, 
                alert
            );
            console.log(`✅ Alert processed: ${alert.action.toUpperCase()} ${alert.symbol}`);
        }
    }

    async verifySignalStorage() {
        console.log('\n4. Verifying signal storage...');
        
        const response = await axios.get(`${this.baseUrl}/api/signals?apiKey=${this.testUser.apiKey}`);
        const signals = response.data.signals;
        
        console.log(`✅ Found ${signals.length} stored signals`);
        signals.forEach((signal, i) => {
            console.log(`   ${i+1}. ${signal.action.toUpperCase()} ${signal.symbol} (${signal.lots} lots)`);
        });
    }

    async testMT5Integration() {
        console.log('\n5. Testing MT5 integration...');
        
        // Simulate MT5 EA polling
        const response = await axios.get(`${this.baseUrl}/api/signals?apiKey=${this.testUser.apiKey}`);
        const signals = response.data.signals;
        
        if (signals.length > 0) {
            // Simulate processing first signal
            const signalId = signals[0]._id;
            await axios.put(`${this.baseUrl}/api/signals/${signalId}/processed`, {
                apiKey: this.testUser.apiKey
            });
            console.log('✅ MT5 integration working - signal marked as processed');
        }
    }
}

// Run test
const tester = new PhysicalTester();
tester.runFullTest();