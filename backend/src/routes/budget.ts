import express from "express";
import { authenticateJWT, AuthRequest } from "../middleware/auth";
import { getBudgetStatus } from "../services/budgetService";
import Budget from "../models/Budget";

const router = express.Router();
router.use(authenticateJWT);

router.get("/", async (req: AuthRequest, res, next) => {
  try {
    const budget = await Budget.findOne({ userId: req.user!.id });
    res.json(budget || { monthlyBudget: 0, categoryBudget: [], notifyByEmail: false });
  } catch (error) {
    next(error);
  }
});

router.get("/status", async (req: AuthRequest, res, next) => {
  try {
    const status = await getBudgetStatus(req.user!.id);
    res.json(status);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req: AuthRequest, res, next) => {
  try {
    const { monthlyBudget, categoryBudget, notifyByEmail } = req.body;
    const updated = await Budget.findOneAndUpdate(
      { userId: req.user!.id },
      { monthlyBudget, categoryBudget, notifyByEmail },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

export default router;
