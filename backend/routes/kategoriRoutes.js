const express = require("express");
const router = express.Router();
const { getAllKategori, getKategoriById, createKategori, updateKategori, deleteKategori } = require("../controllers/kategoriController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getAllKategori);
router.get("/:id", authMiddleware, getKategoriById);
router.post("/", authMiddleware, createKategori);
router.put("/:id", authMiddleware, updateKategori);
router.delete("/:id", authMiddleware, deleteKategori);

module.exports = router;
