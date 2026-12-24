const mongoose = require("mongoose");

// OTC Medicine Guide entry (original MEDS array).
const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    indication: String,
    dosage: String,
    warnings: String,
    drugClass: String,
    brands: String,
    forms: String,
    avoidIf: String,
    seeDoctor: String,
    category: { type: String, enum: ["Pain and fever", "Allergy and cold", "Stomach and gut", "Skin and topical"], required: true },
  },
  { versionKey: false }
);

module.exports = mongoose.model("Medicine", medicineSchema);
