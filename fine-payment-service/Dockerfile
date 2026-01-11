FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Sesuai proposal: Port 5003 [cite: 93, 202]
EXPOSE 5003
CMD ["npm", "start"]