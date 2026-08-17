# syntax=docker/dockerfile:1

# ---------- Etapa 1: build ----------
FROM node:24-alpine AS build

WORKDIR /app

# Dependencias primero: capa cacheada mientras no cambie el lockfile
COPY package.json package-lock.json ./
RUN npm ci

# Código fuente y build estático de Astro -> /app/dist
COPY . .
RUN npm run build

# ---------- Etapa 2: runtime ----------
FROM nginx:1.27-alpine AS runtime

# Config propia (reemplaza la default del contenedor)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Sitio estático
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --spider -q http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
