const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verifies the Bearer token and attaches req.user
module.exports = async function auth(req, res, next) {
  try {
    const h = req.headers.authorization || "";
    const token = h.startsWith("Bearer ") ? h.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Not authenticated." });
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user) return res.status(401).json({ message: "Account no longer exists." });
    req.user = user;
    next();
  } catch (e) {
    res.status(401).json({ message: "Session expired. Please log in again." });
  }
};
