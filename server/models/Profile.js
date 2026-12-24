const mongoose = require("mongoose");

// One document per user holding everything the original app kept in localStorage
// under the keys ap_w, ap_tel, ap_id, ap_goal, ap_diet, ap_th.
const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    water: {
      d: { type: String, default: "" }, // date string (Date.toDateString) the ml count belongs to
      ml: { type: Number, default: 1250, min: 0 },
    },
    tel: {
      steps: { type: Number, default: 7842, min: 0 },
      kcal: { type: Number, default: 412, min: 0 },
      hr: { type: Number, default: 62, min: 0 },
    },
    medicalId: {
      name: { type: String, default: "" },
      dob: { type: String, default: "1992-04-18" },
      blood: { type: String, enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], default: "B+" },
      allergies: { type: String, default: "Penicillin" },
      cond: { type: String, default: "Seasonal allergic rhinitis" },
      c1: { type: String, default: "Rohan Mehta (Spouse) +91 98765 43210" },
      c2: { type: String, default: "Dr. R. Sharma (GP) +91 98111 22233" },
    },
    goal: {
      type: String,
      enum: ["Hypertrophy / Gym Bulking", "Fat Loss / Cutting", "Clean Vitality", "Therapeutic / Diabetic"],
      default: "Clean Vitality",
    },
    diet: { type: String, enum: ["Veg", "Non-Veg"], default: "Veg" },
    hrThreshold: { type: Number, default: 120, min: 60, max: 220 },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model("Profile", profileSchema);
