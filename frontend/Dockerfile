# Use Node.js LTS image
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Set the backend URL for Vite proxy
# This can be overridden at runtime: docker run -e VITE_BACKEND_URL=http://backend:8000
ARG VITE_BACKEND_URL=http://host.docker.internal:8000
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL

# Expose the port Vite uses
EXPOSE 5173

# Run development server (accessible from outside container)
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
