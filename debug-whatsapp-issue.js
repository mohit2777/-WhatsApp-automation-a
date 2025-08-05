const axios = require('axios');

async function debugWhatsAppIssue() {
  console.log('🔍 Debugging WhatsApp sending issue...\n');
  
  try {
    // 1. Check server health
    console.log('1️⃣ Checking server health...');
    const healthResponse = await axios.get('http://localhost:3000/api/health');
    console.log('✅ Server is running:', healthResponse.data);
    
  } catch (error) {
    console.error('❌ Server health check failed:', error.message);
    return;
  }
  
  try {
    // 2. Check if there are any accounts
    console.log('\n2️⃣ Checking existing accounts...');
    const accountsResponse = await axios.get('http://localhost:3000/api/accounts');
    console.log('✅ Accounts found:', accountsResponse.data.length);
    
    if (accountsResponse.data.length === 0) {
      console.log('⚠️ No WhatsApp accounts found. This is likely the main issue!');
      console.log('💡 You need to create WhatsApp accounts first.');
      console.log('🔗 Visit: http://localhost:3000/dashboard to create accounts');
      return;
    }
    
    // 3. Check each account's status
    console.log('\n3️⃣ Checking account statuses...');
    for (const account of accountsResponse.data) {
      console.log(`📱 Account: ${account.name} (${account.id})`);
      console.log(`   Status: ${account.status}`);
      console.log(`   Phone: ${account.phone_number || 'Not set'}`);
      
      if (account.status === 'qr_ready') {
        console.log('   ⚠️ Needs QR code authentication');
      } else if (account.status === 'ready') {
        console.log('   ✅ Ready to send messages');
      } else {
        console.log(`   ❌ Not ready: ${account.status}`);
      }
    }
    
    // 4. Test webhook endpoint with a real account
    const readyAccount = accountsResponse.data.find(acc => acc.status === 'ready');
    if (readyAccount) {
      console.log('\n4️⃣ Testing webhook endpoint with ready account...');
      
      // First, create a webhook for this account
      console.log('📝 Creating test webhook...');
      const webhookData = {
        account_id: readyAccount.id,
        url: 'https://test.com/webhook',
        secret: 'test-secret-123',
        is_active: true
      };
      
      try {
        const webhookResponse = await axios.post('http://localhost:3000/api/webhooks', webhookData);
        console.log('✅ Webhook created:', webhookResponse.data.id);
        
        // Now test the webhook reply endpoint
        console.log('📤 Testing webhook reply...');
        const replyData = {
          account_id: readyAccount.id,
          number: '+1234567890', // Replace with a real number
          message: 'Test message from debug script',
          webhook_secret: 'test-secret-123'
        };
        
        const replyResponse = await axios.post('http://localhost:3000/api/webhook-reply', replyData, {
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'n8n/1.0'
          }
        });
        
        console.log('✅ Webhook reply response:', replyResponse.data);
        
      } catch (error) {
        console.error('❌ Webhook test failed:', error.response?.data || error.message);
      }
      
    } else {
      console.log('⚠️ No ready accounts found. Please authenticate an account first.');
      console.log('🔗 Visit: http://localhost:3000/dashboard to scan QR codes');
    }
    
  } catch (error) {
    console.error('❌ Debug failed:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      console.log('\n🔐 Authentication required. Please login first.');
      console.log('💡 You can access the dashboard at: http://localhost:3000/dashboard');
    }
  }
  
  console.log('\n📋 Summary of potential issues:');
  console.log('1. No WhatsApp accounts created');
  console.log('2. WhatsApp accounts not authenticated (need QR code)');
  console.log('3. No webhooks configured for the account');
  console.log('4. Invalid phone number format');
  console.log('5. WhatsApp client not ready');
  
  console.log('\n🔧 Next steps:');
  console.log('1. Visit http://localhost:3000/dashboard');
  console.log('2. Create a WhatsApp account');
  console.log('3. Scan the QR code with your phone');
  console.log('4. Create a webhook for the account');
  console.log('5. Test sending messages');
}

// Run the debug
debugWhatsAppIssue().catch(console.error); 