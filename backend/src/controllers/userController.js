const Student = require("../models/Student");
const Faculty = require("../models/Faculty");
const asyncHandler = require("../utils/asyncHandler");
const { sendFailure, sendSuccess } = require("../utils/response");
const { validateUserBody } = require("../utils/validation");

const USER_MODELS = { student: Student, faculty: Faculty };

function createUser(role) {
  return asyncHandler(async (req, res) => {
    const bodyError = validateUserBody(req.body, { role, creating: true });
    if (bodyError) {
      return sendFailure(res, 400, bodyError);
    }

    const data = { ...req.body };
    delete data.role;
    const user = await USER_MODELS[role].create(data);
    return sendSuccess(res, 201, `${role} created`, user.toJSON());
  });
}

function listUsers(role) {
  return asyncHandler(async (_req, res) => {
    const users = await USER_MODELS[role].find().sort({ createdAt: -1 });
    return sendSuccess(res, 200, `${role} list retrieved`, users);
  });
}

function getUser(role) {
  return asyncHandler(async (req, res) => {
    const user = await USER_MODELS[role].findById(req.params.id);
    if (!user) {
      return sendFailure(res, 404, `${role} not found`);
    }
    return sendSuccess(res, 200, `${role} retrieved`, user);
  });
}

function updateUser(role) {
  return asyncHandler(async (req, res) => {
    const limited = role === "student" &&
      req.user.role === "student" &&
      req.user.id === req.params.id;
    const bodyError = validateUserBody(req.body, {
      role,
      creating: false,
      limited,
    });
    if (bodyError) {
      return sendFailure(res, 400, bodyError);
    }

    const user = await USER_MODELS[role].findById(req.params.id);
    if (!user) {
      return sendFailure(res, 404, `${role} not found`);
    }

    const updates = { ...req.body };
    delete updates.role;
    Object.assign(user, updates);
    await user.save();
    return sendSuccess(res, 200, `${role} updated`, user.toJSON());
  });
}

function deleteUser(role) {
  return asyncHandler(async (req, res) => {
    const user = await USER_MODELS[role].findByIdAndDelete(req.params.id);
    if (!user) {
      return sendFailure(res, 404, `${role} not found`);
    }
    return sendSuccess(res, 200, `${role} deleted`, null);
  });
}

module.exports = { createUser, deleteUser, getUser, listUsers, updateUser };
