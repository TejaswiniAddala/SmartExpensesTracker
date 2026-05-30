import jsPDF from "jspdf";
import { IIncome } from "../models/Income";
import { IExpense } from "../models/Expense";

export const generateReportPdf = async (userId: string, incomes: IIncome[], expenses: IExpense[]) => {
  const incomeTotal = incomes.reduce((sum, item) => sum + item.amount, 0);
  const expenseTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
  const savings = incomeTotal - expenseTotal;
  const doc = new jsPDF({ orientation: "portrait" });

  doc.setFontSize(22);
  doc.text("Smart Expense Tracker", 15, 20);
  doc.setFontSize(14);
  doc.text(`Monthly Summary Report`, 15, 34);
  doc.text(`User ID: ${userId}`, 15, 44);

  doc.setFontSize(12);
  doc.text(`Total Income: ₹${incomeTotal.toFixed(2)}`, 15, 60);
  doc.text(`Total Expense: ₹${expenseTotal.toFixed(2)}`, 15, 70);
  doc.text(`Savings: ₹${savings.toFixed(2)}`, 15, 80);

  doc.text("Expense Breakdown:", 15, 95);
  expenses.slice(0, 8).forEach((item, index) => {
    doc.text(`${item.date.toDateString()} - ${item.title} - ₹${item.amount.toFixed(2)}`, 15, 105 + index * 8);
  });

  return doc.output("arraybuffer");
};
