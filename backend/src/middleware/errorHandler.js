const mongoose = require("mongoose");
const { sendFailure } = require("../utils/response");

function notFound(_req, res) {
  return sendFailure(res, 404, "Route not found");
}

function errorHandler(error, _req, res, _next) {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return sendFailure(res, 400, "Invalid JSON request body");
  }
  if (error instanceof mongoose.Error.ValidationError) {
    const message = Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
    return sendFailure(res, 400, message);
  }
  if (error instanceof mongoose.Error.CastError) {
    return sendFailure(res, 400, "Invalid resource ID");
  }
  if (error && error.code === 11000) {
    return sendFailure(res, 409, "A user with this email already exists");
  }

  console.error(error);
  return sendFailure(res, 500, "Internal server error");
}

module.exports = { errorHandler, notFound };
