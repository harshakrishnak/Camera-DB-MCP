#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { cameraCache } from './cache.js';
import { CameraQuery } from './types.js';

// Initialize cache
cameraCache.initialize();

// Create MCP server
const server = new Server(
  {
    name: 'camera-db-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'get_camera',
      description: 'Get details of a specific camera by ID',
      inputSchema: {
        type: 'object',
        properties: {
          cameraId: {
            type: 'string',
            description: 'The ID of the camera (e.g., CAM-000001)',
          },
        },
        required: ['cameraId'],
      },
    },
    {
      name: 'search_cameras',
      description: 'Search cameras by various criteria (name, model, manufacturer, location, IP, MAC, etc.)',
      inputSchema: {
        type: 'object',
        properties: {
          search: {
            type: 'string',
            description: 'Search term to match against name, model, manufacturer, location, IP, or MAC address',
          },
          manufacturer: {
            type: 'string',
            description: 'Filter by manufacturer name',
          },
          type: {
            type: 'string',
            description: 'Filter by camera type (Dome, Bullet, PTZ, Box, Fisheye, Thermal, IP, Analog)',
          },
          location: {
            type: 'string',
            description: 'Filter by location',
          },
          status: {
            type: 'string',
            description: 'Filter by status (active, inactive, maintenance)',
          },
          limit: {
            type: 'number',
            description: 'Maximum number of results to return (default: 100)',
          },
          offset: {
            type: 'number',
            description: 'Offset for pagination (default: 0)',
          },
        },
      },
    },
    {
      name: 'get_camera_stats',
      description: 'Get statistics about the camera database (total count, breakdown by manufacturer, type, status)',
      inputSchema: {
        type: 'object',
        properties: {},
      },
    },
    {
      name: 'list_manufacturers',
      description: 'List all unique manufacturers in the database',
      inputSchema: {
        type: 'object',
        properties: {},
      },
    },
    {
      name: 'list_locations',
      description: 'List all unique locations in the database',
      inputSchema: {
        type: 'object',
        properties: {},
      },
    },
  ],
}));

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'get_camera': {
        const cameraId = args?.cameraId as string;
        if (!cameraId) {
          throw new Error('cameraId is required');
        }
        const camera = cameraCache.getCamera(cameraId);
        if (!camera) {
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify({ error: `Camera with ID ${cameraId} not found` }, null, 2),
              },
            ],
          };
        }
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(camera, null, 2),
            },
          ],
        };
      }

      case 'search_cameras': {
        const query: CameraQuery = {
          search: args?.search as string,
          manufacturer: args?.manufacturer as string,
          type: args?.type as string,
          location: args?.location as string,
          status: args?.status as string,
          limit: args?.limit as number,
          offset: args?.offset as number,
        };
        const result = cameraCache.queryCameras(query);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  total: result.total,
                  count: result.cameras.length,
                  cameras: result.cameras,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case 'get_camera_stats': {
        const stats = cameraCache.getStats();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(stats, null, 2),
            },
          ],
        };
      }

      case 'list_manufacturers': {
        const cameras = cameraCache.getAllCameras();
        const manufacturers = Array.from(new Set(cameras.map(c => c.manufacturer))).sort();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ manufacturers }, null, 2),
            },
          ],
        };
      }

      case 'list_locations': {
        const cameras = cameraCache.getAllCameras();
        const locations = Array.from(new Set(cameras.map(c => c.location))).sort();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ locations }, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ error: errorMessage }, null, 2),
        },
      ],
      isError: true,
    };
  }
});

// List available resources
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: [
    {
      uri: 'camera://stats',
      name: 'Camera Database Statistics',
      description: 'Overall statistics about the camera database',
      mimeType: 'application/json',
    },
  ],
}));

// Handle resource reads
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  if (uri === 'camera://stats') {
    const stats = cameraCache.getStats();
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(stats, null, 2),
        },
      ],
    };
  }

  throw new Error(`Unknown resource: ${uri}`);
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Camera DB MCP server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

