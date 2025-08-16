FROM oven/bun:alpine
RUN apk update && apk add --no-cache chromium
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --production
COPY . .
RUN bun build index.ts --compile --minify --outfile app
EXPOSE 8080
CMD ["./app"]