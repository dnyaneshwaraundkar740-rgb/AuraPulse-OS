const router = require("express").Router();
const EventLog = require("../models/EventLog");
const auth = require("../middleware/auth");
const h = require("../utils/asyncHandler");

router.use(auth);
const CAP = 150; // the original keeps only the latest 150 entries

// READ  GET /api/logs  (oldest first, as the original array)
router.get("/", h(async (req, res) => {
  const rows = await EventLog.find({ user: req.user._id }).sort({ t: -1 }).limit(CAP).lean();
  res.json(rows.reverse().map((r) => ({ _id: r._id, t: r.t, type: r.type, x: r.x })));
}));

// CREATE  POST /api/logs  { type, x }
router.post("/", h(async (req, res) => {
  const row = await EventLog.create({ user: req.user._id, type: req.body.type, x: req.body.x });
  const n = await EventLog.countDocuments({ user: req.user._id });
  if (n > CAP) {
    const old = await EventLog.find({ user: req.user._id }).sort({ t: 1 }).limit(n - CAP).select("_id");
    await EventLog.deleteMany({ _id: { $in: old.map((o) => o._id) } });
  }
  res.status(201).json({ _id: row._id, t: row.t, type: row.type, x: row.x });
}));

// UPDATE  PUT /api/logs/:id  { x }
router.put("/:id", h(async (req, res) => {
  const row = await EventLog.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { x: req.body.x }, { new: true, runValidators: true });
  if (!row) return res.status(404).json({ message: "Log entry not found." });
  res.json(row);
}));

// DELETE one  DELETE /api/logs/:id
router.delete("/:id", h(async (req, res) => {
  const r = await EventLog.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!r.deletedCount) return res.status(404).json({ message: "Log entry not found." });
  res.json({ message: "Deleted." });
}));

// DELETE all ("Clear" button)  DELETE /api/logs
router.delete("/", h(async (req, res) => {
  await EventLog.deleteMany({ user: req.user._id });
  res.json({ message: "Cleared." });
}));

module.exports = router;
