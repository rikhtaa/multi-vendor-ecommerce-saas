FROM node:20-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci --legacy-peer-deps

COPY . .

RUN apt-get update && apt-get install -y openssl

RUN npx prisma generate

RUN npx nx build product-service --configuration=production

EXPOSE 6001

CMD ["node", "out-tsc/product-service/main.js"]