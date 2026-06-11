# E-Library System - Perpustakaan Digital

Sistem Informasi Manajemen Perpustakaan Modern built with React (Vite) and Express.js

## 📋 Project Structure

```
perpus-app/
├── backend/              # Node.js Express Server
│   ├── config/          # Database configuration
│   ├── controllers/      # Business logic
│   ├── middleware/       # Authentication middleware
│   ├── routes/          # API routes
│   ├── .env             # Environment variables
│   ├── server.js        # Main server file
│   └── package.json
│
└── frontend/            # React + Vite App
    ├── src/
    │   ├── pages/       # Page components
    │   ├── services/    # API services
    │   ├── App.jsx      # Main app component
    │   └── main.jsx     # Entry point
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 🚀 Quick Start

### Prerequisites
- Node.js v24.12.0 or higher
- MySQL server running
- npm v11.6.2 or higher

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure `.env` file (already created):
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=dbperpus
JWT_SECRET=perpus_rahasia_2026
```

4. Start the server:
```bash
# Development with auto-reload
npm run dev

# Production
npm start
```

Server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## 📦 Installed Dependencies

### Backend
- **express** - Web framework
- **mysql2** - MySQL database driver
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT authentication
- **cors** - Cross-Origin Resource Sharing
- **dotenv** - Environment variables
- **nodemon** - Auto-restart on file changes (dev)

### Frontend
- **react** - UI framework
- **vite** - Build tool
- **axios** - HTTP client
- **react-router-dom** - Routing
- **react-bootstrap** - Bootstrap components
- **bootstrap** - CSS framework
- **react-icons** - Icon library
- **react-data-table-component** - Data tables

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Dashboard
- `GET /api/dashboard` - Get dashboard metrics

### Students (Siswa)
- `GET /api/siswa` - Get all students
- `GET /api/siswa/:id` - Get student by ID
- `POST /api/siswa` - Create new student
- `PUT /api/siswa/:id` - Update student
- `DELETE /api/siswa/:id` - Delete student

All endpoints require JWT authentication (except login)

## 🗄️ Database Setup

Create the required MySQL tables. Example:

```sql
-- Admin table
CREATE TABLE tb_admin (
    id_admin INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nama VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students table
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

-- Books table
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

-- Categories table
CREATE TABLE tb_kategori (
    id_kategori INT PRIMARY KEY AUTO_INCREMENT,
    nama_kategori VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions table
CREATE TABLE tb_transaksi (
    id_transaksi INT PRIMARY KEY AUTO_INCREMENT,
    id_siswa INT NOT NULL,
    tanggal_pinjam DATE NOT NULL,
    tgl_kembali DATE,
    status VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_siswa) REFERENCES tb_siswa(id_siswa)
);

-- Transaction details table
CREATE TABLE tb_detail_transaksi (
    id_detail INT PRIMARY KEY AUTO_INCREMENT,
    id_transaksi INT NOT NULL,
    id_buku INT NOT NULL,
    jumlah INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_transaksi) REFERENCES tb_transaksi(id_transaksi),
    FOREIGN KEY (id_buku) REFERENCES tb_buku(id_buku)
);

-- Fines table
CREATE TABLE tb_denda (
    id_denda INT PRIMARY KEY AUTO_INCREMENT,
    id_transaksi INT NOT NULL,
    jumlah_denda DECIMAL(10, 2),
    status_bayar CHAR(1) DEFAULT 'B',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_transaksi) REFERENCES tb_transaksi(id_transaksi)
);
```

## 🔐 Authentication

The application uses JWT (JSON Web Token) for authentication:

1. User logs in with username and password
2. Backend validates credentials and returns JWT token
3. Token is stored in localStorage
4. All API requests include token in Authorization header: `Bearer {token}`
5. Middleware validates token before allowing access

## 📝 Development Notes

### Adding New Features

1. **Backend**: Add controller → Add routes → Update server.js
2. **Frontend**: Create component → Add API service → Integrate in page

### Code Structure

- Controllers handle business logic
- Routes define API endpoints
- Middleware handles cross-cutting concerns (auth)
- Services handle API calls from frontend
- Components are organized by feature

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill process (Windows)
taskkill /PID <PID> /F
```

### Database Connection Error
- Verify MySQL is running
- Check `.env` file credentials
- Ensure `dbperpus` database exists

### CORS Error
- Backend CORS is enabled
- Check if frontend and backend URLs match in services

## 📄 License

ISC

## 👤 Author

E-Library Development Team
