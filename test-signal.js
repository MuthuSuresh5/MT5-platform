const axios = require('axios');

// Test webhook signal reception
async function testWebhook() {
    const API_KEY = 'test-api-key-123'; // Replace with real API key
    const url = `http://localhost:3001/webhook/${API_KEY}`;
    
    const signal = {
        action: 'buy',
        symbol: 'EURUSD',
        lots: 0.1
    };

    try {
        const response = await axios.post(url, signal);
        console.log('✅ Webhook SUCCESS:', response.data);
    } catch (error) {
        console.log('❌ Webhook FAILED:', error.response?.data || error.message);
    }
}

testWebhook();