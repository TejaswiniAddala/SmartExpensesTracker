import express from "express";
import Income from "../models/Income";
import { authenticateJWT, AuthRequest } from "../middleware/auth";

const router = express.Router();
router.use(authenticateJWT);

router.get("/", async (req: AuthRequest, res, next) => {
  try {
    const incomes = await Income.find({ userId: req.user!.id }).sort({ date: -1 });
    res.json(incomes);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req: AuthRequest, res, next) => {
  try {
    const { title, amount, category, date, notes } = req.body;
    const income = await Income.create({ userId: req.user!.id, title, amount, category, date, notes });
    res.status(201).json(income);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const update = await Income.findOneAndUpdate({ _id: id, userId: req.user!.id }, req.body, { new: true });
    if (!update) return res.status(404).json({ message: "Income not found." });
    res.json(update);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Income.findOneAndDelete({ _id: id, userId: req.user!.id });
    if (!deleted) return res.status(404).json({ message: "Income not found." });
    res.json({ message: "Income removed." });
  } catch (error) {
    next(error);
  }
});

export default router;
