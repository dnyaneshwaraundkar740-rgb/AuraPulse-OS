const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Profile = require("../models/Profile");
const EventLog = require("../models/EventLog");
const auth = require("../middleware/auth");
const h = require("../utils/asyncHandler");

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || "7d" });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email });
const bad = (res, m) => res.status(400).json({ message: m });

// CREATE account  POST /api/auth/register
router.post("/register", h(async (req, res) => {
  const { name = "", email = "", password = "", password2 } = req.body;
  const em = email.trim().toLowerCase();
  if (!name.trim()) return bad(res, "Please enter your full name.");
  if (!/^\S+@\S+\.\S+$/.test(em)) return bad(res, "Enter a valid email address.");
  if (password.length < 6) return bad(res, "Password must be at least 6 characters.");
  if (password2 !== undefined && password !== password2) return bad(res, "Passwords do not match.");
  if (await User.findOne({ email: em })) return res.status(409).json({ message: "An account with this email already exists." });
  const user = await User.create({ name: name.trim(), email: em, password: await bcrypt.hash(password, 10) });
  // Default profile mirrors the original defaults (ID0 + name from sign-up)
  await Profile.create({ user: user._id, medicalId: { name: user.name }, water: { d: new Date().toDateString(), ml: 1250 } });
  // Starter log entries (same five seed events the original showed for a new account)
  const now = Date.now();
  await EventLog.insertMany([
    [-250, "water", "Logged 250 ml water"], [-190, "water", "Logged 500 ml water"], [-120, "triage", "Symptom check: Headache, mild"],
    [-60, "med", "Reviewed medicine: Paracetamol"], [-30, "sys", "Wearable synced: 7,842 steps, resting HR 62 bpm"],
  ].map(([m, type, x]) => ({ user: user._id, type, x, t: new Date(now + m * 60000) })));
  res.status(201).json({ token: sign(user), user: pub(user) });
}));

// READ session  POST /api/auth/login
router.post("/login", h(async (req, res) => {
  const em = (req.body.email || "").trim().toLowerCase();
  const pw = req.body.password || "";
  if (!/^\S+@\S+\.\S+$/.test(em)) return bad(res, "Enter a valid email address.");
  if (pw.length < 6) return bad(res, "Password must be at least 6 characters.");
  const user = await User.findOne({ email: em }).select("+password");
  if (!user || !(await bcrypt.compare(pw, user.password))) return res.status(401).json({ message: "Incorrect email or password." });
  res.json({ token: sign(user), user: pub(user) });
}));

// READ current user (restores the session on reload)  GET /api/auth/me
router.get("/me", auth, (req, res) => res.json({ user: pub(req.user) }));

// DELETE account and all of its data  DELETE /api/auth/me
router.delete("/me", auth, h(async (req, res) => {
  await Promise.all([
    require("../models/EventLog").deleteMany({ user: req.user._id }),
    Profile.deleteOne({ user: req.user._id }),
    User.deleteOne({ _id: req.user._id }),
  ]);
  res.json({ message: "Account deleted." });
}));

module.exports = router;
