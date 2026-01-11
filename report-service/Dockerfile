FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Sesuai proposal: Port 5004 [cite: 100, 247]
EXPOSE 5004
CMD ["npm", "start"]