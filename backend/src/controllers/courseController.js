const Course = require("../models/Course");
const Faculty = require("../models/Faculty");
const asyncHandler = require("../utils/asyncHandler");
const { sendFailure, sendSuccess } = require("../utils/response");
const { validateCourseBody } = require("../utils/validation");

async function validateFacultyReferences(data) {
  for (const field of ["department", "instructor"]) {
    if (data[field] === undefined || data[field] === null) {
      continue;
    }
    const faculty = await Faculty.exists({ _id: data[field] });
    if (!faculty) {
      return `${field} must reference an existing faculty member`;
    }
  }
  return null;
}

const createCourse = asyncHandler(async (req, res) => {
  const bodyError = validateCourseBody(req.body, { creating: true });
  if (bodyError) {
    return sendFailure(res, 400, bodyError);
  }
  const referenceError = await validateFacultyReferences(req.body);
  if (referenceError) {
    return sendFailure(res, 400, referenceError);
  }
  const course = await Course.create(req.body);
  return sendSuccess(res, 201, "Course created", course);
});

const listCourses = asyncHandler(async (_req, res) => {
  const courses = await Course.find()
    .populate("department")
    .populate("instructor")
    .sort({ createdAt: -1 });
  return sendSuccess(res, 200, "Course list retrieved", courses);
});

const getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id)
    .populate("department")
    .populate("instructor");
  if (!course) {
    return sendFailure(res, 404, "Course not found");
  }
  return sendSuccess(res, 200, "Course retrieved", course);
});

const updateCourse = asyncHandler(async (req, res) => {
  const bodyError = validateCourseBody(req.body, { creating: false });
  if (bodyError) {
    return sendFailure(res, 400, bodyError);
  }
  const referenceError = await validateFacultyReferences(req.body);
  if (referenceError) {
    return sendFailure(res, 400, referenceError);
  }
  const course = await Course.findById(req.params.id);
  if (!course) {
    return sendFailure(res, 404, "Course not found");
  }

  Object.assign(course, req.body);
  await course.save();
  return sendSuccess(res, 200, "Course updated", course);
});

const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) {
    return sendFailure(res, 404, "Course not found");
  }
  return sendSuccess(res, 200, "Course deleted", null);
});

module.exports = { createCourse, deleteCourse, getCourse, listCourses, updateCourse };
