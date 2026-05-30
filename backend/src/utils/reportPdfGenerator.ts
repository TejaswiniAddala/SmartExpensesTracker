import jsPDF from "jspdf";
import { IMonthlyReport } from "../models/MonthlyReport";

export const generateMonthlyReportPdf = async (report: IMonthlyReport) => {
  const doc = new jsPDF({ orientation: "portrait" });
  doc.setFontSize(22);
  doc.text("Smart Expense Tracker", 15, 20);
  doc.setFontSize(16);
  doc.text(`${report.monthLabel} Financial Report`, 15, 34);

  doc.setFontSize(12);
  doc.text(`Income: ₹${report.totalIncome.toFixed(2)}`, 15, 50);
  doc.text(`Expense: ₹${report.totalExpense.toFixed(2)}`, 15, 58);
  doc.text(`Savings: ₹${report.totalSavings.toFixed(2)}`, 15, 66);
  doc.text(`Budget Allocated: ₹${report.budget.toFixed(2)}`, 15, 74);
  doc.text(`Budget Used: ₹${report.budgetUsed.toFixed(2)} (${report.usagePercentage}%)`, 15, 82);
  doc.text(`Remaining Budget: ₹${report.remainingBudget.toFixed(2)}`, 15, 90);
  doc.text(`Status: ${report.status}`, 15, 98);

  doc.setFontSize(14);
  doc.text("Top Categories", 15, 116);
  report.topCategories.slice(0, 6).forEach((item, index) => {
    doc.setFontSize(11);
    doc.text(`${item.category}: ₹${item.amount.toFixed(2)} (${item.percentage.toFixed(1)}%)`, 15, 126 + index * 8);
  });

  doc.setFontSize(14);
  doc.text("AI Insights", 15, 170);
  report.aiInsights.slice(0, 4).forEach((insight, index) => {
    doc.setFontSize(11);
    doc.text(`- ${insight}`, 15, 180 + index * 8, { maxWidth: 180 });
  });

  return doc.output("arraybuffer");
};
