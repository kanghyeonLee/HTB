FROM node:16-alpine
RUN apk add --no-cache ffmpeg
WORKDIR /app
COPY src/package.json ./
RUN npm install
RUN mkdir uploads
COPY src ./src
EXPOSE 5000
CMD ["node", "src/app.js"]
