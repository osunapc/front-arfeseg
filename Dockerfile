# Stage 1: Build the Angular application
FROM node:20-alpine AS build

WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install dependencies
# Using npm ci if lockfile exists, otherwise npm install
RUN npm install

# Copy the rest of the application code
COPY . .

# Recibir el argumento de Dockploy (Build-time Argument) - Usamos los mismos nombres que en el código
ARG apiUrl
ARG wompiPublicKey

# Validación: Detener el build si las variables críticas están vacías
# Solo validamos apiUrl ya que es la crítica para conexión, wompi puede ser opcional
RUN if [ -z "$apiUrl" ]; then echo "❌ ERROR FATAL: apiUrl no ha sido definida. Verifica tus Build Arguments en Dockploy."; exit 1; fi

# Generar archivo de debug para verificar variables en producción
# Se podrá ver en https://tudominio.com/config_debug.json
RUN mkdir -p public && echo "{\"apiUrl\": \"$apiUrl\", \"wompiKey\": \"$wompiPublicKey\", \"buildDate\": \"$(date)\"}" > public/config_debug.json

# Reemplazar el marcador en environment.prod.ts con el valor real
RUN sed -i "s|BUILD_TIME_API_URL|$apiUrl|g" src/environments/environment.prod.ts
RUN sed -i "s|BUILD_TIME_WOMPI_PUBLIC_KEY|$wompiPublicKey|g" src/environments/environment.prod.ts

# Build the application
# Forzamos la configuración de producción explícitamente
RUN npm run build -- --configuration production

# Stage 2: Serve the application with Nginx
FROM nginx:alpine

# Remove default nginx website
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
