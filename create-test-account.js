const axios = require('axios');

async function createTestAccount() {
  console.log('🔧 Creating test WhatsApp account...\n');
  
  try {
    // First, let's create a WhatsApp account
    console.log('1️⃣ Creating WhatsApp account...');
    
    const accountData = {
      name: 'Test WhatsApp Account',
      description: 'Test account for debugging'
    };
    
    console.log('📤 Creating account:', accountData);
    
    const response = await axios.post('http://localhost:3000/api/accounts', accountData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Account created:', response.data);
    
    const accountId = response.data.id;
    
    // Wait a moment for the account to initialize
    console.log('⏳ Waiting for account to initialize...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Check account status
    console.log('\n2️⃣ Checking account status...');
    
    const statusResponse = await axios.get(`http://localhost:3000/api/accounts/${accountId}`);
    console.log('✅ Account status:', statusResponse.data);
    
    // Get QR code if needed
    if (statusResponse.data.status === 'qr_ready') {
      console.log('\n3️⃣ Getting QR code...');
      
      const qrResponse = await axios.get(`http://localhost:3000/api/accounts/${accountId}/qr`);
      console.log('✅ QR code available:', qrResponse.data.qr_code ? 'Yes' : 'No');
      
      if (qrResponse.data.qr_code) {
        console.log('📱 Please scan the QR code with WhatsApp to authenticate the account');
        console.log('🔗 QR Code URL:', qrResponse.data.qr_code);
      }
    }
    
    // Test sending a message
    console.log('\n4️⃣ Testing message sending...');
    
    const sendData = {
      account_id: accountId,
      number: '+1234567890', // Replace with a real number for testing
      message: 'Test message from automated test'
    };
    
    console.log('📤 Sending test message:', sendData);
    
    const sendResponse = await axios.post('http://localhost:3000/api/send', sendData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Send response:', sendResponse.data);
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      console.log('\n🔐 Authentication required. Please login first.');
      console.log('💡 You can access the dashboard at: http://localhost:3000/dashboard');
    }
  }
}

// Run the test
createTestAccount().catch(console.error); 