FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache mariadb-client mariadb-connector-c

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
