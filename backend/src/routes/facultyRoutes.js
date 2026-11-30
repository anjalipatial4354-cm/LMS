const express = require("express");
const { createUser, deleteUser, getUser, listUsers, updateUser } = require("../controllers/userController");
const { authorize, requireAuth } = require("../middleware/auth");

const router = express.Router();
router.post("/", requireAuth, authorize("admin", "faculty"), createUser("faculty"));
router.get("/", requireAuth, authorize("admin", "faculty"), listUsers("faculty"));
router.get("/:id", requireAuth, authorize("admin"), getUser("faculty"));
router.put("/:id", requireAuth, authorize("admin", "faculty"), updateUser("faculty"));
router.patch("/:id", requireAuth, authorize("admin", "faculty"), updateUser("faculty"));
router.delete("/:id", requireAuth, authorize("admin"), deleteUser("faculty"));

module.exports = router;
