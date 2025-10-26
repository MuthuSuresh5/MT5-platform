const axios = require('axios');

async function checkSignals() {
    const apiKey = '513b91b5-ec32-4ea2-9fc6-2154b8130e2d';
    
    try {
        const response = await axios.get(`http://localhost:3001/api/signals?apiKey=${apiKey}`);
        const signals = response.data.signals;
        
        console.log(`📊 Found ${signals.length} unprocessed signals:\n`);
        
        signals.forEach((signal, i) => {
            console.log(`${i+1}. ${signal.action.toUpperCase()} ${signal.symbol} (${signal.lots} lots)`);
            console.log(`   ID: ${signal._id}`);
            console.log(`   Processed: ${signal.processed ? '✅ Yes' : '❌ No'}`);
            console.log(`   Time: ${new Date(signal.timestamp).toLocaleString()}\n`);
        });
        
    } catch (error) {
        console.error('Error:', error.message);
    }
}

checkSignals();