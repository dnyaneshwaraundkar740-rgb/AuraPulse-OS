const mongoose = require("mongoose");

// Connect to MongoDB using the URI from .env
module.exports = async function connectDB() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected:", mongoose.connection.host);
};
