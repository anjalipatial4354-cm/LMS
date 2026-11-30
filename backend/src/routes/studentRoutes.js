const express = require("express");
const { createUser, deleteUser, getUser, listUsers, updateUser } = require("../controllers/userController");
const {
  authorize,
  authorizeStudentRecord,
  requireAuth,
} = require("../middleware/auth");

const router = express.Router();
router.post("/", requireAuth, authorize("admin", "faculty"), createUser("student"));
router.get("/", requireAuth, authorize("admin", "faculty"), listUsers("student"));
router.get("/:id", requireAuth, authorizeStudentRecord("read"), getUser("student"));
router.put("/:id", requireAuth, authorizeStudentRecord("update"), updateUser("student"));
router.patch("/:id", requireAuth, authorizeStudentRecord("update"), updateUser("student"));
router.delete("/:id", requireAuth, authorize("admin", "faculty"), deleteUser("student"));

module.exports = router;
