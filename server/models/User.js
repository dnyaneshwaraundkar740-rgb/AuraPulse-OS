const mongoose = require("mongoose");

// Account (replaces the localStorage "ap_users" list). Password is stored as a bcrypt hash.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Please enter your full name."], trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Enter a valid email address."],
    },
    password: { type: String, required: true, minlength: [6, "Password must be at least 6 characters."], select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
