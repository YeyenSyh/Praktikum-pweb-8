const express = require("express");
const router = express.Router();
const { getAllAdmin, getAdminById, createAdmin, updateAdmin, updateAdminPassword, deleteAdmin, getProfile, updateProfile } = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getAllAdmin);
router.get("/profile/me", authMiddleware, getProfile);
router.get("/:id", authMiddleware, getAdminById);
router.post("/", authMiddleware, createAdmin);
router.put("/:id", authMiddleware, updateAdmin);
router.put("/password/:id_admin", authMiddleware, updateAdminPassword);
router.put("/profile/update", authMiddleware, updateProfile);
router.delete("/:id", authMiddleware, deleteAdmin);

module.exports = router;
