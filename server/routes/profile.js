const router = require("express").Router();
const Profile = require("../models/Profile");
const auth = require("../middleware/auth");
const h = require("../utils/asyncHandler");

router.use(auth);

// Fields the client is allowed to update (whitelist)
const FIELDS = ["water", "tel", "medicalId", "goal", "diet", "hrThreshold"];

const load = async (user) =>
  (await Profile.findOne({ user: user._id })) ||
  (await Profile.create({ user: user._id, medicalId: { name: user.name }, water: { d: new Date().toDateString() } }));

// READ  GET /api/profile
router.get("/", h(async (req, res) => res.json(await load(req.user))));

// UPDATE  PUT /api/profile   (partial: send only the fields that changed)
router.put("/", h(async (req, res) => {
  const p = await load(req.user);
  for (const k of FIELDS) {
    if (req.body[k] === undefined) continue;
    if (["water", "tel", "medicalId"].includes(k)) p[k] = { ...p[k].toObject(), ...req.body[k] };
    else p[k] = req.body[k];
  }
  await p.save(); // runs schema validation
  res.json(p);
}));

// DELETE (reset to defaults)  DELETE /api/profile
router.delete("/", h(async (req, res) => {
  await Profile.deleteOne({ user: req.user._id });
  res.json(await load(req.user));
}));

module.exports = router;
