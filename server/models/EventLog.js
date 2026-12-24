const mongoose = require("mongoose");

// Live Event Log entry (original "ap_logs", capped at the latest 150 per user).
const eventLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["water", "triage", "med", "sys", "watch", "nutri", "calm", "sos"], required: true },
    x: { type: String, required: true, trim: true, maxlength: 500 },
    t: { type: Date, default: Date.now },
  },
  { versionKey: false }
);
eventLogSchema.index({ user: 1, t: 1 });

module.exports = mongoose.model("EventLog", eventLogSchema);
