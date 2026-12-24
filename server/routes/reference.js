const router = require("express").Router();
const Medicine = require("../models/Medicine");
const Interaction = require("../models/Interaction");
const Symptom = require("../models/Symptom");
const h = require("../utils/asyncHandler");

// Public reference data used by Triage & Pharmacy

// GET /api/reference/symptoms -> { "Fever": { w:1, m:[...] }, "Chest pain": { red:1, m:[] } }
router.get("/symptoms", h(async (req, res) => {
  const rows = await Symptom.find().sort({ order: 1 }).lean();
  const out = {};
  rows.forEach((s) => (out[s.name] = s.red ? { red: 1, m: [] } : { w: 1, m: s.meds }));
  res.json(out);
}));

// GET /api/reference/medicines -> array of arrays in the original MEDS column order
router.get("/medicines", h(async (req, res) => {
  const rows = await Medicine.find().sort({ _id: 1 }).lean();
  res.json(rows.map((m) => [m.name, m.indication, m.dosage, m.warnings, m.drugClass, m.brands, m.forms, m.avoidIf, m.seeDoctor, m.category]));
}));

// GET /api/reference/interactions -> { "Ibuprofen|Paracetamol": ["ok","..."] }
router.get("/interactions", h(async (req, res) => {
  const rows = await Interaction.find().lean();
  const out = {};
  rows.forEach((r) => (out[r.pair] = [r.level, r.text]));
  res.json(out);
}));

module.exports = router;
