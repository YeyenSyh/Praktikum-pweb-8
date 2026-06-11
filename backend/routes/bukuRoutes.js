const express = require("express");
const router = express.Router();
const { getAllBuku, getBukuById, createBuku, updateBuku, deleteBuku, getKategoriOptions, getRakOptions } = require("../controllers/bukuController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getAllBuku);
router.get("/options/kategori", authMiddleware, getKategoriOptions);
router.get("/options/rak", authMiddleware, getRakOptions);
router.get("/:id", authMiddleware, getBukuById);
router.post("/", authMiddleware, createBuku);
router.put("/:id", authMiddleware, updateBuku);
router.delete("/:id", authMiddleware, deleteBuku);

module.exports = router;
