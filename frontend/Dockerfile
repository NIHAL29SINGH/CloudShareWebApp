# ===============================
# Stage 1: Build React application
# ===============================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency files first for better Docker layer caching
COPY package*.json ./

RUN npm ci

# Copy frontend source
COPY . .

# Vite environment variables
ARG VITE_CLERK_PUBLISHABLE_KEY
ARG VITE_RAZORPAY_KEY
ARG VITE_API_BASE_URL

ENV VITE_CLERK_PUBLISHABLE_KEY=$VITE_CLERK_PUBLISHABLE_KEY
ENV VITE_RAZORPAY_KEY=$VITE_RAZORPAY_KEY
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Build production application
RUN npm run build


# ===============================
# Stage 2: Serve with Nginx
# ===============================
FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=builder /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]