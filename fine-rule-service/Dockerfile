FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Sesuai proposal: Port 5002 [cite: 86, 155]
EXPOSE 5002
CMD ["npm", "start"]