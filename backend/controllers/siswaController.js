const db = require("../config/db");

exports.getAllSiswa = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM tb_siswa");
        res.json(rows);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

exports.getSiswaById = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM tb_siswa WHERE id_siswa = ?", [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: "Data tidak ditemukan" });
        }
        res.json(rows[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

exports.createSiswa = async (req, res) => {
    try {
        const { nis, nama, jenis_kelamin, kelas, alamat, no_telp, status, foto } = req.body;
        
        await db.query(
            "INSERT INTO tb_siswa (nis, nama, jenis_kelamin, kelas, alamat, no_telp, status, foto) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [nis, nama, jenis_kelamin, kelas, alamat, no_telp, status, foto]
        );
        
        res.status(201).json({ message: "Data berhasil ditambahkan" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

exports.updateSiswa = async (req, res) => {
    try {
        const { nis, nama, jenis_kelamin, kelas, alamat, no_telp, status, foto } = req.body;
        const id = req.params.id;
        
        const [result] = await db.query(
            "UPDATE tb_siswa SET nis=?, nama=?, jenis_kelamin=?, kelas=?, alamat=?, no_telp=?, status=?, foto=? WHERE id_siswa=?",
            [nis, nama, jenis_kelamin, kelas, alamat, no_telp, status, foto, id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Data tidak ditemukan" });
        }
        
        res.json({ message: "Data berhasil diupdate" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

exports.deleteSiswa = async (req, res) => {
    try {
        const id = req.params.id;
        
        const [result] = await db.query("DELETE FROM tb_siswa WHERE id_siswa = ?", [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Data tidak ditemukan" });
        }
        
        res.json({ message: "Data berhasil dihapus" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};
