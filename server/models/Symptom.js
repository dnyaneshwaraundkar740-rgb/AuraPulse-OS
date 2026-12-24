const mongoose = require("mongoose");

// Triage symptom (original SYM map). `red` marks red-flag symptoms that force Severe triage.
const symptomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    red: { type: Boolean, default: false },
    meds: { type: [String], default: [] },
    order: { type: Number, default: 0 },
  },
  { versionKey: false }
);

module.exports = mongoose.model("Symptom", symptomSchema);
