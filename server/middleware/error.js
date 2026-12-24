// 404 + central error handler. Maps Mongoose validation and duplicate-key errors to clean messages.
exports.notFound = (req, res) => res.status(404).json({ message: "Route not found." });

exports.errorHandler = (err, req, res, next) => {
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message)[0] });
  }
  if (err.code === 11000) return res.status(409).json({ message: "An account with this email already exists." });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid id." });
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error." });
};
