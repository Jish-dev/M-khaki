import mongoose from "mongoose";

export const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is not configured");
  }

  const connection = await mongoose.connect(mongoUri);

  console.log("=================================");
  console.log(" MongoDB Connected Successfully");
  console.log(` Database: ${connection.connection.name}`);
  console.log("=================================");
};