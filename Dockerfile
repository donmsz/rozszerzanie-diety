FROM node:24-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY . .
RUN npm test && npm run build

FROM node:24-alpine AS api
WORKDIR /app
COPY --from=build /src/dist-server ./
USER node
CMD ["node", "main.js"]

FROM nginxinc/nginx-unprivileged:alpine AS web
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist /usr/share/nginx/html
