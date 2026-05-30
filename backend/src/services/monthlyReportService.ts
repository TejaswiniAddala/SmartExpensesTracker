import mongoose from "mongoose";
import Income from "../models/Income";
import Expense from "../models/Expense";
import Budget from "../models/Budget";
import MonthlyReport, { IMonthlyReport } from "../models/MonthlyReport";
import { analyzeSpending } from "../utils/aiClient";

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const getMonthLabel = (month: number, year: number) => `${monthNames[month - 1]} ${year}`;

const getDateRange = (month: number, year: number) => {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);
  return { start, end };
};

const getBudget = async (userId: string) => {
  const budget = await Budget.findOne({ userId });
  return budget ? budget.monthlyBudget : 0;
};

const buildTotals = async (userId: string, month: number, year: number) => {
  const { start, end } = getDateRange(month, year);
  const incomes = await Income.find({ userId, date: { $gte: start, $lt: end } });
  const expenses = await Expense.find({ userId, date: { $gte: start, $lt: end } });

  const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
  const totalSavings = totalIncome - totalExpense;
  const budget = await getBudget(userId);
  const budgetUsed = totalExpense;
  const remainingBudget = budget - budgetUsed;
  const usagePercentage = budget ? Math.round((budgetUsed / budget) * 100) : 0;
  const status = budget && budgetUsed >= budget ? "EXCEEDED" : budget && budgetUsed >= budget * 0.8 ? "WARNING" : "NORMAL";

  const categoryMap = expenses.reduce<Record<string, number>>((map, expense) => {
    map[expense.category] = (map[expense.category] || 0) + expense.amount;
    return map;
  }, {});

  const categoryBreakdown = Object.entries(categoryMap)
    .map(([category, amount]) => ({ category, amount, percentage: totalExpense ? (amount / totalExpense) * 100 : 0 }))
    .sort((a, b) => b.amount - a.amount);

  const topCategories = categoryBreakdown.slice(0, 5);

  return {
    incomes,
    expenses,
    totalIncome,
    totalExpense,
    totalSavings,
    budget,
    budgetUsed,
    remainingBudget,
    usagePercentage,
    status,
    categoryBreakdown,
    topCategories
  };
};

const getTrendMonths = (month: number, year: number, count = 6) => {
  const result: Array<{ month: number; year: number }> = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(year, month - 1 - i, 1);
    result.push({ month: date.getMonth() + 1, year: date.getFullYear() });
  }
  return result;
};

const buildSpendingTrend = async (userId: string, month: number, year: number) => {
  const months = getTrendMonths(month, year);
  const trend: Array<{ month: string; income: number; expense: number; savings: number }> = [];

  for (const item of months) {
    const { totalIncome, totalExpense } = await buildTotals(userId, item.month, item.year);
    trend.push({ month: getMonthLabel(item.month, item.year), income: totalIncome, expense: totalExpense, savings: totalIncome - totalExpense });
  }

  return trend;
};

const getMonthYearSets = async (userId: string) => {
  const objectId = new mongoose.Types.ObjectId(userId);
  const incomeMonths = await Income.aggregate([
    { $match: { userId: objectId } },
    { $project: { month: { $month: "$date" }, year: { $year: "$date" } } },
    { $group: { _id: { month: "$month", year: "$year" } } }
  ]);
  const expenseMonths = await Expense.aggregate([
    { $match: { userId: objectId } },
    { $project: { month: { $month: "$date" }, year: { $year: "$date" } } },
    { $group: { _id: { month: "$month", year: "$year" } } }
  ]);

  const monthMap = new Map<string, { month: number; year: number }>();
  incomeMonths.forEach((item: any) => monthMap.set(`${item._id.year}-${item._id.month}`, item._id));
  expenseMonths.forEach((item: any) => monthMap.set(`${item._id.year}-${item._id.month}`, item._id));

  return Array.from(monthMap.values()).sort((a, b) => b.year - a.year || b.month - a.month);
};

export const generateMonthlyReport = async (userId: string, month: number, year: number) => {
  const monthLabel = getMonthLabel(month, year);
  const totals = await buildTotals(userId, month, year);
  const spendingTrend = await buildSpendingTrend(userId, month, year);

  let aiInsights: string[] = [];
  try {
    aiInsights = [
      await analyzeSpending(`Month: ${monthLabel} Income: ₹${totals.totalIncome} Expense: ₹${totals.totalExpense} Savings: ₹${totals.totalSavings}`),
      "Review your top categories each month for better savings."
    ];
  } catch {
    aiInsights = ["Budget insights are unavailable at the moment."];
  }

  const report = await MonthlyReport.findOneAndUpdate(
    { userId, month, year },
    {
      userId,
      month,
      year,
      monthLabel,
      totalIncome: totals.totalIncome,
      totalExpense: totals.totalExpense,
      totalSavings: totals.totalSavings,
      budget: totals.budget,
      budgetUsed: totals.budgetUsed,
      remainingBudget: totals.remainingBudget,
      usagePercentage: totals.usagePercentage,
      status: totals.status,
      categoryBreakdown: totals.categoryBreakdown,
      topCategories: totals.topCategories,
      spendingTrend,
      aiInsights
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  return report;
};

export const getMonthlyReport = async (userId: string, month: number, year: number) => {
  const existing = await MonthlyReport.findOne({ userId, month, year });
  if (existing) return existing;
  return generateMonthlyReport(userId, month, year);
};

export const getLatestReports = async (userId: string, limit = 6) => {
  const months = await getMonthYearSets(userId);
  const selected = months.slice(0, limit);
  return Promise.all(selected.map((item) => getMonthlyReport(userId, item.month, item.year)));
};

export const getReportHistory = async (userId: string, query: {
  page?: number;
  limit?: number;
  year?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) => {
  const { page = 1, limit = 10, year, search, sortBy = "year", sortOrder = "desc" } = query;
  const filter: Record<string, any> = { userId };
  if (year) filter.year = year;
  if (search) filter.monthLabel = { $regex: search, $options: "i" };

  const sortField = ["totalIncome", "totalExpense", "totalSavings", "year", "month"].includes(sortBy) ? sortBy : "year";
  const sortDirection = sortOrder === "asc" ? 1 : -1;

  const total = await MonthlyReport.countDocuments(filter);
  const reports = await MonthlyReport.find(filter)
    .sort({ [sortField]: sortDirection, year: -1, month: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return { reports, page, total, pages: Math.ceil(total / limit) };
};

export const compareMonthlyReports = async (userId: string, month1: number, year1: number, month2: number, year2: number) => {
  const first = await getMonthlyReport(userId, month1, year1);
  const second = await getMonthlyReport(userId, month2, year2);

  return {
    first,
    second,
    differences: {
      income: second.totalIncome - first.totalIncome,
      expense: second.totalExpense - first.totalExpense,
      savings: second.totalSavings - first.totalSavings
    }
  };
};

export const getYearlySummary = async (userId: string, year: number) => {
  const available = (await getMonthYearSets(userId)).filter((item) => item.year === year);
  await Promise.all(available.map((item) => getMonthlyReport(userId, item.month, item.year)));
  const reports = await MonthlyReport.find({ userId, year }).sort({ month: 1 });

  const totalIncome = reports.reduce((sum, r) => sum + r.totalIncome, 0);
  const totalExpense = reports.reduce((sum, r) => sum + r.totalExpense, 0);
  const totalSavings = reports.reduce((sum, r) => sum + r.totalSavings, 0);

  const bestSaving = reports.reduce((best, report) => (report.totalSavings > best.totalSavings ? report : best), reports[0] || null);
  const highestExpense = reports.reduce((best, report) => (report.totalExpense > best.totalExpense ? report : best), reports[0] || null);
  const highestIncome = reports.reduce((best, report) => (report.totalIncome > best.totalIncome ? report : best), reports[0] || null);

  return {
    year,
    totalIncome,
    totalExpense,
    totalSavings,
    bestSavingMonth: bestSaving ? bestSaving.monthLabel : null,
    highestExpenseMonth: highestExpense ? highestExpense.monthLabel : null,
    highestIncomeMonth: highestIncome ? highestIncome.monthLabel : null,
    reports
  };
};

export const getAvailableReportMonths = async (userId: string) => getMonthYearSets(userId);
