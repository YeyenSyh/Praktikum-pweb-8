# E-Library System - Complete Setup Guide

## 📚 Project Overview

E-Library (Perpustakaan Digital) adalah sistem manajemen perpustakaan modern dengan interface responsif dan authentication berbasis JWT. Sistem ini menggabungkan teknologi React (Vite) di frontend dan Express.js di backend.

---

## 📁 Project Structure

```
perpus-app/
├── backend/                          # Node.js Express Server
│   ├── config/
│   │   └── db.js                    # MySQL Connection Pool
│   ├── controllers/
│   │   ├── authController.js        # Login & Password Management
│   │   ├── dashboardController.js   # Dashboard Metrics
│   │   └── siswaController.js       # Student CRUD
│   ├── middleware/
│   │   └── authMiddleware.js        # JWT Verification
│   ├── routes/
│   │   ├── authRoutes.js            # Auth Endpoints
│   │   ├── dashboardRoutes.js       # Dashboard Endpoints
│   │   └── siswaRoutes.js           # Student Endpoints
│   ├── .env                         # Environment Config
│   ├── server.js                    # Main Server File
│   └── package.json
│
└── frontend/                         # Vite + React Application
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx           # Top Navigation Bar
    │   │   ├── Navbar.css
    │   │   ├── Sidebar.jsx          # Left Sidebar Menu
    │   │   ├── Sidebar.css
    │   │   ├── Layout.jsx           # Main Layout Wrapper
    │   │   └── Layout.css
    │   ├── pages/
    │   │   ├── Login.jsx            # Login Page
    │   │   ├── Login.css
    │   │   ├── Dashboard.jsx        # Dashboard Page
    │   │   ├── dashboard.css
    │   │   ├── Siswa.jsx            # Student Management
    │   │   └── siswa.css (via bootstrap)
    │   ├── services/
    │   │   └── authService.js       # API Service Layer
    │   ├── App.jsx                  # Main App Component
    │   ├── App.css
    │   ├── main.jsx                 # Entry Point
    │   └── index.css                # Global Styles
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v24.12.0+
- MySQL Server running on localhost:3306
- npm v11.6.2+

### Backend Setup

**1. Navigate to Backend Directory:**
```bash
cd backend
```

**2. Environment Configuration (Already Done):**
File: `backend/.env`
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=dbperpus
JWT_SECRET=perpus_rahasia_2026
```

**3. Install Dependencies:**
```bash
npm install
```

**4. Start Backend Server:**
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server runs on `http://localhost:5000`

### Frontend Setup

**1. Navigate to Frontend Directory:**
```bash
cd frontend
```

**2. Install Dependencies:**
```bash
npm install
```

**3. Start Development Server:**
```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

---

## 🗄️ Database Setup

### Create Database

```sql
CREATE DATABASE dbperpus CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dbperpus;
```

### Create Tables

```sql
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
```

### Insert Test Admin User

```sql
-- Password: admin123 (hashed with bcrypt)
INSERT INTO tb_admin (username, password, nama, role) VALUES 
('admin', '$2b$10$YourHashedPasswordHere', 'Administrator', 'admin');
```

To generate a bcrypt hash, use Node.js:
```bash
node -e "console.log(require('bcrypt').hashSync('admin123', 10))"
```

---

## 🔐 Authentication Flow

### Login Process
1. User enters username and password
2. Frontend sends credentials to `/api/auth/login`
3. Backend verifies password using bcrypt
4. On success, JWT token generated and returned
5. Frontend stores token in localStorage
6. All subsequent requests include token in Authorization header

### Protected Routes
All API endpoints except `/api/auth/login` require JWT token:

```javascript
// Request Header
Authorization: Bearer <your_jwt_token>
```

### Token Validation
JWT middleware validates token on every request and returns 401 if invalid.

---

## 📡 API Endpoints

### Authentication
- **POST** `/api/auth/login` - User login
  - Body: `{ username, password }`
  - Returns: `{ success: true, token, user }`

### Dashboard
- **GET** `/api/dashboard` - Get dashboard metrics
  - Requires: JWT token
  - Returns: `{ statistik, grafikPeminjaman, grafikKategori, topBuku, transaksiTerakhir, siswaAktif, dendaBelumBayar }`

### Students (Siswa)
- **GET** `/api/siswa` - Get all students
- **GET** `/api/siswa/:id` - Get student by ID
- **POST** `/api/siswa` - Create new student
- **PUT** `/api/siswa/:id` - Update student
- **DELETE** `/api/siswa/:id` - Delete student

All student endpoints require JWT token.

---

## 🎨 Frontend Components

### Pages
- **Login** - Authentication page with glassmorphism design
- **Dashboard** - System statistics and metrics overview
- **Siswa** - Student management CRUD interface

### Components
- **Layout** - Main layout wrapper with sidebar and navbar
- **Navbar** - Top navigation with notifications and profile menu
- **Sidebar** - Left navigation menu with active state management

### Styling
- **Bootstrap 5** - Component framework
- **React Icons** - Icon library
- **Custom CSS** - Layout and page-specific styles
- **Responsive Design** - Mobile-first approach

---

## 🔧 Development

### Adding New Features

**Backend:**
1. Create controller in `controllers/`
2. Add routes in `routes/`
3. Register routes in `server.js`

**Frontend:**
1. Create page/component in `pages/` or `components/`
2. Add service method in `services/authService.js` if API call needed
3. Import and add route in `App.jsx`

### Code Style
- Use functional components in React
- Use async/await for API calls
- Use consistent naming conventions
- Add comments for complex logic

---

## 🐛 Troubleshooting

### Port 5000 Already in Use
```bash
# Windows - Find process
netstat -ano | findstr :5000

# Kill process
taskkill /PID <PID> /F
```

### Database Connection Error
- Verify MySQL is running
- Check credentials in `.env`
- Ensure database exists: `dbperpus`
- Verify tables are created

### CORS Error
- Backend CORS is enabled for all origins
- Check frontend URL matches API base URL
- Verify token format in headers

### Page Not Loading
- Check browser console for errors
- Verify token is valid in localStorage
- Check backend logs for API errors
- Ensure all dependencies are installed

---

## 📦 Installed Packages

### Backend
```json
{
  "express": "^5.2.1",
  "mysql2": "^3.22.5",
  "bcrypt": "^6.0.0",
  "jsonwebtoken": "^9.0.3",
  "cors": "^2.8.6",
  "dotenv": "^17.4.2",
  "nodemon": "^3.1.14"
}
```

### Frontend
```json
{
  "react": "^19.2.6",
  "react-dom": "^19.2.6",
  "react-router-dom": "latest",
  "axios": "^1.17.0",
  "bootstrap": "^5.3.8",
  "react-bootstrap": "^2.10.10",
  "react-icons": "^5.6.0",
  "react-data-table-component": "^8.3.0",
  "vite": "^8.0.12"
}
```

---

## 📚 Learn More

- [React Documentation](https://react.dev)
- [Vite Guide](https://vite.dev)
- [Express.js Guide](https://expressjs.com)
- [Bootstrap Documentation](https://getbootstrap.com/docs)
- [MySQL Documentation](https://dev.mysql.com/doc)

---

## 📄 License

ISC

---

## 🤝 Support

For issues or questions, check the troubleshooting section or review console logs for detailed error messages.

**Version:** 1.0.0  
**Last Updated:** 2026-06-11
