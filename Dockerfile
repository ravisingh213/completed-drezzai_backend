# Use Node.js as base image
FROM node:23

# Set working directory
WORKDIR /app

# Copy package.json and install dependencies
COPY package.json package-lock.json ./
RUN npm install

# Copy the rest of the app
COPY . .

# Set environment variables
ENV PORT=5000
ENV MONGO_URI=
ENV JWT_SECRET=
ENV TWILIO_ACCOUNT_SID=
ENV TWILIO_AUTH_TOKEN=
ENV TWILIO_PHONE_NUMBER=

# Expose the application port
EXPOSE 5000

# Start the application
CMD ["node", "server.js"]
