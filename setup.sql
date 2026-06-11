-- Create Database
CREATE DATABASE IF NOT EXISTS dbperpus CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dbperpus;

-- Admin Users Table
CREATE TABLE tb_admin (
    id_admin INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nama VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students Table
CREATE TABLE tb_siswa (
    id_siswa INT PRIMARY KEY AUTO_INCREMENT,
    nis VARCHAR(20) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    jenis_kelamin CHAR(1) NOT NULL,
    kelas VARCHAR(10) NOT NULL,
    alamat TEXT,
    no_telp VARCHAR(15),
    status CHAR(1) DEFAULT 'A',
    foto VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Books Table
CREATE TABLE tb_buku (
    id_buku INT PRIMARY KEY AUTO_INCREMENT,
    judul VARCHAR(200) NOT NULL,
    pengarang VARCHAR(100),
    penerbit VARCHAR(100),
    isbn VARCHAR(20) UNIQUE,
    id_kategori INT,
    jumlah_buku_tersedia INT DEFAULT 0,
    jumlah_buku_dipinjam INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE tb_kategori (
    id_kategori INT PRIMARY KEY AUTO_INCREMENT,
    nama_kategori VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions Table
CREATE TABLE tb_transaksi (
    id_transaksi INT PRIMARY KEY AUTO_INCREMENT,
    id_siswa INT NOT NULL,
    tanggal_pinjam DATE NOT NULL,
    tgl_kembali DATE,
    status VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_siswa) REFERENCES tb_siswa(id_siswa)
);

-- Transaction Details Table
CREATE TABLE tb_detail_transaksi (
    id_detail INT PRIMARY KEY AUTO_INCREMENT,
    id_transaksi INT NOT NULL,
    id_buku INT NOT NULL,
    jumlah INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_transaksi) REFERENCES tb_transaksi(id_transaksi),
    FOREIGN KEY (id_buku) REFERENCES tb_buku(id_buku)
);

-- Fines Table
CREATE TABLE tb_denda (
    id_denda INT PRIMARY KEY AUTO_INCREMENT,
    id_transaksi INT NOT NULL,
    jumlah_denda DECIMAL(10, 2),
    status_bayar CHAR(1) DEFAULT 'B',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_transaksi) REFERENCES tb_transaksi(id_transaksi)
);

-- Insert Test Admin User
-- Username: admin
-- Password: admin123
INSERT INTO tb_admin (username, password, nama, role) VALUES 
('admin', '$2b$10$V5bZUVXWbPppKk2r2gh/HOnkxBV9Es9FyD2iXoz5GvMzEqNliAgDi', 'Administrator', 'admin');
