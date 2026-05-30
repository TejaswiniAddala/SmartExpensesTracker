import express from "express";
import Expense from "../models/Expense";
import { authenticateJWT, AuthRequest } from "../middleware/auth";
import { evaluateBudgetAlerts } from "../services/budgetService";

const router = express.Router();
router.use(authenticateJWT);

router.get("/", async (req: AuthRequest, res, next) => {
  try {
    const expenses = await Expense.find({ userId: req.user!.id }).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req: AuthRequest, res, next) => {
  try {
    const { title, amount, category, date, notes } = req.body;
    const expense = await Expense.create({ userId: req.user!.id, title, amount, category, date, notes });
    const alerts = await evaluateBudgetAlerts(req.user!.id, expense);
    res.status(201).json({ expense, alerts });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const update = await Expense.findOneAndUpdate({ _id: id, userId: req.user!.id }, req.body, { new: true });
    if (!update) return res.status(404).json({ message: "Expense not found." });
    res.json(update);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Expense.findOneAndDelete({ _id: id, userId: req.user!.id });
    if (!deleted) return res.status(404).json({ message: "Expense not found." });
    res.json({ message: "Expense removed." });
  } catch (error) {
    next(error);
  }
});

export default router;
