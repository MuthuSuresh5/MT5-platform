const axios = require('axios');

// Quick test for BTCUSD signal
async function testBTCSignal() {
    const webhookUrl = 'http://localhost:3001/webhook/513b91b5-ec32-4ea2-9fc6-2154b8130e2d';
    
    const btcSignal = {
        action: 'buy',
        symbol: 'BTCUSD',
        lots: 0.01
    };

    try {
        console.log('🧪 Testing BTCUSD signal...');
        console.log('Signal:', btcSignal);
        
        const response = await axios.post(webhookUrl, btcSignal);
        console.log('✅ Response:', response.data);
        
        if (response.data.success) {
            console.log('🎉 BTCUSD signal accepted!');
        } else {
            console.log('❌ BTCUSD signal rejected:', response.data.message);
        }
    } catch (error) {
        console.log('❌ Error:', error.response?.data || error.message);
    }
}

testBTCSignal();