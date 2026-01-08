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

# Reemplazar el marcador en environment.prod.ts con el valor real
# Por seguridad, reemplazamos en AMBOS archivos (environment.ts y environment.prod.ts)
# para asegurar que funcione sin importar qué configuración tome el build.
RUN sed -i "s|BUILD_TIME_API_URL|$apiUrl|g" src/environments/environment.prod.ts
RUN sed -i "s|BUILD_TIME_WOMPI_PUBLIC_KEY|$wompiPublicKey|g" src/environments/environment.prod.ts

# TAMBIÉN reemplazamos en environment.ts para cubrir el caso donde el build usa este archivo
RUN sed -i "s|BUILD_TIME_API_URL|$apiUrl|g" src/environments/environment.ts
RUN sed -i "s|BUILD_TIME_WOMPI_PUBLIC_KEY|$wompiPublicKey|g" src/environments/environment.ts

# Intentamos reemplazar también en environment.ts si tuviera marcadores, 
# o forzamos el contenido si es necesario. Para no romper nada,
# vamos a escribir los valores directamente en environment.ts también por si acaso el reemplazo de archivos falla.
# (Esto asume que environment.ts tiene la misma estructura o marcadores, pero como vimos que tiene "", 
#  mejor usamos sed para reemplazar las comillas vacías si es que queremos forzarlo, 
#  PERO lo más seguro es confiar en que environment.prod.ts se use).
#
# MEJOR ESTRATEGIA: Asegurar que se use environment.prod.ts en el build.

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
