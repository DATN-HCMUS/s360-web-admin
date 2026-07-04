# ============================================
# Stage 1: Build the Vite + React application
# ============================================
FROM node:22-alpine AS builder

WORKDIR /app

# Enable Yarn 4 via Corepack (matches packageManager in package.json)
RUN corepack enable

# Install dependencies first (leverage Docker layer caching)
COPY package.json yarn.lock .yarnrc.yml ./
RUN yarn install

# Copy rest of the source code
COPY . .

# Ensure Vite public/ directory exists with required static assets
RUN mkdir -p public && cp s360.svg public/ && cp favicon.svg public/

# Build the static files (tsc + vite build)
RUN yarn build

# ============================================
# Stage 2: Serve static files with tiny Node server
# ============================================
FROM node:22-alpine AS production

WORKDIR /app

# Copy only the built static assets
COPY --from=builder /app/dist ./dist

# Copy the lightweight static file server
COPY serve.js .

# Expose port (default 4000, configurable via PORT env var)
EXPOSE 4000

# Run the tiny static file server
CMD ["node", "serve.js"]