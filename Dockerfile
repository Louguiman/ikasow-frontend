# Build stage
FROM node:20-alpine AS build

WORKDIR /app

# Set environment to production
ENV NODE_ENV=production

# Copy package files
COPY package*.json ./
COPY pnpm-lock.yaml* ./

# Install dependencies
RUN npm install -g pnpm && \
    pnpm install --frozen-lockfile --prod=false

# Copy source code
COPY . .

# Build the application
RUN pnpm run build

# Production stage
FROM nginx:stable-alpine

# Install bash and openssl for SSL certificate management
RUN apk add --no-cache bash openssl

# Create necessary directories
RUN mkdir -p /etc/nginx/certs && \
    mkdir -p /var/log/nginx && \
    touch /var/log/nginx/access.log && \
    touch /var/log/nginx/error.log && \
    touch /var/log/nginx/app-access.log && \
    touch /var/log/nginx/app-error.log

# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy SSL certificates (if available, otherwise they should be mounted at runtime)
# COPY ./certs/ /etc/nginx/certs/

# Set permissions
RUN chown -R nginx:nginx /var/log/nginx /var/cache/nginx /etc/nginx/conf.d && \
    chmod -R 755 /var/log/nginx && \
    chmod -R 755 /usr/share/nginx/html

# Health check
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

# Expose ports
EXPOSE 80 443

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
