// Test script to verify webhook functionality
const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

async function testPlatform() {
    console.log('🚀 Testing TradingView MT5 Platform...\n');

    try {
        // 1. Test server is running
        console.log('1. Testing server connection...');
        const healthCheck = await axios.get(BASE_URL);
        console.log('✅ Server is running\n');

        // 2. Test user registration
        console.log('2. Testing user registration...');
        const testUser = {
            email: `test${Date.now()}@example.com`,
            password: 'testpass123'
        };

        const signupResponse = await axios.post(`${BASE_URL}/api/auth/signup`, testUser);
        const { token, user } = signupResponse.data;
        console.log('✅ User registered successfully');
        console.log(`   API Key: ${user.apiKey}\n`);

        // 3. Test webhook endpoint
        console.log('3. Testing webhook endpoint...');
        const webhookData = {
            action: 'buy',
            symbol: 'EURUSD',
            lots: 0.1
        };

        const webhookResponse = await axios.post(`${BASE_URL}/webhook/${user.apiKey}`, webhookData);
        console.log('✅ Webhook signal received');
        console.log(`   Signal ID: ${webhookResponse.data.signalId}\n`);

        // 4. Test dashboard API
        console.log('4. Testing dashboard API...');
        const dashboardResponse = await axios.get(`${BASE_URL}/api/dashboard`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Dashboard data retrieved');
        console.log(`   Total signals: ${dashboardResponse.data.stats.totalSignals}`);
        console.log(`   Pending signals: ${dashboardResponse.data.stats.pendingSignals}\n`);

        // 5. Test MT5 signals endpoint
        console.log('5. Testing MT5 signals endpoint...');
        const signalsResponse = await axios.get(`${BASE_URL}/api/signals?apiKey=${user.apiKey}`);
        console.log('✅ MT5 signals endpoint working');
        console.log(`   Unprocessed signals: ${signalsResponse.data.signals.length}\n`);

        console.log('🎉 All tests passed! Platform is working correctly.');
        console.log(`\n📊 Dashboard URL: ${BASE_URL}/dashboard`);
        console.log(`🔗 Webhook URL: ${BASE_URL}/webhook/${user.apiKey}`);

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

// Add axios to package.json if not present
if (require.main === module) {
    testPlatform();
}

module.exports = testPlatform;