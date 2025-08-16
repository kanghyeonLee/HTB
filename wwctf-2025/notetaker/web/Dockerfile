FROM oven/bun:alpine
WORKDIR /app
COPY . .
RUN bun build --compile --minify --bytecode index.ts --outfile app
EXPOSE 8000
USER bun
CMD ["./app"]