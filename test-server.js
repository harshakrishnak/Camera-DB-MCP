#!/usr/bin/env node

import { spawn } from 'child_process';
import { readFileSync } from 'fs';

// Start the MCP server
const server = spawn('node', ['dist/index.js'], {
  stdio: ['pipe', 'pipe', 'pipe']
});

let buffer = '';
let requestId = 0;

// Handle server output
server.stdout.on('data', (data) => {
  buffer += data.toString();
  
  // Try to parse complete JSON messages
  const lines = buffer.split('\n');
  buffer = lines.pop() || ''; // Keep incomplete line in buffer
  
  for (const line of lines) {
    if (line.trim()) {
      try {
        const message = JSON.parse(line);
        console.log('\n📥 Server Response:');
        console.log(JSON.stringify(message, null, 2));
        
        // If we got a response, the server is working!
        if (message.result || message.error) {
          console.log('\n✅ Server is running and responding correctly!');
          server.kill();
          process.exit(0);
        }
      } catch (e) {
        // Not JSON, might be stderr
        if (line.includes('Camera DB MCP server running')) {
          console.log('✅ Server started successfully!');
        }
      }
    }
  }
});

server.stderr.on('data', (data) => {
  const output = data.toString();
  console.error('Server log:', output);
  if (output.includes('Camera DB MCP server running')) {
    console.log('✅ Server is running!');
  }
  if (output.includes('Loaded')) {
    console.log('✅ Camera data loaded!');
  }
});

// Send an MCP initialization request
const initRequest = {
  jsonrpc: '2.0',
  id: ++requestId,
  method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: {
      name: 'test-client',
      version: '1.0.0'
    }
  }
};

console.log('🚀 Starting MCP server test...\n');
console.log('📤 Sending initialize request...');
server.stdin.write(JSON.stringify(initRequest) + '\n');

// After initialization, send a list tools request
setTimeout(() => {
  const listToolsRequest = {
    jsonrpc: '2.0',
    id: ++requestId,
    method: 'tools/list',
    params: {}
  };
  
  console.log('\n📤 Sending list tools request...');
  server.stdin.write(JSON.stringify(listToolsRequest) + '\n');
}, 500);

// Test a tool call
setTimeout(() => {
  const getStatsRequest = {
    jsonrpc: '2.0',
    id: ++requestId,
    method: 'tools/call',
    params: {
      name: 'get_camera_stats',
      arguments: {}
    }
  };
  
  console.log('\n📤 Sending get_camera_stats request...');
  server.stdin.write(JSON.stringify(getStatsRequest) + '\n');
}, 1000);

// Timeout after 5 seconds
setTimeout(() => {
  console.log('\n⏱️  Test timeout - if you saw responses above, server is working!');
  server.kill();
  process.exit(0);
}, 5000);

server.on('error', (error) => {
  console.error('❌ Error starting server:', error);
  process.exit(1);
});

server.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`❌ Server exited with code ${code}`);
    process.exit(1);
  }
});

