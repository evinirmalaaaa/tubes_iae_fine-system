FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Lakukan build jika menggunakan React/Vite
RUN npm run build
# Frontend biasanya berjalan di port 3000 [cite: 448, 510]
EXPOSE 3000
# Menggunakan serve untuk menjalankan hasil build
RUN npm install -g serve
CMD ["serve", "-s", "dist", "-l", "3000"]