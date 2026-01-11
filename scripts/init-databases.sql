-- =====================================================
-- CREATE DATABASES
-- =====================================================
CREATE DATABASE IF NOT EXISTS fine_db;
CREATE DATABASE IF NOT EXISTS rule_db;
CREATE DATABASE IF NOT EXISTS payment_db;
CREATE DATABASE IF NOT EXISTS report_db;

-- =====================================================
-- FINE DB  (untuk Fine Service)
-- =====================================================
USE fine_db;

CREATE TABLE IF NOT EXISTS fines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  peminjamanId VARCHAR(100) NOT NULL,
  mahasiswa VARCHAR(120) DEFAULT '-',
  nim VARCHAR(50) DEFAULT '-',
  buku VARCHAR(200) DEFAULT '-',
  jumlahDenda INT DEFAULT 0,
  alasan VARCHAR(200),
  status ENUM('UNPAID','PENDING','PAID') DEFAULT 'UNPAID',
  tanggalDibuat DATETIME DEFAULT CURRENT_TIMESTAMP,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_fines_nim ON fines (nim);
CREATE INDEX idx_fines_status ON fines (status);
CREATE UNIQUE INDEX uq_fines_peminjamanId ON fines (peminjamanId);

-- =====================================================
-- RULE DB  (untuk Fine Rule Service)
-- GraphQL field:
-- namaAturan, tarifPerHari, dendaMaksimal, aktif
-- =====================================================
USE rule_db;

CREATE TABLE IF NOT EXISTS rules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  namaAturan VARCHAR(120) NOT NULL,
  tarifPerHari INT NOT NULL,
  dendaMaksimal INT DEFAULT NULL,
  aktif TINYINT(1) NOT NULL DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_rules_aktif ON rules (aktif);
CREATE INDEX idx_rules_createdAt ON rules (createdAt);

-- =====================================================
-- PAYMENT DB  (untuk Fine Payment Service)
-- GraphQL field:
-- fineId, mahasiswa, nim, jumlah, metode, status, referenceCode,
-- receiptCode, receiptText, tanggalBayar
-- =====================================================
USE payment_db;

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fineId VARCHAR(100) NOT NULL,
  mahasiswa VARCHAR(120) DEFAULT '-',
  nim VARCHAR(50) DEFAULT '-',
  jumlah INT NOT NULL,
  metode ENUM('QRIS','TRANSFER_BANK','TUNAI') NOT NULL,
  status ENUM('PENDING','SETTLED','FAILED') NOT NULL DEFAULT 'PENDING',
  referenceCode VARCHAR(120) DEFAULT NULL,
  receiptCode VARCHAR(120) DEFAULT NULL,
  receiptText TEXT DEFAULT NULL,
  tanggalBayar DATETIME DEFAULT CURRENT_TIMESTAMP,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_fineId ON payments (fineId);
CREATE INDEX idx_payments_nim ON payments (nim);
CREATE INDEX idx_payments_status ON payments (status);
CREATE INDEX idx_payments_createdAt ON payments (createdAt);

-- =====================================================
-- REPORT DB (untuk Report Service)
-- minimal dulu
-- =====================================================
USE report_db;

CREATE TABLE IF NOT EXISTS reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reportType VARCHAR(50) NOT NULL,
  period VARCHAR(50) NOT NULL,
  data JSON DEFAULT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reports_type_period ON reports (reportType, period);
