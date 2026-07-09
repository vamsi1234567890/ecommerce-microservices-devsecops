FROM node:20-slim AS deps
WORKDIR /app
COPY package*.json ./
COPY packages/shared/package.json packages/shared/package.json
COPY packages/contracts/package.json packages/contracts/package.json
COPY services/notification-service/package.json services/notification-service/package.json
RUN npm install --omit=dev
FROM node:20-slim
ENV NODE_ENV=production
WORKDIR /app
RUN useradd --create-home --shell /usr/sbin/nologin nodeapp
COPY --from=deps /app/node_modules ./node_modules
COPY packages ./packages
COPY services/notification-service ./services/notification-service
WORKDIR /app/services/notification-service
USER nodeapp
EXPOSE 3007
HEALTHCHECK CMD node -e "fetch('http://127.0.0.1:3007/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.js"]
