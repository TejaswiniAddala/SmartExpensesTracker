import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db";
import authRoutes from "./routes/auth";
import incomeRoutes from "./routes/income";
import expenseRoutes from "./routes/expenses";
import budgetRoutes from "./routes/budget";
import notificationRoutes from "./routes/notifications";
import reportRoutes from "./routes/reports";
import aiRoutes from "./routes/ai";
import adminRoutes from "./routes/admin";
import { errorHandler } from "./middleware/errorHandler";

dotenv.config();
console.log("JWT Secret Loaded:", !!process.env.JWT_SECRET);
console.log("MongoDB URI Loaded:", !!process.env.MONGODB_URI);
const app = express();

app.use(cors());
app.use(express.json());

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in environment variables. Set JWT_SECRET in backend/.env.");
    }

    await connectDB();

    app.use("/api/auth", authRoutes);
    app.use("/api/income", incomeRoutes);
    app.use("/api/expenses", expenseRoutes);
    app.use("/api/budget", budgetRoutes);
    app.use("/api/notifications", notificationRoutes);
    app.use("/api/reports", reportRoutes);
    app.use("/api/ai", aiRoutes);
    app.use("/api/admin", adminRoutes);

    app.use(errorHandler);

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server due to DB error.");
    process.exit(1);
  }
};

startServer();
