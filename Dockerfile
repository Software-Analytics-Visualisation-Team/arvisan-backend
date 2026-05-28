# --- Development build stage ---
FROM node:20 AS dev
ENV NODE_ENV=development
ENV PORT=3000
WORKDIR /app/backend
COPY ./package*.json ./
RUN npm install
COPY ./ ./
CMD ["npm", "run", "dev"]
EXPOSE 3000

# --- Production build stage ---
FROM node:20 AS build
WORKDIR /app
COPY ./package*.json ./
RUN npm ci
COPY ./ ./
RUN npm run build
ENV NODE_ENV=production

# --- Production runtime stage ---
FROM node:20-alpine AS target
WORKDIR /app
COPY ./package*.json ./
RUN npm ci --omit=dev
COPY --from=build --chown=node /app/dist ./dist
COPY --from=build --chown=node /app/version.json ./version.json
ENV NODE_ENV=production
ENV PORT=3000

CMD [ "node", "dist/src/index.js" ]
EXPOSE 3000
