# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev

# Copy built files from the builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/assets ./assets

# Install pg_dump client for periodic database backups and prepare backup dir
RUN apk add --no-cache postgresql-client gnupg && mkdir -m 700 -p /app/backups

# Start the application directly with Node (ahorra RAM)
EXPOSE 3000
CMD ["node", "dist/main.js"]
