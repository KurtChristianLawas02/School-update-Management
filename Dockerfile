# ─────────────────────────────────────────────────────────────────────────────
# Stage 1 – build frontend
# ─────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS fe-builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY vite.config.js ./
COPY index.html ./
COPY src/ ./src/
# Build fails silently on type errors with --noEmit; Vite does its own compile
RUN npm run build:frontend

# ─────────────────────────────────────────────────────────────────────────────
# Stage 2 – serve frontend via nginx
# ─────────────────────────────────────────────────────────────────────────────
FROM nginx:alpine AS frontend
COPY --from=fe-builder /app/dist /usr/share/nginx/html

# SPA routing – send all unknown paths back to index.html
RUN echo 'server { \
  listen 80; \
  root /usr/share/nginx/html; \
  index index.html; \
  location / { try_files $uri $uri/ /index.html; } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80
