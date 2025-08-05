const axios = require('axios');

async function testWhatsAppSending() {
  console.log('🧪 Testing WhatsApp message sending...\n');
  
  try {
    // First, let's test the webhook reply endpoint
    console.log('1️⃣ Testing webhook reply endpoint...');
    
    const webhookData = {
      account_id: 'test-account-id', // This should be a real account ID
      number: '+1234567890', // Test phone number
      message: 'Test message from n8n webhook',
      webhook_secret: 'test-secret'
    };
    
    console.log('📤 Sending webhook request:', webhookData);
    
    const response = await axios.post('http://localhost:3000/api/webhook-reply', webhookData, {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'n8n/1.0'
      }
    });
    
    console.log('✅ Webhook response:', response.data);
    
  } catch (error) {
    console.error('❌ Webhook test failed:', error.response?.data || error.message);
  }
  
  try {
    // Test the regular send endpoint
    console.log('\n2️⃣ Testing regular send endpoint...');
    
    const sendData = {
      account_id: 'test-account-id',
      number: '+1234567890',
      message: 'Test message from regular API'
    };
    
    console.log('📤 Sending regular API request:', sendData);
    
    const response = await axios.post('http://localhost:3000/api/send', sendData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Send response:', response.data);
    
  } catch (error) {
    console.error('❌ Send test failed:', error.response?.data || error.message);
  }
  
  try {
    // Test health endpoint
    console.log('\n3️⃣ Testing health endpoint...');
    
    const response = await axios.get('http://localhost:3000/api/health');
    console.log('✅ Health response:', response.data);
    
  } catch (error) {
    console.error('❌ Health test failed:', error.response?.data || error.message);
  }
  
  try {
    // Test accounts endpoint
    console.log('\n4️⃣ Testing accounts endpoint...');
    
    const response = await axios.get('http://localhost:3000/api/accounts');
    console.log('✅ Accounts response:', response.data);
    
  } catch (error) {
    console.error('❌ Accounts test failed:', error.response?.data || error.message);
  }
}

// Run the test
testWhatsAppSending().catch(console.error); 