FROM oven/bun:canary-alpine
WORKDIR /app
COPY index.html index.js ransomware.js waifu.bin /app/
ENV FLAG=wwf{this_is_not_a_flag}
EXPOSE 8080
CMD bun index.js