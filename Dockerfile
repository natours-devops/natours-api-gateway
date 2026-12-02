FROM node:22-alpine

RUN apk upgrade --no-cache

RUN npm install -g npm@latest

WORKDIR /app

# Copy dependency files first for better layer caching
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Run as non-root user
USER node

# Copy application source
COPY --chown=node:node . . 


EXPOSE 3000

CMD ["node", "server.js"]