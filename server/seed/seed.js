// Loads the reference data (symptoms, medicines, interactions) into MongoDB.
// Run once:  npm run seed   (safe to re-run; it replaces the reference collections)
require("dotenv").config();
const mongoose = require("mongoose");
const Medicine = require("../models/Medicine");
const Interaction = require("../models/Interaction");
const Symptom = require("../models/Symptom");
const { SYM, MEDS, IX } = require("./data");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([Medicine.deleteMany({}), Interaction.deleteMany({}), Symptom.deleteMany({})]);

  await Symptom.insertMany(Object.entries(SYM).map(([name, v], order) => ({ name, red: !!v.red, meds: v.m, order })));
  await Medicine.insertMany(
    MEDS.map((m) => ({ name: m[0], indication: m[1], dosage: m[2], warnings: m[3], drugClass: m[4], brands: m[5], forms: m[6], avoidIf: m[7], seeDoctor: m[8], category: m[9] }))
  );
  await Interaction.insertMany(Object.entries(IX).map(([pair, [level, text]]) => ({ pair, level, text })));

  console.log("Seeded:", Object.keys(SYM).length, "symptoms,", MEDS.length, "medicines,", Object.keys(IX).length, "interactions");
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
