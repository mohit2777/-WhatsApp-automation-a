const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

// Test script to verify n8n integration performance
async function testN8nIntegration() {
  try {
    console.log('🧪 Testing n8n webhook integration performance...');
    
    // Configuration
    const BASE_URL = 'http://localhost:3000';
    const WEBHOOK_SECRET = 'test-secret'; // Replace with your actual webhook secret
    const ACCOUNT_ID = 'test-account-id'; // Replace with your actual account ID
    const TEST_PHONE = '1234567890'; // Replace with a test phone number
    
    // Test parameters
    const NUM_REQUESTS = 10;
    const CONCURRENT_REQUESTS = 5;
    
    console.log(`📊 Running ${NUM_REQUESTS} webhook requests (${CONCURRENT_REQUESTS} concurrent)...`);
    
    // Create batches of requests
    const batches = [];
    for (let i = 0; i < NUM_REQUESTS; i += CONCURRENT_REQUESTS) {
      const batch = [];
      for (let j = 0; j < CONCURRENT_REQUESTS && i + j < NUM_REQUESTS; j++) {
        const requestId = uuidv4();
        batch.push(sendTestMessage(BASE_URL, ACCOUNT_ID, TEST_PHONE, `Test message ${i + j} (${requestId})`, WEBHOOK_SECRET));
      }
      batches.push(batch);
    }
    
    // Process batches sequentially
    const startTime = Date.now();
    let successCount = 0;
    let failureCount = 0;
    
    for (let i = 0; i < batches.length; i++) {
      console.log(`⏳ Processing batch ${i + 1}/${batches.length}...`);
      const results = await Promise.allSettled(batches[i]);
      
      results.forEach(result => {
        if (result.status === 'fulfilled') {
          successCount++;
        } else {
          failureCount++;
          console.error(`❌ Error: ${result.reason}`);
        }
      });
      
      // Small delay between batches to prevent rate limiting
      if (i < batches.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    const endTime = Date.now();
    const totalTime = endTime - startTime;
    const avgTime = totalTime / NUM_REQUESTS;
    
    console.log('\n📈 Performance Results:');
    console.log(`✅ Successful requests: ${successCount}`);
    console.log(`❌ Failed requests: ${failureCount}`);
    console.log(`⏱️ Total time: ${totalTime}ms`);
    console.log(`⏱️ Average time per request: ${avgTime.toFixed(2)}ms`);
    console.log(`⏱️ Requests per second: ${(1000 / avgTime).toFixed(2)}`);
    
  } catch (error) {
    console.error('Error in test:', error);
  }
}

// Helper function to send a test message
async function sendTestMessage(baseUrl, accountId, number, message, webhookSecret) {
  try {
    // Add n8n identifier to simulate n8n request
    const response = await axios.post(`${baseUrl}/api/webhook-reply`, {
      account_id: accountId,
      number: number,
      message: message,
      webhook_secret: webhookSecret
    }, {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'n8n/1.0.0'
      },
      params: {
        source: 'n8n'
      }
    });
    
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : error.message;
  }
}

// Run the test
testN8nIntegration();