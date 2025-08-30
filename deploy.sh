#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Exit on any error
set -e

print_status "Starting NestJS deployment..."

# Git pull
print_status "Pulling latest changes from repository..."
if git pull; then
    print_status "Git pull successful"
else
    print_error "Git pull failed"
    exit 1
fi

# Build
print_status "Building NestJS application..."
if npm run build; then
    print_status "Build successful"
else
    print_error "Build failed"
    exit 1
fi

# Restart PM2
print_status "Restarting PM2 process 12..."
if pm2 restart 135; then
    print_status "PM2 restart successful"
else
    print_error "PM2 restart failed"
    exit 1
fi

# Show logs (this will run continuously, so you might want to limit it)
print_status "Showing PM2 logs for process 12..."
print_warning "Press Ctrl+C to stop viewing logs"
pm2 logs 135 --lines 20
