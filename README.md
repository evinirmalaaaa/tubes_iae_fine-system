# 📚 Fine System – Enterprise Library Management (Microservices)

**Fine System** adalah sistem pengelolaan denda perpustakaan berbasis **microservices** yang dikembangkan menggunakan **Node.js, GraphQL (Apollo Server), dan MySQL**.  
Sistem ini menangani perhitungan, pembayaran, dan pelaporan denda keterlambatan peminjaman buku serta terintegrasi **real-time** dengan *Library System partner* melalui **GraphQL Gateway dan Ngrok**.

Project ini dikembangkan sebagai bagian dari **Tugas Besar / Proyek Implementasi Arsitektur Enterprise**.

---

## 📋 Daftar Isi
- Arsitektur Sistem
- Teknologi yang Digunakan
- Struktur Folder
- Database per Service Pattern
- Persyaratan
- Instalasi dan Setup
- Menjalankan Aplikasi
- Mekanisme Integrasi Partner
- API Documentation
- Testing
- Troubleshooting
- Catatan Penting
- Tim Pengembang

---

## 🏗️ Arsitektur Sistem
Fine System menerapkan **arsitektur microservices murni** dengan prinsip:

- Separation of Concerns  
- Database per Service Pattern  
- Consumer-based Integration  
- Graceful Degradation  

Setiap service:
- Berdiri independen
- Memiliki database sendiri
- Berkomunikasi melalui GraphQL

### Microservices yang Digunakan

#### 1️⃣ Fine Service (Port 5001) ⭐
Service utama yang bertanggung jawab atas:
- Perhitungan total denda keterlambatan
- Orkestrasi integrasi ke Library System partner
- Sinkronisasi data peminjaman, mahasiswa, dan buku

#### 2️⃣ Fine Rule Service (Port 5002)
- Mengelola aturan dan tarif denda
- Menyediakan konfigurasi denda per hari secara dinamis

#### 3️⃣ Fine Payment Service (Port 5003)
- Mengelola pembayaran denda
- Menyimpan status pembayaran (UNPAID / PAID)

#### 4️⃣ Report Service (Port 5004)
- Agregasi data lintas service
- Menyediakan laporan keuangan dan analitik

---

## 🛠️ Teknologi yang Digunakan
- **Runtime**: Node.js 18.x  
- **API**: GraphQL (Apollo Server v3)  
- **Database**: MySQL 8.0  
- **Communication**: Axios (HTTP request antar service)  
- **Containerization**: Docker & Docker Compose  
- **Integration Tunnel**: Ngrok  
- **Frontend**: React.js (Vite)  

---

💾 Database per Service Pattern

Setiap service memiliki database sendiri (Database per Service Pattern):

Service	Database
Fine Service	fine_db
Fine Rule Service	rule_db
Fine Payment Service	payment_db
Report Service	report_db

Keuntungan:

✅ Isolasi data

✅ Independent deployment

✅ Mudah dikembangkan

✅ Fault tolerant

📦 Persyaratan

Node.js 18.x+

Docker & Docker Compose

MySQL 8.0 (opsional jika menggunakan Docker)

Akun Ngrok (Free)

Git

🚀 Instalasi dan Setup
1️⃣ Clone Repository
git clone https://github.com/evinirmalaaaa/tubes_iae_fine-system.git
cd fine_system_tubes
2️⃣ Setup Environment Variables

Buat file .env:

DB_USER=root
DB_PASSWORD=root


BORROWING_SERVICE_URL=https://xxxx.ngrok-free.app/graphql
MEMBER_SERVICE_URL=https://xxxx.ngrok-free.app/graphql
BOOK_SERVICE_URL=https://xxxx.ngrok-free.app/graphql

⚠️ Catatan:
Link Ngrok gratis akan berubah setiap kali partner melakukan restart.

▶️ Menjalankan Aplikasi (Docker – Recommended)
docker-compose down -v
docker-compose up --build -d

Service aktif:

Fine Service → http://localhost:5001/graphql

Fine Rule Service → http://localhost:5002/graphql

Fine Payment Service → http://localhost:5003/graphql

Report Service → http://localhost:5004/graphql

🔗 Mekanisme Integrasi Partner

Fine System berperan sebagai Consumer dari Library System (Partner).

Alur Integrasi

User memasukkan peminjamanId

Fine Service memanggil Gateway partner melalui Ngrok

Mengambil data dari:

Member Service → Nama mahasiswa

Book Service → Judul buku

Jika partner offline, sistem menggunakan fallback data

Denda tetap diproses dengan label "Teridentifikasi"

📚 API Documentation
Endpoint
http://localhost:5001/graphql
Create Fine
mutation {
  createFine(peminjamanId: "BOR-CFEEC068") {
    id
    mahasiswa
    buku
    jumlahDenda
  }
}
Check Partner Connection
query {
  checkPartnerConnection(memberId: "MEM07")
}
🧪 Testing
Health Check
curl http://localhost:5001/health
curl http://localhost:5004/health
GraphQL Testing

GraphQL Playground

Postman / Insomnia

🔧 Troubleshooting
Data mahasiswa masih "Teridentifikasi"

Cek link Ngrok di .env

Pastikan Gateway partner aktif

Database error
docker-compose down -v
docker logs fine-db
Port already in use

Matikan Node.js lokal

Atau ubah port di docker-compose.yml

📝 Catatan Penting

Database dibuat otomatis saat service pertama dijalankan

Sistem mendukung graceful degradation

Cocok untuk implementasi enterprise microservices

👥 Tim Pengembang
Nama	Role	Fokus Layanan
Evi Nirmalasari	Fine Calculation Engineer	Fine Service
Meisya Ayu Sashi P.	Rule Management Specialist	Fine Rule Service
Fikri Surya Prayoga	Payment Engineer	Fine Payment Service
Fajriani Rahmanisa	Analytics & Reporting Specialist	Report Service

## 📁 Struktur Folder
Struktur repository `fine_system_tubes`:
```text
fine_system_tubes/
├── fine-service/
│   ├── services/
│   │   ├── fineCalculationService.js
│   │   ├── libraryService.js
│   │   ├── memberService.js
│   │   └── paymentService.js
│   ├── src/
│   │   ├── graphql/
│   │   │   ├── resolvers.js
│   │   │   └── typeDefs.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── models/
│   │   │   └── Fine.js
│   │   ├── apolloFine.js
│   │   ├── db.js
│   │   └── index.js
│   ├── .env
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
│
├── report-service/
│   ├── src/
│   │   ├── graphql/
│   │   │   ├── resolvers.js
│   │   │   └── typeDefs.js
│   │   ├── models/
│   │   │   └── Report.js
│   │   ├── db.js
│   │   └── index.js
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   └── src/
│
├── scripts/
│   └── init-databases.sql
│
├── .env
├── .gitignore
├── docker-compose.yml
├── package.json
└── README.md
