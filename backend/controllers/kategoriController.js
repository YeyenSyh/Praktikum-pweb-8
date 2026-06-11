const db = require("../config/db");

// GET ALL KATEGORI
exports.getAllKategori = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM tb_kategori ORDER BY id_kategori DESC");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET KATEGORI BY ID
exports.getKategoriById = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM tb_kategori WHERE id_kategori = ?", [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: "Kategori tidak ditemukan" });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE KATEGORI
exports.createKategori = async (req, res) => {
    const { nama_kategori } = req.body;
    try {
        await db.query("INSERT INTO tb_kategori (nama_kategori) VALUES (?)", [nama_kategori]);
        res.status(201).json({ success: true, message: "Kategori berhasil ditambahkan" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE KATEGORI
exports.updateKategori = async (req, res) => {
    const { nama_kategori } = req.body;
    try {
        await db.query("UPDATE tb_kategori SET nama_kategori = ? WHERE id_kategori = ?", [nama_kategori, req.params.id]);
        res.json({ success: true, message: "Kategori berhasil diupdate" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE KATEGORI
exports.deleteKategori = async (req, res) => {
    try {
        await db.query("DELETE FROM tb_kategori WHERE id_kategori = ?", [req.params.id]);
        res.json({ success: true, message: "Kategori berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
