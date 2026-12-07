import "dotenv/config";
import mongoose from "mongoose";

const checkDatabase = async () => {
  try {
    const uri = process.env.MONGO_URI;

    if (!uri) {
      throw new Error("MONGO_URI is missing");
    }

    await mongoose.connect(uri);

    console.log("============================");
    console.log("MongoDB connected");
    console.log("Host:", mongoose.connection.host);
    console.log("Port:", mongoose.connection.port);
    console.log("Database:", mongoose.connection.name);
    console.log("============================");

    const db = mongoose.connection.db;

    if (!db) {
      throw new Error("Database not available");
    }

    const collections = await db
      .listCollections()
      .toArray();

    for (const collection of collections) {
      const count = await db
        .collection(collection.name)
        .countDocuments();

      console.log(`${collection.name}: ${count} documents`);
    }

  } catch (error) {
    console.error("Database check failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

checkDatabase();