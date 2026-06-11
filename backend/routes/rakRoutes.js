const express = require("express");
const router = express.Router();
const { getAllRak, getRakById, createRak, updateRak, deleteRak } = require("../controllers/rakController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getAllRak);
router.get("/:id", authMiddleware, getRakById);
router.post("/", authMiddleware, createRak);
router.put("/:id", authMiddleware, updateRak);
router.delete("/:id", authMiddleware, deleteRak);

module.exports = router;
