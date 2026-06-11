const db = require("../config/db");

// 1. GET ALL BUKU
exports.getAllBuku = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT b.*, r.nama_rak, r.lokasi, k.nama_kategori 
            FROM tb_buku b
            LEFT JOIN tb_rak r ON b.id_rak = r.id_rak
            LEFT JOIN tb_kategori k ON b.id_kategori = k.id_kategori
            ORDER BY b.id_buku DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// 2. GET BUKU BY ID
exports.getBukuById = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM tb_buku WHERE id_buku = ?", [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: "Buku tidak ditemukan" });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. CREATE BUKU
exports.createBuku = async (req, res) => {
    const { 
        id_buku, isbn, judul, pengarang, penerbit, tahun_terbit, 
        jumlah_buku_tersedia, jumlah_buku_dipinjam, id_rak, id_kategori, qr, cover 
    } = req.body;

    try {
        await db.query(`
            INSERT INTO tb_buku 
            (id_buku, isbn, judul, pengarang, penerbit, tahun_terbit, jumlah_buku_tersedia, jumlah_buku_dipinjam, id_rak, id_kategori, qr, cover) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [id_buku, isbn, judul, pengarang, penerbit, tahun_terbit, jumlah_buku_tersedia, jumlah_buku_dipinjam, id_rak, id_kategori, qr, cover]);
        
        res.status(201).json({ success: true, message: "Buku berhasil ditambahkan" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 4. UPDATE BUKU
exports.updateBuku = async (req, res) => {
    const { 
        isbn, judul, pengarang, penerbit, tahun_terbit, 
        jumlah_buku_tersedia, jumlah_buku_dipinjam, id_rak, id_kategori, qr, cover 
    } = req.body;

    try {
        await db.query(`
            UPDATE tb_buku SET 
            isbn=?, judul=?, pengarang=?, penerbit=?, tahun_terbit=?, 
            jumlah_buku_tersedia=?, jumlah_buku_dipinjam=?, id_rak=?, id_kategori=?, qr=?, cover=? 
            WHERE id_buku=?
        `, [isbn, judul, pengarang, penerbit, tahun_terbit, jumlah_buku_tersedia, jumlah_buku_dipinjam, id_rak, id_kategori, qr, cover, req.params.id]);
        
        res.json({ success: true, message: "Buku berhasil diupdate" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 5. DELETE BUKU
exports.deleteBuku = async (req, res) => {
    try {
        await db.query("DELETE FROM tb_buku WHERE id_buku = ?", [req.params.id]);
        res.json({ success: true, message: "Buku berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// OPTIONS FOR DROPDOWN (Digunakan pada form frontend)
exports.getKategoriOptions = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT id_kategori, nama_kategori FROM tb_kategori");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getRakOptions = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT id_rak, nama_rak, lokasi FROM tb_rak");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
