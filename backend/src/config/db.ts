import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongoServer: MongoMemoryServer | null = null;

const connectDB = async () => {
  try {
    let uri = process.env.MONGODB_URI;
    let connectError: any = null;

    if (uri) {
      try {
        await mongoose.connect(uri, { dbName: "smart-expense-tracker" });
        console.log("MongoDB connected successfully.");
        return;
      } catch (error) {
        connectError = error;
        console.warn("MongoDB URI connection failed.", error);
      }
    }

    if (!uri || (connectError && process.env.NODE_ENV !== "production")) {
      if (process.env.NODE_ENV === "production") {
        throw connectError || new Error("MONGODB_URI is required in production environment.");
      }
      mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
      console.warn("Falling back to in-memory MongoDB for development.");
      await mongoose.connect(uri, { dbName: "smart-expense-tracker" });
      console.log("In-memory MongoDB connected successfully.");
      return;
    }

    if (connectError) {
      throw connectError;
    }
  } catch (error) {
    console.error("MongoDB connection error:", error);
    throw error;
  }
};

export default connectDB;
