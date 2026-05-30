import Budget, { IBudget } from "../models/Budget";
import Expense, { IExpense } from "../models/Expense";
import Notification from "../models/Notification";
import User from "../models/User";
import { sendBudgetEmail } from "../utils/emailHelper";

export interface CategoryAlert {
  category: string;
  budget: number;
  spent: number;
  remaining: number;
  status: "NORMAL" | "WARNING" | "EXCEEDED";
}

export interface BudgetStatusResult {
  budget: number;
  expenses: number;
  remaining: number;
  usagePercentage: number;
  status: "NORMAL" | "WARNING" | "EXCEEDED";
  categoryAlerts: CategoryAlert[];
}

const getStatusFromUsage = (total: number, limit: number) => {
  if (limit <= 0) return "NORMAL" as const;
  if (total >= limit) return "EXCEEDED" as const;
  if (total >= limit * 0.8) return "WARNING" as const;
  return "NORMAL" as const;
};

const createNotification = async (userId: string, title: string, message: string, type: "WARNING" | "CRITICAL" | "EXCEEDED") => {
  return Notification.create({ userId, title, message, type });
};

export const getBudgetStatus = async (userId: string): Promise<BudgetStatusResult> => {
  const budget = (await Budget.findOne({ userId })) || { monthlyBudget: 0, categoryBudget: [] };
  const expenses = await Expense.find({ userId });
  const expenseTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
  const usagePercentage = budget.monthlyBudget ? Math.round((expenseTotal / budget.monthlyBudget) * 100) : 0;
  const status = getStatusFromUsage(expenseTotal, budget.monthlyBudget);

  const categoryAlerts = budget.categoryBudget.map((item) => {
    const spent = expenses.filter((expense) => expense.category === item.category).reduce((sum, expense) => sum + expense.amount, 0);
    return {
      category: item.category,
      budget: item.limit,
      spent,
      remaining: item.limit - spent,
      status: getStatusFromUsage(spent, item.limit)
    };
  });

  return {
    budget: budget.monthlyBudget,
    expenses: expenseTotal,
    remaining: budget.monthlyBudget - expenseTotal,
    usagePercentage,
    status,
    categoryAlerts
  };
};

export const evaluateBudgetAlerts = async (userId: string, latestExpense: IExpense) => {
  const budget = await Budget.findOne({ userId });
  const expenses = await Expense.find({ userId });
  const expenseTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
  const previousTotal = expenseTotal - latestExpense.amount;
  const previousStatus = budget ? getStatusFromUsage(previousTotal, budget.monthlyBudget) : "NORMAL";
  const currentStatus = budget ? getStatusFromUsage(expenseTotal, budget.monthlyBudget) : "NORMAL";
  const alerts: Array<{ title: string; message: string; type: "WARNING" | "CRITICAL" | "EXCEEDED" }> = [];

  if (budget && budget.monthlyBudget > 0) {
    if (previousStatus !== "WARNING" && currentStatus === "WARNING") {
      alerts.push({
        title: "Budget Warning",
        message: `You have already spent ₹${expenseTotal} out of ₹${budget.monthlyBudget}. Consider reducing your spending.`,
        type: "WARNING"
      });
    }

    if (previousStatus !== "EXCEEDED" && currentStatus === "EXCEEDED") {
      const message = expenseTotal === budget.monthlyBudget
        ? "You have reached your monthly budget limit."
        : `You are overspending. Review your expenses immediately. Budget exceeded by ₹${expenseTotal - budget.monthlyBudget}.`;
      alerts.push({
        title: expenseTotal === budget.monthlyBudget ? "Budget Limit Reached" : "Budget Exceeded",
        message,
        type: "EXCEEDED"
      });
    }
  }

  const categoryBudgets = budget?.categoryBudget || [];
  categoryBudgets.forEach((item) => {
    const spent = expenses.filter((expense) => expense.category === item.category).reduce((sum, expense) => sum + expense.amount, 0);
    const previousSpent = spent - (latestExpense.category === item.category ? latestExpense.amount : 0);
    const previousCategoryStatus = getStatusFromUsage(previousSpent, item.limit);
    const currentCategoryStatus = getStatusFromUsage(spent, item.limit);

    if (item.limit > 0) {
      if (previousCategoryStatus !== "WARNING" && currentCategoryStatus === "WARNING") {
        alerts.push({
          title: `${item.category} Budget Warning`,
          message: `⚠️ ${item.category} budget is almost exhausted.`,
          type: "WARNING"
        });
      }
      if (previousCategoryStatus !== "EXCEEDED" && currentCategoryStatus === "EXCEEDED") {
        alerts.push({
          title: `${item.category} Budget Exceeded`,
          message: `🍔 ${item.category} budget exceeded by ₹${Math.max(0, spent - item.limit)}.`,
          type: "EXCEEDED"
        });
      }
    }
  });

  const notificationPromises: Array<Promise<any>> = [];
  const user = await User.findById(userId).select("email");
  const emailEnabled = budget?.notifyByEmail && user?.email;

  alerts.forEach((alert) => {
    notificationPromises.push(createNotification(userId, alert.title, alert.message, alert.type));
    if (emailEnabled) {
      notificationPromises.push(sendBudgetEmail(user.email, "Budget Alert - Smart Expense Tracker", alert.message));
    }
  });

  await Promise.all(notificationPromises);
  return alerts;
};
