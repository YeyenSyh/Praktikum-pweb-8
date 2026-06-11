const express = require("express");
const router = express.Router();
const { 
    getAllTransaksi, 
    getAllPengembalian,
    getTransaksiById,
    scanBuku,
    checkSiswaCanBorrow,
    createPeminjaman,
    createPengembalian,
    getDendaSiswa,
    bayarDenda
} = require("../controllers/transaksiController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getAllTransaksi);
router.get("/pengembalian/list", authMiddleware, getAllPengembalian);
router.get("/:id", authMiddleware, getTransaksiById);
router.post("/scan", authMiddleware, scanBuku);
router.get("/check/:id_siswa", authMiddleware, checkSiswaCanBorrow);
router.post("/peminjaman", authMiddleware, createPeminjaman);
router.post("/pengembalian", authMiddleware, createPengembalian);
router.get("/denda/:id_siswa", authMiddleware, getDendaSiswa);
router.put("/denda/:id_denda", authMiddleware, bayarDenda);

module.exports = router;
