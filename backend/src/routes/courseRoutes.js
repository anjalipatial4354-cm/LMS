const express = require("express");
const {
  createCourse,
  deleteCourse,
  getCourse,
  listCourses,
  updateCourse,
} = require("../controllers/courseController");
const { authorize, requireAuth } = require("../middleware/auth");

const router = express.Router();
router.get("/", requireAuth, listCourses);
router.get("/:id", requireAuth, getCourse);
router.post("/", requireAuth, authorize("admin", "faculty"), createCourse);
router.put("/:id", requireAuth, authorize("admin", "faculty"), updateCourse);
router.patch("/:id", requireAuth, authorize("admin", "faculty"), updateCourse);
router.delete("/:id", requireAuth, authorize("admin"), deleteCourse);

module.exports = router;
