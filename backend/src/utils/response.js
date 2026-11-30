function sendSuccess(res, statusCode, message, data = null) {
  return res.status(statusCode).json({ success: true, message, data });
}

function sendFailure(res, statusCode, message) {
  return res.status(statusCode).json({ success: false, message, data: null });
}

module.exports = { sendFailure, sendSuccess };
