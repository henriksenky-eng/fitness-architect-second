#!/bin/bash
echo "🌐 Starting dev server with network access..."
echo ""
echo "Your app will be available at:"
echo "  - Local: http://localhost:5173"
echo ""
ip=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -1)
if [ ! -z "$ip" ]; then
  echo "  - Network: http://$ip:5173"
  echo ""
  echo "Share the network URL with others on your WiFi!"
fi
echo ""
echo "Press Ctrl+C to stop"
npm run dev -- --host
