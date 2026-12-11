const dns = require("node:dns");
 
// Configure DNS for MongoDB SRV lookup
dns.setServers(["8.8.8.8", "8.8.4.4"]);
 
const mongoose = require("mongoose");
 
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI;
 
    if (!mongoURI) {
      throw new Error("MONGO_URI is missing from server/.env");
    }
 
    const conn = await mongoose.connect(mongoURI);
 
    console.log(`MongoDB Connected: ${conn.connection.host}`);
 
    return conn;
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    throw error;
  }
};
 
module.exports = connectDB;