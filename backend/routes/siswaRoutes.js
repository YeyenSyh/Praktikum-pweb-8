const express = require("express");
const router = express.Router();
const {
    getAllSiswa,
    getSiswaById,
    createSiswa,
    updateSiswa,
    deleteSiswa,
} = require("../controllers/siswaController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getAllSiswa);
router.get("/:id", authMiddleware, getSiswaById);
router.post("/", authMiddleware, createSiswa);
router.put("/:id", authMiddleware, updateSiswa);
router.delete("/:id", authMiddleware, deleteSiswa);

module.exports = router;
