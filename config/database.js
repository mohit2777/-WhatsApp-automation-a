const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase configuration. Please check your .env file.');
  process.exit(1);
}

// Create optimized Supabase client with connection pooling and caching
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: false
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'x-application-name': 'wa-multi-automation'
    }
  },
  realtime: {
    // Disable realtime subscriptions if not needed
    params: {
      eventsPerSecond: 10
    }
  }
});

// Simple in-memory cache for database queries
const queryCache = new Map();
const CACHE_TTL = 60000; // 1 minute cache TTL

// Database helper functions
const db = {
  // Account management
  async createAccount(accountData) {
    const { data, error } = await supabase
      .from('whatsapp_accounts')
      .insert([accountData])
      .select();
    
    if (error) throw error;
    return data[0];
  },

  async getAccounts() {
    const { data, error } = await supabase
      .from('whatsapp_accounts')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async getAccount(id) {
    const { data, error } = await supabase
      .from('whatsapp_accounts')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateAccount(id, updates) {
    const { data, error } = await supabase
      .from('whatsapp_accounts')
      .update(updates)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  },

  async deleteAccount(id) {
    const { error } = await supabase
      .from('whatsapp_accounts')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  },

  // Webhook management
  async createWebhook(webhookData) {
    try {
      const { data, error } = await supabase
        .from('webhooks')
        .insert([webhookData])
        .select();
      
      if (error) {
        console.error('Supabase error creating webhook:', error);
        throw error;
      }
      return data[0];
    } catch (error) {
      console.error('Error in createWebhook:', error);
      throw error;
    }
  },

  async getWebhooks(accountId) {
    // Check cache first
    const cacheKey = `webhooks_${accountId}`;
    const cachedData = queryCache.get(cacheKey);
    
    if (cachedData && cachedData.timestamp > Date.now() - CACHE_TTL) {
      return cachedData.data;
    }
    
    // If not in cache or expired, fetch from database
    const { data, error } = await supabase
      .from('webhooks')
      .select('*')
      .eq('account_id', accountId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    
    // Store in cache
    queryCache.set(cacheKey, {
      data: data || [],
      timestamp: Date.now()
    });
    
    return data || [];
  },

  async getWebhook(id) {
    const { data, error } = await supabase
      .from('webhooks')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateWebhook(id, updates) {
    const { data, error } = await supabase
      .from('webhooks')
      .update(updates)
      .eq('id', id)
      .select();
    
    if (error) throw error;
    return data[0];
  },

  async deleteWebhook(id) {
    const { error } = await supabase
      .from('webhooks')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  },

  // Message logging
  // Optimized message logging with batching for better performance
  async logMessage(messageData) {
    // Initialize message queue if it doesn't exist
    if (!this.messageQueue) {
      this.messageQueue = [];
      this.lastFlushTime = Date.now();
      
      // Set up periodic flush of message queue
      setInterval(() => this.flushMessageQueue(), 5000); // Flush every 5 seconds
    }
    
    // Add message to queue
    this.messageQueue.push(messageData);
    
    // If queue is large enough or enough time has passed, flush it
    if (this.messageQueue.length >= 10 || Date.now() - this.lastFlushTime > 5000) {
      await this.flushMessageQueue();
    }
    
    return messageData;
  },
  
  // Flush message queue to database
  async flushMessageQueue() {
    if (!this.messageQueue || this.messageQueue.length === 0) return;
    
    // Get messages to flush and reset queue
    const messages = [...this.messageQueue];
    this.messageQueue = [];
    this.lastFlushTime = Date.now();
    
    try {
      // Insert messages in batch
      const { data, error } = await supabase
        .from('message_logs')
        .insert(messages);
      
      if (error) {
        console.error('Error flushing message queue:', error);
        // Put messages back in queue if insert fails
        this.messageQueue.unshift(...messages);
      }
    } catch (error) {
      console.error('Error flushing message queue:', error);
      // Put messages back in queue if insert fails
      this.messageQueue.unshift(...messages);
    }
  },

  async getMessageLogs(accountId, limit = 100) {
    const { data, error } = await supabase
      .from('message_logs')
      .select('*')
      .eq('account_id', accountId)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data || [];
  },

  async getMessageStats(accountId) {
    const { data, error } = await supabase
      .from('message_logs')
      .select('direction, status')
      .eq('account_id', accountId);
    
    if (error) throw error;
    
    const stats = {
      total: data.length,
      incoming: data.filter(m => m.direction === 'incoming').length,
      outgoing: data.filter(m => m.direction === 'outgoing').length,
      success: data.filter(m => m.status === 'success').length,
      failed: data.filter(m => m.status === 'failed').length
    };
    
    return stats;
  }
};

module.exports = { supabase, db };