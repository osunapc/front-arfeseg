# Stage 1: Build the Angular application
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm install --legacy-peer-deps

COPY . .

RUN npm run build -- --configuration production

# Stage 2: SSR con Node
FROM node:22-alpine AS runtime

WORKDIR /app

COPY --from=build /app/dist/demo ./dist/demo

EXPOSE 4000

CMD ["node", "dist/demo/server/server.mjs"]
