import express from "express";
import { authenticateJWT, AuthRequest } from "../middleware/auth";
import {
  getMonthlyReport,
  getLatestReports,
  getReportHistory,
  compareMonthlyReports,
  getYearlySummary,
  getAvailableReportMonths
} from "../services/monthlyReportService";
import { generateMonthlyReportPdf } from "../utils/reportPdfGenerator";

const router = express.Router();
router.use(authenticateJWT);

const parseNumber = (value: any, fallback: number) => {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

router.get("/", async (req: AuthRequest, res, next) => {
  try {
    const month = parseNumber(req.query.month, new Date().getMonth() + 1);
    const year = parseNumber(req.query.year, new Date().getFullYear());
    const report = await getMonthlyReport(req.user!.id, month, year);
    res.json(report);
  } catch (error) {
    next(error);
  }
});

router.get("/latest", async (req: AuthRequest, res, next) => {
  try {
    const limit = parseNumber(req.query.limit, 6);
    const reports = await getLatestReports(req.user!.id, limit);
    res.json({ reports });
  } catch (error) {
    next(error);
  }
});

router.get("/history", async (req: AuthRequest, res, next) => {
  try {
    const page = parseNumber(req.query.page, 1);
    const limit = parseNumber(req.query.limit, 10);
    const year = req.query.year ? parseNumber(req.query.year, new Date().getFullYear()) : undefined;
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const sortBy = typeof req.query.sortBy === "string" ? req.query.sortBy : "year";
    const sortOrder = req.query.sortOrder === "asc" ? "asc" : "desc";

    const history = await getReportHistory(req.user!.id, { page, limit, year, search, sortBy, sortOrder });
    res.json(history);
  } catch (error) {
    next(error);
  }
});

router.get("/compare", async (req: AuthRequest, res, next) => {
  try {
    const month1 = parseNumber(req.query.month1, 0);
    const year1 = parseNumber(req.query.year1, 0);
    const month2 = parseNumber(req.query.month2, 0);
    const year2 = parseNumber(req.query.year2, 0);

    if (!month1 || !year1 || !month2 || !year2) {
      return res.status(400).json({ message: "Comparison requires month1, year1, month2, and year2." });
    }

    const comparison = await compareMonthlyReports(req.user!.id, month1, year1, month2, year2);
    res.json(comparison);
  } catch (error) {
    next(error);
  }
});

router.get("/yearly", async (req: AuthRequest, res, next) => {
  try {
    const year = parseNumber(req.query.year, new Date().getFullYear());
    const summary = await getYearlySummary(req.user!.id, year);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

router.get("/months", async (req: AuthRequest, res, next) => {
  try {
    const months = await getAvailableReportMonths(req.user!.id);
    res.json({ months });
  } catch (error) {
    next(error);
  }
});

router.get("/pdf", async (req: AuthRequest, res, next) => {
  try {
    const month = parseNumber(req.query.month, new Date().getMonth() + 1);
    const year = parseNumber(req.query.year, new Date().getFullYear());
    const report = await getMonthlyReport(req.user!.id, month, year);
    const pdfBuffer = Buffer.from(await generateMonthlyReportPdf(report));

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=monthly-report-${report.monthLabel.replace(/ /g, "-")}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
});

export default router;
