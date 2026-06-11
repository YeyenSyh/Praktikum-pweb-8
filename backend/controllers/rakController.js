const db = require("../config/db");

exports.getAllRak = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM tb_rak ORDER BY id_rak DESC");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET RAK BY ID
exports.getRakById = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM tb_rak WHERE id_rak = ?", [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: "Data rak tidak ditemukan" });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE RAK
exports.createRak = async (req, res) => {
    const { nama_rak, lokasi } = req.body;
    try {
        await db.query("INSERT INTO tb_rak (nama_rak, lokasi) VALUES (?, ?)", [nama_rak, lokasi]);
        res.status(201).json({ success: true, message: "Rak berhasil ditambahkan" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE RAK
exports.updateRak = async (req, res) => {
    const { nama_rak, lokasi } = req.body;
    try {
        await db.query("UPDATE tb_rak SET nama_rak = ?, lokasi = ? WHERE id_rak = ?", [nama_rak, lokasi, req.params.id]);
        res.json({ success: true, message: "Rak berhasil diupdate" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE RAK
exports.deleteRak = async (req, res) => {
    try {
        await db.query("DELETE FROM tb_rak WHERE id_rak = ?", [req.params.id]);
        res.json({ success: true, message: "Rak berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
