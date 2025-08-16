#!/bin/sh
# Start the Node.js app in the background
node /app/app.js &

# Start OpenResty in the foreground
openresty -g "daemon off;"
