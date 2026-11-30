const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { sendFailure } = require("../utils/response");

const requireAuth = asyncHandler(async (req, res, next) => {
  const authorization = req.get("authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return sendFailure(res, 401, "Authentication required");
  }

  let payload;
  try {
    payload = jwt.verify(authorization.slice(7), process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch (_error) {
    return sendFailure(res, 401, "Invalid or expired token");
  }

  if (!payload || typeof payload.sub !== "string") {
    return sendFailure(res, 401, "Invalid or expired token");
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return sendFailure(res, 401, "Invalid or expired token");
  }

  req.user = user;
  return next();
});

function authorize(...roles) {
  return function roleAuthorization(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendFailure(res, 403, "You do not have permission to perform this action");
    }
    return next();
  };
}

function authorizeStudentRecord(action) {
  return function studentRecordAuthorization(req, res, next) {
    if (req.user && ["admin", "faculty"].includes(req.user.role)) {
      return next();
    }

    const isOwnRecord = req.user &&
      req.user.role === "student" &&
      String(req.user._id) === String(req.params.id);
    if (
      isOwnRecord &&
      (action === "read" || action === "update")
    ) {
      return next();
    }
    return sendFailure(res, 403, "You do not have permission to perform this action");
  };
}

module.exports = { authorize, authorizeStudentRecord, requireAuth };
