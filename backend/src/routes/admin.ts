import express from "express";
import User from "../models/User";
import Income from "../models/Income";
import Expense from "../models/Expense";
import { authenticateJWT, authorizeAdmin, AuthRequest } from "../middleware/auth";

const router = express.Router();
router.use(authenticateJWT, authorizeAdmin);

router.get("/analytics", async (req: AuthRequest, res, next) => {
  try {
    const usersCount = await User.countDocuments();
    const incomeCount = await Income.countDocuments();
    const expenseCount = await Expense.countDocuments();
    const totalIncome = (await Income.aggregate([{ $group: { _id: null, sum: { $sum: "$amount" } } }]))[0]?.sum || 0;
    const totalExpense = (await Expense.aggregate([{ $group: { _id: null, sum: { $sum: "$amount" } } }]))[0]?.sum || 0;
    res.json({ usersCount, incomeCount, expenseCount, totalIncome, totalExpense });
  } catch (error) {
    next(error);
  }
});

export default router;
