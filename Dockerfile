FROM node:20-alpine3.21

WORKDIR /app

RUN apk add --no-cache curl

COPY package*.json ./
COPY tsconfig.json ./

RUN npm install

COPY src/ ./src/

RUN npm run build

EXPOSE 3000

ENV NODE_ENV=production

CMD ["node", "dist/index.js"]