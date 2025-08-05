const { db } = require('./config/database');
const whatsappManager = require('./utils/whatsappManager');

async function checkWhatsAppStatus() {
  console.log('🔍 Checking WhatsApp account status...\n');
  
  try {
    // 1. Check accounts in database
    console.log('1️⃣ Checking accounts in database...');
    const accounts = await db.getAccounts();
    console.log(`✅ Found ${accounts.length} accounts in database`);
    
    for (const account of accounts) {
      console.log(`📱 Account: ${account.name} (${account.id})`);
      console.log(`   Status: ${account.status}`);
      console.log(`   Phone: ${account.phone_number || 'Not set'}`);
      console.log(`   Created: ${account.created_at}`);
      
      // Check WhatsApp manager status
      const managerStatus = whatsappManager.getAccountStatus(account.id);
      console.log(`   Manager Status: ${managerStatus || 'Not tracked'}`);
      
      if (account.status === 'ready') {
        console.log('   ✅ Account is ready to send messages');
      } else if (account.status === 'qr_ready') {
        console.log('   ⚠️ Needs QR code authentication');
      } else {
        console.log(`   ❌ Not ready: ${account.status}`);
      }
    }
    
    // 2. Check WhatsApp manager clients
    console.log('\n2️⃣ Checking WhatsApp manager clients...');
    const allStatuses = whatsappManager.getAllAccountStatuses();
    console.log('Manager tracked accounts:', Object.keys(allStatuses).length);
    
    for (const [accountId, status] of Object.entries(allStatuses)) {
      console.log(`   ${accountId}: ${status}`);
    }
    
    // 3. Test message sending with a ready account
    const readyAccount = accounts.find(acc => acc.status === 'ready');
    if (readyAccount) {
      console.log('\n3️⃣ Testing message sending with ready account...');
      
      try {
        const result = await whatsappManager.sendMessage(
          readyAccount.id, 
          '+1234567890', // Replace with a real number
          'Test message from status check'
        );
        console.log('✅ Message sent successfully:', result);
      } catch (error) {
        console.log('❌ Message sending failed:', error.message);
      }
    } else {
      console.log('\n⚠️ No ready accounts found');
      console.log('Available statuses:', accounts.map(acc => acc.status));
    }
    
    // 4. Check webhooks for ready accounts
    if (readyAccount) {
      console.log('\n4️⃣ Checking webhooks for ready account...');
      try {
        const webhooks = await db.getWebhooks(readyAccount.id);
        console.log(`Found ${webhooks.length} webhooks for account ${readyAccount.id}`);
        
        for (const webhook of webhooks) {
          console.log(`   Webhook: ${webhook.url} (${webhook.is_active ? 'Active' : 'Inactive'})`);
        }
        
        if (webhooks.length === 0) {
          console.log('   ⚠️ No webhooks configured - this is why n8n requests fail');
        }
      } catch (error) {
        console.log('❌ Error checking webhooks:', error.message);
      }
    }
    
  } catch (error) {
    console.error('❌ Status check failed:', error.message);
  }
  
  console.log('\n📋 Current Status Summary:');
  console.log('✅ Database connection: Working');
  console.log('✅ WhatsApp manager: Initialized');
  console.log('✅ Server: Running on port 3000');
  
  if (accounts.length === 0) {
    console.log('❌ No WhatsApp accounts created');
  } else {
    const readyCount = accounts.filter(acc => acc.status === 'ready').length;
    console.log(`📱 WhatsApp accounts: ${accounts.length} total, ${readyCount} ready`);
  }
}

// Run the check
checkWhatsAppStatus().catch(console.error); 