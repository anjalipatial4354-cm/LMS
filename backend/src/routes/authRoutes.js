const express = require("express");
const { getProfile, login, logout } = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");
const { sendSuccess } = require("../utils/response");
const router = express.Router();

router.post("/login", login);
router.get("/me", requireAuth, getProfile);
router.post("/logout", requireAuth, logout);
router.get("/health", (_req, res) => sendSuccess(res, 200, "API is healthy", null));

module.exports = router;
