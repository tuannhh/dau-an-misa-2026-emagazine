# syntax=docker/dockerfile:1
# bookworm-slim thay cho alpine: workerd (đi kèm wrangler) không chạy trên musl
FROM node:24-bookworm-slim AS thu-vien
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Nén ảnh nằm ở tầng riêng: chỉ chạy lại khi ảnh hoặc cách nén thay đổi.
FROM thu-vien AS media
COPY cong-cu/danh-sach-media.mjs cong-cu/nen-media.mjs ./cong-cu/
COPY media-goc ./media-goc
RUN CHAT_CHE=1 node cong-cu/nen-media.mjs

FROM thu-vien AS dong-goi
COPY index.html vite.config.js ./
COPY src ./src
COPY kiem-thu ./kiem-thu
COPY cong-cu/danh-sach-media.mjs ./cong-cu/
COPY --from=media /app/src/media ./src/media
RUN npm test && npx vite build && npx vite build --mode motfile \
 && mkdir -p dist/tai-ve && mv dist-mot-file/index.html dist/tai-ve/dau-an-misa-2026.html \
 && find dist -type f \( -name '*.html' -o -name '*.js' -o -name '*.css' -o -name '*.svg' \) -exec gzip -9 -k {} \;

FROM nginxinc/nginx-unprivileged:stable-alpine AS chay
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/bao-mat.conf /etc/nginx/bao-mat.conf
COPY --from=dong-goi /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
