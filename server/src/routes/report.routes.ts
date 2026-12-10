import { Router } from "express";

import {
  authenticate,
  getAuthenticatedUserId,
} from "../middleware/auth.middleware.ts";
import {
  validateParams,
  validateQuery,
} from "../middleware/validate.middleware.ts";
import {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReportArchive,
  getMonthlyReportByYearMonth,
} from "../services/report.service.ts";
import {
  dailyReportQuerySchema,
  monthToDateQuerySchema,
  monthlyReportParamsSchema,
  type DailyReportQueryInput,
  type MonthToDateQueryInput,
} from "../validators/report.validator.ts";

const router = Router();

router.use(authenticate);

// Daily report for selected date (defaults to today)
router.get("/daily", validateQuery(dailyReportQuerySchema), async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const query = res.locals.query as DailyReportQueryInput;
  const report = await getDailyReport(userId, query.date);

  res.status(200).json({
    success: true,
    message: "Daily report retrieved successfully",
    data: report,
  });
});

// Month-to-date / custom date range report (defaults to 1st of current month through today)
router.get(
  "/month-to-date",
  validateQuery(monthToDateQuerySchema),
  async (req, res) => {
    const userId = getAuthenticatedUserId(req);
    const query = res.locals.query as MonthToDateQueryInput;
    const report = await getMonthToDateReport(
      userId,
      query.startDate,
      query.endDate
    );

    res.status(200).json({
      success: true,
      message: "Month-to-date report retrieved successfully",
      data: report,
    });
  }
);

// Available months with daily report counts (descending)
router.get("/monthly", async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const months = await getMonthlyReportArchive(userId);

  res.status(200).json({
    success: true,
    message: "Monthly reports archive retrieved successfully",
    data: { months },
  });
});

// All daily reports for a specific year and month (descending by date)
router.get(
  "/monthly/:year/:month",
  validateParams(monthlyReportParamsSchema),
  async (req, res) => {
    const userId = getAuthenticatedUserId(req);
    const year = Number(req.params.year);
    const month = Number(req.params.month);
    const report = await getMonthlyReportByYearMonth(userId, year, month);

    res.status(200).json({
      success: true,
      message: "Month-wise daily reports retrieved successfully",
      data: report,
    });
  }
);

export default router;
