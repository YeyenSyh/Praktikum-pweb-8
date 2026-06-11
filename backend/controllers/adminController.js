const db = require("../config/db");
const bcrypt = require("bcrypt");

// GET ALL ADMIN
exports.getAllAdmin = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT id_admin, username, nama, role, created_at FROM tb_admin ORDER BY id_admin DESC");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET ADMIN BY ID
exports.getAdminById = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT id_admin, username, nama, role FROM tb_admin WHERE id_admin = ?", [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: "Admin tidak ditemukan" });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE ADMIN
exports.createAdmin = async (req, res) => {
    const { username, password, nama, role } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query("INSERT INTO tb_admin (username, password, nama, role) VALUES (?, ?, ?, ?)", 
            [username, hashedPassword, nama, role]);
        res.status(201).json({ success: true, message: "Admin berhasil ditambahkan" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE ADMIN
exports.updateAdmin = async (req, res) => {
    const { username, nama, role } = req.body;
    try {
        await db.query("UPDATE tb_admin SET username=?, nama=?, role=? WHERE id_admin=?", 
            [username, nama, role, req.params.id]);
        res.json({ success: true, message: "Admin berhasil diupdate" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE ADMIN PASSWORD
exports.updateAdminPassword = async (req, res) => {
    const { id_admin } = req.params;
    const { old_password, new_password, confirm_password } = req.body;
    
    try {
        if (new_password !== confirm_password) {
            return res.status(400).json({ message: "Password baru tidak cocok" });
        }

        const [rows] = await db.query("SELECT password FROM tb_admin WHERE id_admin = ?", [id_admin]);
        if (rows.length === 0) return res.status(404).json({ message: "Admin tidak ditemukan" });

        const isMatch = await bcrypt.compare(old_password, rows[0].password);
        if (!isMatch) return res.status(401).json({ message: "Password lama salah" });

        const hashedPassword = await bcrypt.hash(new_password, 10);
        await db.query("UPDATE tb_admin SET password=? WHERE id_admin=?", [hashedPassword, id_admin]);

        res.json({ success: true, message: "Password berhasil diubah" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE ADMIN
exports.deleteAdmin = async (req, res) => {
    try {
        await db.query("DELETE FROM tb_admin WHERE id_admin = ?", [req.params.id]);
        res.json({ success: true, message: "Admin berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET PROFILE ADMIN (Current User)
exports.getProfile = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT id_admin, username, nama, role, created_at FROM tb_admin WHERE id_admin = ?", 
            [req.user.id_admin]);
        if (rows.length === 0) return res.status(404).json({ message: "Profile tidak ditemukan" });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE PROFILE ADMIN (Current User)
exports.updateProfile = async (req, res) => {
    const { nama } = req.body;
    try {
        await db.query("UPDATE tb_admin SET nama=? WHERE id_admin=?", [nama, req.user.id_admin]);
        res.json({ success: true, message: "Profile berhasil diupdate" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
