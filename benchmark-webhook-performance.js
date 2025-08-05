const axios = require('axios');
const { performance } = require('perf_hooks');

/**
 * Benchmark script to compare webhook processing performance
 * This script simulates both regular and n8n webhook requests
 */

async function runBenchmark() {
  console.log('🔍 Starting Webhook Performance Benchmark');
  console.log('===========================================');
  
  // Configuration
  const BASE_URL = 'http://localhost:3000';
  const WEBHOOK_SECRET = 'test-secret'; // Replace with your actual webhook secret
  const ACCOUNT_ID = 'test-account-id'; // Replace with your actual account ID
  const TEST_PHONE = '1234567890'; // Replace with a test phone number
  
  // Test parameters
  const NUM_REQUESTS = 20;
  const WARMUP_REQUESTS = 3;
  
  // Benchmark both regular and n8n optimized requests
  await benchmarkRequests('Regular Requests', NUM_REQUESTS, WARMUP_REQUESTS, 
    () => sendRegularRequest(BASE_URL, ACCOUNT_ID, TEST_PHONE, WEBHOOK_SECRET));
  
  await benchmarkRequests('n8n Optimized Requests', NUM_REQUESTS, WARMUP_REQUESTS, 
    () => sendN8nRequest(BASE_URL, ACCOUNT_ID, TEST_PHONE, WEBHOOK_SECRET));
  
  console.log('\n✅ Benchmark completed!');
}

async function benchmarkRequests(label, numRequests, warmupRequests, requestFn) {
  console.log(`\n📊 Benchmarking ${label}...`);
  
  // Warm-up phase
  console.log(`🔥 Performing ${warmupRequests} warm-up requests...`);
  for (let i = 0; i < warmupRequests; i++) {
    try {
      await requestFn();
    } catch (error) {
      console.error('Warm-up request failed:', error.message);
    }
  }
  
  // Actual benchmark
  console.log(`🧪 Running ${numRequests} benchmark requests...`);
  
  const times = [];
  let successCount = 0;
  let failureCount = 0;
  
  for (let i = 0; i < numRequests; i++) {
    try {
      const startTime = performance.now();
      await requestFn();
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      times.push(duration);
      successCount++;
      
      process.stdout.write(`\r⏱️  Request ${i + 1}/${numRequests}: ${duration.toFixed(2)}ms`);
    } catch (error) {
      failureCount++;
      console.error(`\n❌ Request ${i + 1} failed:`, error.message);
    }
  }
  
  // Calculate statistics
  const totalTime = times.reduce((sum, time) => sum + time, 0);
  const avgTime = totalTime / times.length;
  times.sort((a, b) => a - b);
  const medianTime = times.length % 2 === 0 
    ? (times[times.length / 2 - 1] + times[times.length / 2]) / 2 
    : times[Math.floor(times.length / 2)];
  const minTime = times[0];
  const maxTime = times[times.length - 1];
  
  // Print results
  console.log('\n\nResults:');
  console.log(`✅ Successful requests: ${successCount}`);
  console.log(`❌ Failed requests: ${failureCount}`);
  console.log(`⏱️  Average response time: ${avgTime.toFixed(2)}ms`);
  console.log(`⏱️  Median response time: ${medianTime.toFixed(2)}ms`);
  console.log(`⏱️  Min response time: ${minTime.toFixed(2)}ms`);
  console.log(`⏱️  Max response time: ${maxTime.toFixed(2)}ms`);
  console.log(`⏱️  Requests per second: ${(1000 / avgTime).toFixed(2)}`);
}

async function sendRegularRequest(baseUrl, accountId, number, webhookSecret) {
  try {
    const response = await axios.post(`${baseUrl}/api/webhook-reply`, {
      account_id: accountId,
      number: number,
      message: `Regular test message ${Date.now()}`,
      webhook_secret: webhookSecret
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : error;
  }
}

async function sendN8nRequest(baseUrl, accountId, number, webhookSecret) {
  try {
    const response = await axios.post(`${baseUrl}/api/webhook-reply`, {
      account_id: accountId,
      number: number,
      message: `n8n test message ${Date.now()}`,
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
    throw error.response ? error.response.data : error;
  }
}

// Run the benchmark
runBenchmark().catch(error => {
  console.error('Benchmark failed:', error);
});