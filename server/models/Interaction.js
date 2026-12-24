const mongoose = require("mongoose");

// Drug-to-drug interaction (original IX map). `pair` is the two names sorted and joined by "|".
const interactionSchema = new mongoose.Schema(
  {
    pair: { type: String, required: true, unique: true },
    level: { type: String, enum: ["ok", "caution", "avoid"], required: true },
    text: { type: String, required: true },
  },
  { versionKey: false }
);

module.exports = mongoose.model("Interaction", interactionSchema);
