const db = require("../config/db");

// GET ALL BUKU TAMU
exports.getAllBukuTamu = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM tb_buku_tamu ORDER BY id_buku_tamu DESC");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET BUKU TAMU BY ID
exports.getBukuTamuById = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM tb_buku_tamu WHERE id_buku_tamu = ?", [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: "Buku tamu tidak ditemukan" });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE BUKU TAMU (Public endpoint - no auth needed)
exports.createBukuTamu = async (req, res) => {
    const { nama, email, nomor_telp, pesan, kepuasan } = req.body;
    try {
        // Simple validation
        if (!nama || !email || !pesan) {
            return res.status(400).json({ message: "Nama, email, dan pesan harus diisi" });
        }

        await db.query(
            "INSERT INTO tb_buku_tamu (nama, email, nomor_telp, pesan, kepuasan) VALUES (?, ?, ?, ?, ?)",
            [nama, email, nomor_telp || null, pesan, kepuasan || 3]
        );
        
        res.status(201).json({ success: true, message: "Terima kasih atas masukan Anda!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE BUKU TAMU (Only admin)
exports.updateBukuTamu = async (req, res) => {
    const { nama, email, nomor_telp, pesan, kepuasan, status } = req.body;
    try {
        await db.query(
            "UPDATE tb_buku_tamu SET nama=?, email=?, nomor_telp=?, pesan=?, kepuasan=?, status=? WHERE id_buku_tamu=?",
            [nama, email, nomor_telp, pesan, kepuasan, status, req.params.id]
        );
        res.json({ success: true, message: "Buku tamu berhasil diupdate" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE BUKU TAMU (Only admin)
exports.deleteBukuTamu = async (req, res) => {
    try {
        await db.query("DELETE FROM tb_buku_tamu WHERE id_buku_tamu = ?", [req.params.id]);
        res.json({ success: true, message: "Buku tamu berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET STATISTIK KEPUASAN
exports.getStatistikKepuasan = async (req, res) => {
    try {
        const [stats] = await db.query(`
            SELECT 
                COUNT(*) as total,
                AVG(kepuasan) as rata_rata_kepuasan,
                SUM(CASE WHEN kepuasan >= 4 THEN 1 ELSE 0 END) as puas,
                SUM(CASE WHEN kepuasan = 3 THEN 1 ELSE 0 END) as netral,
                SUM(CASE WHEN kepuasan < 3 THEN 1 ELSE 0 END) as tidak_puas
            FROM tb_buku_tamu
        `);
        res.json(stats[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
