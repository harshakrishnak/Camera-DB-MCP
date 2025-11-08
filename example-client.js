#!/usr/bin/env node

/**
 * Example MCP Client for Camera DB
 * 
 * This example shows how to connect to the Camera DB MCP server
 * and query it programmatically using the MCP SDK.
 * 
 * Usage:
 *   npm install @modelcontextprotocol/sdk
 *   node example-client.js
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get the server path
const serverPath = join(__dirname, 'dist', 'index.js');

if (!existsSync(serverPath)) {
  console.error('❌ Server not found. Please run "npm run build" first.');
  process.exit(1);
}

async function main() {
  console.log('🚀 Starting Camera DB MCP Client Example...\n');

  try {
    // Create transport
    const transport = new StdioClientTransport({
      command: 'node',
      args: [serverPath]
    });

    // Create client
    const client = new Client(
      {
        name: 'camera-db-example-client',
        version: '1.0.0'
      },
      {
        capabilities: {}
      }
    );

    // Connect to server
    console.log('📡 Connecting to MCP server...');
    await client.connect(transport);
    console.log('✅ Connected!\n');

    // Example 1: Get camera statistics
    console.log('📊 Example 1: Getting camera statistics...');
    const statsResult = await client.callTool({
      name: 'get_camera_stats',
      arguments: {}
    });
    console.log('Result:', JSON.stringify(statsResult, null, 2));
    console.log('\n');

    // Example 2: List manufacturers
    console.log('🏭 Example 2: Listing manufacturers...');
    const manufacturersResult = await client.callTool({
      name: 'list_manufacturers',
      arguments: {}
    });
    console.log('Result:', JSON.stringify(manufacturersResult, null, 2));
    console.log('\n');

    // Example 3: Search for Hikvision cameras
    console.log('🔍 Example 3: Searching for Hikvision cameras...');
    const searchResult = await client.callTool({
      name: 'search_cameras',
      arguments: {
        manufacturer: 'Hikvision',
        limit: 5
      }
    });
    console.log(`Found ${searchResult.content[0].text ? JSON.parse(searchResult.content[0].text).count : 0} cameras`);
    if (searchResult.content[0].text) {
      const data = JSON.parse(searchResult.content[0].text);
      console.log('Sample cameras:', data.cameras.slice(0, 3).map(c => ({
        id: c.id,
        name: c.name,
        location: c.location,
        status: c.status
      })));
    }
    console.log('\n');

    // Example 4: Get a specific camera
    console.log('📷 Example 4: Getting camera CAM-000001...');
    const cameraResult = await client.callTool({
      name: 'get_camera',
      arguments: {
        cameraId: 'CAM-000001'
      }
    });
    console.log('Result:', JSON.stringify(cameraResult, null, 2));
    console.log('\n');

    console.log('✅ All examples completed successfully!');
    
    // Close connection
    await client.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

main();

