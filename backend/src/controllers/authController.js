const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { sendFailure, sendSuccess } = require("../utils/response");
const { validateLoginBody } = require("../utils/validation");

const login = asyncHandler(async (req, res) => {
  const bodyError = validateLoginBody(req.body);
  if (bodyError) {
    return sendFailure(res, 400, bodyError);
  }

  const user = await User.findOne({ email: req.body.email.trim().toLowerCase() })
    .select("+password");
  if (
    !user ||
    (req.body.role && req.body.role !== user.role) ||
    !(await bcrypt.compare(req.body.password, user.password))
  ) {
    return sendFailure(res, 401, "Invalid email or password");
  }

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET,
    { algorithm: "HS256", expiresIn: process.env.JWT_EXPIRES_IN || "1h" },
  );
  return sendSuccess(res, 200, "Login successful", {
    token,
    user: user.toJSON(),
  });
});

const getProfile = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, "Profile retrieved", req.user.toJSON());
});

function logout(_req, res) {
  return sendSuccess(res, 200, "Logged out. Remove the token from the client.", null);
}

module.exports = { getProfile, login, logout };
