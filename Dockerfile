
FROM node:20-alpine AS dependencies

WORKDIR /usr/src/app


COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production && npm cache clean --force


FROM node:20-alpine AS runner


RUN apk add --no-cache dumb-init

WORKDIR /usr/src/app

ENV NODE_ENV=production
ENV PORT=5000

COPY --from=dependencies /usr/src/app/node_modules ./node_modules
COPY package*.json ./
COPY src/ ./src/


USER node


EXPOSE 5000


HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/v1/health || exit 1

# Execute application using dumb-init
ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["node", "src/server.js"]
