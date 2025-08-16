FROM openresty/openresty:alpine

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Install Node.js, npm, and Git
RUN apk update && apk add --no-cache nodejs npm git chromium chromium-chromedriver supervisor gcc musl-dev nss freetype harfbuzz ca-certificates ttf-freefont 

# Clone and install lua-resty-multipart-parser from agentzh's repository
RUN mkdir -p /usr/local/openresty/lualib/resty/multipart && \
    git clone https://github.com/agentzh/lua-resty-multipart-parser.git /tmp/lua-resty-multipart-parser && \
    cp /tmp/lua-resty-multipart-parser/lib/resty/multipart/parser.lua /usr/local/openresty/lualib/resty/multipart/parser.lua && \
    rm -rf /tmp/lua-resty-multipart-parser

# Copy custom OpenResty configuration file (nginx.conf)
COPY config/nginx.conf /usr/local/openresty/nginx/conf/nginx.conf

# Copy the Express application code into /app
COPY challenge/ /app/
WORKDIR /app
RUN npm install
WORKDIR /

# Copy and set permissions for the entrypoint script
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

COPY config/supervisord.conf /etc/supervisord.conf
COPY config/nginx.conf /etc/nginx/nginx.conf

COPY flag.txt /

# Expose ports: 80 for OpenResty and 3000 for the Express app
EXPOSE 1337

ENTRYPOINT ["/usr/bin/supervisord", "-c", "/etc/supervisord.conf"]
