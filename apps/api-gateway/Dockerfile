FROM node:20-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci --legacy-peer-deps

COPY . .

RUN apt-get update && apt-get install -y openssl

RUN npx prisma generate

RUN npx nx build api-gateway --configuration=production

EXPOSE 8080

CMD ["node", "apps/api-gateway/dist/main.js"]