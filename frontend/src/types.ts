export interface IUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: "user" | "admin";
}

export interface IIncome {
  _id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  notes?: string;
}

export interface IExpense {
  _id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  notes?: string;
}

export interface IBudget {
  monthlyBudget: number;
  categoryBudget: { category: string; limit: number }[];
  notifyByEmail?: boolean;
}

export interface IBudgetStatus {
  budget: number;
  expenses: number;
  remaining: number;
  usagePercentage: number;
  status: "NORMAL" | "WARNING" | "EXCEEDED";
  categoryAlerts: Array<{
    category: string;
    budget: number;
    spent: number;
    remaining: number;
    status: "NORMAL" | "WARNING" | "EXCEEDED";
  }>;
}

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

export interface IMonthlyReport {
  _id: string;
  userId: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface INotification {
  _id: string;
  title: string;
  message: string;
  type: "WARNING" | "CRITICAL" | "EXCEEDED";
  isRead: boolean;
  createdAt: string;
}
