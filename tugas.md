# 📚 DOKUMENTASI LENGKAP - E-LIBRARY SYSTEM

---

## 📋 Daftar Isi

1. [Ringkasan Perubahan](#ringkasan-perubahan)
2. [Backend Controllers](#backend-controllers)
3. [Backend Routes](#backend-routes)
4. [API Endpoints](#api-endpoints)
5. [Database Schema Updates](#database-schema-updates)
6. [Frontend Pages](#frontend-pages)
7. [Business Logic & Rules](#business-logic--rules)
8. [Implementasi Yang Sudah Selesai](#implementasi-yang-sudah-selesai)
9. [TODO - Belum Dikerjakan](#todo---belum-dikerjakan)

---

## 🎯 Ringkasan Perubahan

### Fitur Baru Yang Ditambahkan:

1. **✅ Admin Management (CRUD)**
   - Create/Update/Delete admin users
   - Change password functionality
   - Get profile & update profile

2. **✅ Transaksi Peminjaman & Pengembalian (Complex CRUD)**
   - Scan QR code untuk get info buku
   - Auto-update stok buku saat pinjam/kembali
   - Auto-calculate return date (14 hari)
   - Max 3 buku per siswa
   - Check tunggakan denda
   - Auto-calculate denda untuk keterlambatan (Rp 5000/hari)

3. **✅ Rak & Kategori Management**
   - CRUD untuk rak (shelves)
   - CRUD untuk kategori
   - Dropdown options untuk form buku

4. **✅ Buku Tamu (Guest Book)**
   - Public endpoint untuk guest mengisi form
   - Admin dapat melihat dan manage feedback
   - Statistik kepuasan

### Fitur Yang Belum Dikerjakan:

- [ ] QR Code scanner di frontend
- [ ] Report halaman untuk transaksi
- [ ] Frontend pages untuk semua CRUD
- [ ] Katalog buku untuk general user
- [ ] Update UI di Buku.jsx dengan QR support

---

## 🔧 Backend Controllers

### 1. **adminController.js** 
📁 Location: `/backend/controllers/adminController.js`

**Functions:**
- `getAllAdmin()` - Get semua admin users
- `getAdminById()` - Get admin by ID
- `createAdmin()` - Create new admin (with bcrypt hashing)
- `updateAdmin()` - Update admin data
- `updateAdminPassword()` - Change password dengan verifikasi old password
- `deleteAdmin()` - Delete admin
- `getProfile()` - Get current user profile (dari JWT)
- `updateProfile()` - Update current user profile

**Usage Example:**
```javascript
POST /api/admin
{
  "username": "staff1",
  "password": "password123",
  "nama": "Staf Perpustakaan",
  "role": "staff"
}
```

---

### 2. **transaksiController.js**
📁 Location: `/backend/controllers/transaksiController.js`

**Functions:**

#### a. **getAllTransaksi()** - Get semua peminjaman aktif
```javascript
GET /api/transaksi
Response: [
  {
    id_transaksi: 1,
    id_siswa: 1,
    nama_siswa: "Joni",
    nis: "12345",
    tanggal_pinjam: "2026-06-11",
    tgl_kembali: "2026-06-25",
    status: "pinjam"
  }
]
```

#### b. **getAllPengembalian()** - Get semua pengembalian
```javascript
GET /api/transaksi/pengembalian/list
```

#### c. **scanBuku()** - Scan QR Code untuk get info buku
```javascript
POST /api/transaksi/scan
{
  "qr_code": "9780123456789" // Bisa QR, ISBN, atau ID Buku
}
Response: {
  id_buku: "B001",
  isbn: "9780123456789",
  judul: "JavaScript 101",
  pengarang: "John Doe",
  jumlah_buku_tersedia: 5,
  jumlah_buku_dipinjam: 2
}
```

#### d. **checkSiswaCanBorrow()** - Cek apakah siswa bisa pinjam
```javascript
GET /api/transaksi/check/:id_siswa
Response: {
  bisa_pinjam: true,          // Bisa pinjam atau tidak
  jumlah_pinjam: 1,           // Berapa buku sudah dipinjam
  sisa_kuota: 2,              // Sisa kuota dari 3 buku
  ada_tunggakan: false        // Ada denda yang belum dibayar?
}
```

#### e. **createPeminjaman()** - Buat transaksi peminjaman
**Business Logic:**
- ✅ Cek kuota (max 3 buku)
- ✅ Cek tunggakan denda
- ✅ Auto-calculate return date (14 hari dari hari ini)
- ✅ Update stok buku: `jumlah_buku_tersedia - jumlah`, `jumlah_buku_dipinjam + jumlah`
- ✅ Use transaction untuk atomic operation

```javascript
POST /api/transaksi/peminjaman
{
  "id_siswa": 1,
  "detail_transaksi": [
    { "id_buku": "B001", "jumlah": 1 },
    { "id_buku": "B002", "jumlah": 1 }
  ]
}
Response: {
  success: true,
  id_transaksi: 1,
  message: "Peminjaman berhasil dibuat"
}
```

#### f. **createPengembalian()** - Buat transaksi pengembalian
**Business Logic:**
- ✅ Update stok buku: `jumlah_buku_tersedia + jumlah`, `jumlah_buku_dipinjam - jumlah`
- ✅ Auto-calculate denda jika terlambat
- ✅ Denda = (hari_terlambat × Rp 5000)
- ✅ Status transaksi update ke "kembali"

```javascript
POST /api/transaksi/pengembalian
{
  "id_transaksi": 1,
  "detail_pengembalian": [
    { "id_buku": "B001", "jumlah": 1 }
  ]
}
```

#### g. **getDendaSiswa()** - Get denda siswa
```javascript
GET /api/transaksi/denda/:id_siswa
Response: {
  denda: [
    {
      id_denda: 1,
      id_transaksi: 1,
      jumlah_denda: 50000,
      status_bayar: "B",  // B=Belum, L=Lunas
      tanggal_pinjam: "2026-06-11",
      tgl_kembali: "2026-06-25"
    }
  ],
  total_denda: 50000
}
```

#### h. **bayarDenda()** - Bayar denda
```javascript
PUT /api/transaksi/denda/:id_denda
Response: {
  success: true,
  message: "Denda berhasil dibayar"
}
```

---

### 3. **bukuTamuController.js**
📁 Location: `/backend/controllers/bukuTamuController.js`

**Functions:**
- `getAllBukuTamu()` - Admin view semua feedback
- `getBukuTamuById()` - Get detail feedback
- `createBukuTamu()` - **PUBLIC** - Umum isi form (no auth)
- `updateBukuTamu()` - Admin update feedback
- `deleteBukuTamu()` - Admin delete feedback
- `getStatistikKepuasan()` - Get satisfaction stats

**Usage Example:**
```javascript
// PUBLIC - Umum bisa isi
POST /api/buku-tamu
{
  "nama": "Joni Wijaya",
  "email": "joni@example.com",
  "nomor_telp": "08123456789",
  "pesan": "Sistem ini sangat membantu!",
  "kepuasan": 5  // 1-5 scale
}

// Admin view stats
GET /api/buku-tamu/stats/kepuasan
Response: {
  total: 50,
  rata_rata_kepuasan: 4.2,
  puas: 40,
  netral: 8,
  tidak_puas: 2
}
```

---

## 📡 Backend Routes

### File-file Route Baru:

1. **adminRoutes.js** - `/api/admin`
```javascript
GET    /api/admin
GET    /api/admin/:id
POST   /api/admin
PUT    /api/admin/:id
PUT    /api/admin/password/:id_admin
DELETE /api/admin/:id
GET    /api/admin/profile/me           // Current user
PUT    /api/admin/profile/update       // Update profile
```

2. **transaksiRoutes.js** - `/api/transaksi`
```javascript
GET    /api/transaksi                   // Get peminjaman aktif
GET    /api/transaksi/pengembalian/list // Get pengembalian
GET    /api/transaksi/:id               // Detail with items
POST   /api/transaksi/scan              // Scan QR/ISBN
GET    /api/transaksi/check/:id_siswa   // Check bisa pinjam
POST   /api/transaksi/peminjaman        // Create pinjam
POST   /api/transaksi/pengembalian      // Create kembali
GET    /api/transaksi/denda/:id_siswa   // Get denda
PUT    /api/transaksi/denda/:id_denda   // Bayar denda
```

3. **bukuTamuRoutes.js** - `/api/buku-tamu`
```javascript
POST   /api/buku-tamu                   // PUBLIC - Create
GET    /api/buku-tamu                   // Admin only
GET    /api/buku-tamu/:id               // Admin only
PUT    /api/buku-tamu/:id               // Admin only
DELETE /api/buku-tamu/:id               // Admin only
GET    /api/buku-tamu/stats/kepuasan    // Admin only
```

---

## 📊 Database Schema Updates

### Tabel Baru: `tb_buku_tamu`
```sql
CREATE TABLE tb_buku_tamu (
    id_buku_tamu INT PRIMARY KEY AUTO_INCREMENT,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    nomor_telp VARCHAR(15),
    pesan TEXT NOT NULL,
    kepuasan INT DEFAULT 3,  -- 1-5 scale
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Tabel Existing yang Perlu Update:
- `tb_detail_transaksi` - Tambah kolom `status_pengembalian` (untuk track pengembalian per item)
- `tb_transaksi` - Sudah support `status = 'pinjam'` atau `'kembali'`
- `tb_denda` - Sudah support `status_bayar = 'B' (Belum) / 'L' (Lunas)`

---

## 📱 API Endpoints Summary

### Authentication
```
POST /api/auth/login
```

### Dashboard
```
GET /api/dashboard
```

### Siswa Management
```
GET    /api/siswa
GET    /api/siswa/:id
POST   /api/siswa
PUT    /api/siswa/:id
DELETE /api/siswa/:id
```

### Buku Management
```
GET    /api/buku
GET    /api/buku/:id
GET    /api/buku/options/kategori
GET    /api/buku/options/rak
POST   /api/buku
PUT    /api/buku/:id
DELETE /api/buku/:id
```

### Rak & Kategori
```
GET    /api/rak
POST   /api/rak
PUT    /api/rak/:id
DELETE /api/rak/:id

GET    /api/kategori
POST   /api/kategori
PUT    /api/kategori/:id
DELETE /api/kategori/:id
```

### Admin Management
```
GET    /api/admin
POST   /api/admin
PUT    /api/admin/:id
PUT    /api/admin/password/:id_admin
DELETE /api/admin/:id
GET    /api/admin/profile/me
PUT    /api/admin/profile/update
```

### Transaksi (Peminjaman & Pengembalian)
```
GET    /api/transaksi
POST   /api/transaksi/scan
GET    /api/transaksi/check/:id_siswa
POST   /api/transaksi/peminjaman
POST   /api/transaksi/pengembalian
GET    /api/transaksi/denda/:id_siswa
PUT    /api/transaksi/denda/:id_denda
```

### Buku Tamu (Guest Book)
```
POST   /api/buku-tamu                   (PUBLIC)
GET    /api/buku-tamu                   (ADMIN)
GET    /api/buku-tamu/stats/kepuasan    (ADMIN)
```

---

## 💼 Business Logic & Rules

### 1. Peminjaman Buku

**Aturan:**
- ✅ Max 3 buku per siswa
- ✅ Tidak boleh pinjam jika ada tunggakan denda
- ✅ Return date otomatis = hari ini + 14 hari
- ✅ Stok buku otomatis update:
  - `jumlah_buku_tersedia` berkurang 1
  - `jumlah_buku_dipinjam` bertambah 1

**Flow:**
1. Admin input NIS/ID siswa
2. Sistem cek kuota & tunggakan via `GET /api/transaksi/check/:id_siswa`
3. Admin scan QR buku atau input manual via `POST /api/transaksi/scan`
4. Admin confirm peminjaman via `POST /api/transaksi/peminjaman`
5. Stok otomatis update (transaction-based untuk konsistensi)

---

### 2. Pengembalian Buku

**Aturan:**
- ✅ Stok buku otomatis update:
  - `jumlah_buku_tersedia` bertambah 1
  - `jumlah_buku_dipinjam` berkurang 1
- ✅ Auto-calculate denda jika terlambat
- ✅ Denda = (hari_terlambat × Rp 5000)

**Flow:**
1. Admin scan QR buku atau input manual
2. Sistem tampilkan info peminjaman
3. Admin confirm pengembalian via `POST /api/transaksi/pengembalian`
4. Jika terlambat, otomatis buat record denda
5. Stok otomatis update

---

### 3. Manajemen Denda

**Status Denda:**
- `B` = Belum Bayar
- `L` = Lunas

**Aturan:**
- Siswa tidak bisa pinjam jika ada denda yang belum dibayar
- Admin dapat mengubah status via `PUT /api/transaksi/denda/:id_denda`

---

## ✅ Implementasi Yang Sudah Selesai

1. ✅ **Admin Controller & Routes** - Full CRUD + password change
2. ✅ **Transaksi Controller** - Complex business logic
   - Scan QR code
   - Check kuota & tunggakan
   - Create peminjaman dengan auto-update stok
   - Create pengembalian dengan auto-denda
3. ✅ **Buku Tamu Controller & Routes** - Public form + admin management
4. ✅ **Server.js** - All routes registered
5. ✅ **Buku Controller** - Updated dengan dropdown options endpoints

---

## 📝 TODO - Belum Dikerjakan

### Frontend Pages
- [ ] **Admin.jsx** - CRUD admin users
- [ ] **Transaksi.jsx** - Peminjaman & pengembalian interface
- [ ] **Report.jsx** - Report transaksi
- [ ] **Profile.jsx** - User profile & change password
- [ ] **BukuTamu.jsx** - Admin view feedback
- [ ] **KatalogPublic.jsx** - General user katalog buku
- [ ] **FeedbackForm.jsx** - Public guest book form

### Features
- [ ] QR Code scanner library integration (jsQR atau html5-qrcode)
- [ ] PDF report generation (untuk export transaksi)
- [ ] Chart/graph untuk statistik kepuasan
- [ ] Email notification (opsional)
- [ ] SMS reminder untuk keterlambatan (opsional)

### Updates
- [ ] Update App.jsx dengan routes baru
- [ ] Update Sidebar.jsx dengan menu baru
- [ ] Update apiClient.js dengan service baru
- [ ] Add role-based access control (admin vs general user)
- [ ] Create separate login page untuk general user

### Database
- [ ] Execute SQL untuk create `tb_buku_tamu`
- [ ] Add column `status_pengembalian` ke `tb_detail_transaksi`
- [ ] Insert test data

---

## 🚀 Cara Menggunakan API

### 1. Peminjaman Buku

```bash
# Step 1: Check siswa bisa pinjam
curl -X GET "http://localhost:5000/api/transaksi/check/1" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Step 2: Scan QR code buku
curl -X POST "http://localhost:5000/api/transaksi/scan" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"qr_code": "9780123456789"}'

# Step 3: Create peminjaman
curl -X POST "http://localhost:5000/api/transaksi/peminjaman" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "id_siswa": 1,
    "detail_transaksi": [
      {"id_buku": "B001", "jumlah": 1}
    ]
  }'
```

### 2. Pengembalian Buku

```bash
curl -X POST "http://localhost:5000/api/transaksi/pengembalian" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "id_transaksi": 1,
    "detail_pengembalian": [
      {"id_buku": "B001", "jumlah": 1}
    ]
  }'
```

### 3. Cek Denda

```bash
curl -X GET "http://localhost:5000/api/transaksi/denda/1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Submit Feedback (PUBLIC)

```bash
curl -X POST "http://localhost:5000/api/buku-tamu" \
  -H "Content-Type: application/json" \
  -d '{
    "nama": "Joni",
    "email": "joni@example.com",
    "pesan": "Sistem bagus!",
    "kepuasan": 5
  }'
```

---

## 📞 Kontak & Support

Dokumentasi ini dibuat pada: **11 Juni 2026**
Last Updated: **11 Juni 2026**

---

