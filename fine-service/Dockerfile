# Menggunakan Alpine Linux agar image ringan (skor tambahan di standar deployment)
FROM node:18-alpine

# Set folder kerja di dalam container
WORKDIR /app

# Hanya copy file package dahulu untuk efisiensi caching saat build
COPY package*.json ./

# Install dependencies (gunakan --production jika untuk deployment final)
RUN npm install

# Copy seluruh kode sumber layanan
COPY . .

# Sesuaikan port ini untuk tiap service (contoh: 5001 untuk Fine Service)
EXPOSE 5001

# Jalankan aplikasi
CMD ["npm", "start"]

