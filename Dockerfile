# ==========================================
# STAGE 1: Dependency Installation & Build
# ==========================================
FROM node:20-alpine AS dependencies

WORKDIR /usr/src/app

# Copy package files for dependency caching
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production && npm cache clean --force

# ==========================================
# STAGE 2: Production Lightweight Image
# ==========================================
FROM node:20-alpine AS runner

# Security: Add dumb-init to handle PID 1 signal forwarding properly
RUN apk add --no-cache dumb-init

WORKDIR /usr/src/app

ENV NODE_ENV=production
ENV PORT=5000

# Copy installed production node_modules from dependencies stage
COPY --from=dependencies /usr/src/app/node_modules ./node_modules
COPY package*.json ./
COPY src/ ./src/

# Security Hardening: Switch from root to non-privileged user (node)
USER node

# Expose microservice port
EXPOSE 5000

# Container Healthcheck (Evaluated by Docker engine & orchestrators)
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/v1/health || exit 1

# Execute application using dumb-init
ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["node", "src/server.js"]
