const express = require("express");
const router = express.Router();
const { 
    getAllBukuTamu, 
    getBukuTamuById,
    createBukuTamu,
    updateBukuTamu,
    deleteBukuTamu,
    getStatistikKepuasan
} = require("../controllers/bukuTamuController");
const authMiddleware = require("../middleware/authMiddleware");

// Public endpoint - no auth required
router.post("/", createBukuTamu);

// Admin only endpoints
router.get("/", authMiddleware, getAllBukuTamu);
router.get("/:id", authMiddleware, getBukuTamuById);
router.get("/stats/kepuasan", authMiddleware, getStatistikKepuasan);
router.put("/:id", authMiddleware, updateBukuTamu);
router.delete("/:id", authMiddleware, deleteBukuTamu);

module.exports = router;
