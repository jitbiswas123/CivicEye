const mongoose = require("mongoose");

async function connectToDb() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/civiceye";
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  // eslint-disable-next-line no-console
  console.log("[api] connected to mongodb");
}

module.exports = { connectToDb };

