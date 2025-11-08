#!/bin/bash

# Get the absolute path to this project
PROJECT_PATH=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
SERVER_PATH="$PROJECT_PATH/dist/index.js"
NODE_PATH=$(which node)

echo "📁 Project Path: $PROJECT_PATH"
echo "🚀 Server Path: $SERVER_PATH"
echo "📦 Node Path: $NODE_PATH"
echo ""
echo "For Cursor MCP Configuration:"
echo "  Command: $NODE_PATH"
echo "  Args: $SERVER_PATH"

