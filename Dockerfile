# Build React frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json ./
# COPY frontend/package-lock.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Backend stage
FROM node:20-alpine
WORKDIR /app/backend
COPY backend/package.json ./
# COPY backend/package-lock.json ./
RUN npm install --omit=dev
COPY backend/ ./
COPY --from=frontend-build /app/frontend/build ./build

ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080
CMD ["node","server.js"]
