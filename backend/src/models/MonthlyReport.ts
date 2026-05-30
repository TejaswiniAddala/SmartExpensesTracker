import mongoose, { Schema, Document } from "mongoose";

export interface ICategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
}

export interface ITrendPoint {
  month: string;
  income: number;
  expense: number;
  savings: number;
}

export interface IMonthlyReport extends Document {
  userId: mongoose.Types.ObjectId;
  month: number;
  year: number;
  monthLabel: string;
  totalIncome: number;
  totalExpense: number;
  totalSavings: number;
  budget: number;
  budgetUsed: number;
  remainingBudget: number;
  usagePercentage: number;
  status: "NORMAL" | "WARNING" | "EXCEEDED";
  categoryBreakdown: ICategoryBreakdown[];
  topCategories: ICategoryBreakdown[];
  spendingTrend: ITrendPoint[];
  aiInsights: string[];
  createdAt: Date;
  updatedAt: Date;
}

const CategoryBreakdownSchema = new Schema({
  category: { type: String, required: true },
  amount: { type: Number, required: true },
  percentage: { type: Number, required: true }
});

const TrendPointSchema = new Schema({
  month: { type: String, required: true },
  income: { type: Number, required: true },
  expense: { type: Number, required: true },
  savings: { type: Number, required: true }
});

const MonthlyReportSchema: Schema = new Schema(
  {
    userId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    monthLabel: { type: String, required: true },
    totalIncome: { type: Number, default: 0 },
    totalExpense: { type: Number, default: 0 },
    totalSavings: { type: Number, default: 0 },
    budget: { type: Number, default: 0 },
    budgetUsed: { type: Number, default: 0 },
    remainingBudget: { type: Number, default: 0 },
    usagePercentage: { type: Number, default: 0 },
    status: { type: String, enum: ["NORMAL", "WARNING", "EXCEEDED"], default: "NORMAL" },
    categoryBreakdown: { type: [CategoryBreakdownSchema], default: [] },
    topCategories: { type: [CategoryBreakdownSchema], default: [] },
    spendingTrend: { type: [TrendPointSchema], default: [] },
    aiInsights: { type: [String], default: [] }
  },
  { timestamps: true }
);

MonthlyReportSchema.index({ userId: 1, year: 1, month: 1 }, { unique: true });

export default mongoose.model<IMonthlyReport>("MonthlyReport", MonthlyReportSchema);
