FROM node:20-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci --legacy-peer-deps

COPY . .

RUN apt-get update && apt-get install -y openssl

RUN npx prisma generate

RUN npx nx build logger-service --configuration=production

EXPOSE 6001

CMD ["node", "out-tsc/logger-service/main.js"]