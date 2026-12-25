// 404 + central error handler. Maps Mongoose validation and duplicate-key errors to clean messages.
exports.notFound = (req, res) => res.status(404).json({ message: "Route not found." });

exports.errorHandler = (err, req, res, next) => {
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message)[0] });
  }
  if (err.code === 11000) {
  console.error("DUPLICATE KEY ERROR:", err.keyPattern, err.keyValue);
  const field = Object.keys(err.keyPattern || {})[0] || "field";
  return res.status(409).json({
    message:
      field === "email"
        ? "An account with this email already exists."
        : `Duplicate value for "${field}" (${JSON.stringify(err.keyValue)})`,
  });
}
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid id." });
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error." });
};
