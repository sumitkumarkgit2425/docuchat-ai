function notFound(req, res) { res.status(404).json({ success: false, message: "Route not found." }); }
function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  const isMulterError = error && error.name === "MulterError";
  const status = isMulterError && error.code === "LIMIT_FILE_SIZE" ? 413 : error.status || 500;
  const message = status === 413 ? "PDF files must be 10 MB or smaller." : status >= 500 ? "The request could not be completed. Please try again." : error.message;
  if (status >= 500) console.error("Server error:", error.message);
  res.status(status).json({ success: false, message });
}
module.exports = { notFound, errorHandler };
