import express from "express";
import { authenticateJWT, AuthRequest } from "../middleware/auth";
import { analyzeSpending, chatWithAi } from "../utils/aiClient";
import Income from "../models/Income";
import Expense from "../models/Expense";

const router = express.Router();
router.use(authenticateJWT);

router.post("/analyze", async (req: AuthRequest, res, next) => {
  try {
    const incomes = await Income.find({ userId: req.user!.id });
    const expenses = await Expense.find({ userId: req.user!.id });
    const summary = `Income total: ${incomes.reduce((sum, item) => sum + item.amount, 0)}. Expense total: ${expenses.reduce((sum, item) => sum + item.amount, 0)}. Expense categories: ${[...new Set(expenses.map((exp) => exp.category))].join(", ")}.`;
    const insight = await analyzeSpending(summary);
    res.json({ insight });
  } catch (error) {
    next(error);
  }
});

router.post("/chat", async (req: AuthRequest, res, next) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: "Message is required." });
    const answer = await chatWithAi(message);
    res.json({ answer });
  } catch (error) {
    next(error);
  }
});

export default router;
