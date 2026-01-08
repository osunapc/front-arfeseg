# Stage 1: Build the Angular application
FROM node:20-alpine AS build


# 1. Definir argumentos (soportamos ambos casos)
ARG apiUrl
ARG API_URL
ARG wompiPublicKey
ARG WOMPI_PUBLIC_KEY

# 2. Asignar a Variables de Entorno (ENV)
# Esto asigna el valor del ARG a una variable ENV disponible en el build
ENV API_URL=${API_URL:-$apiUrl}
ENV WOMPI_PUBLIC_KEY=${WOMPI_PUBLIC_KEY:-$wompiPublicKey

WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install dependencies
# Using npm ci if lockfile exists, otherwise npm install
RUN npm install --legacy-peer-deps

# Copy the rest of the application code
# Copiar todo el código
COPY . .

# ==========================================
# VARIABLES DE ENTORNO (Patrón Docker Standard)
# ==========================================







# 4. Construir la aplicación
RUN npm run build -- --configuration production

# Stage 2: Servir con Nginx (Limpiar HTML anterior)
FROM nginx:alpine

# Copiar configuraciones
RUN rm -rf /usr/share/nginx/html/*

# Copy the build artifacts from the build stage
# Note: Adjust path 'dist/demo/browser' if your version of Angular outputs elsewhere
COPY --from=build /app/dist/demo/browser /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
