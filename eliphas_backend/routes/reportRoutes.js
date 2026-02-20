import express from "express";

import {

dailyReport,
weeklyReport,
monthlyReport,
yearlyReport,
customReport,

exportDailyExcel,
exportWeeklyExcel,
exportMonthlyExcel,
exportYearlyExcel

} from "../controllers/reportController.js";

const router = express.Router();

router.get("/daily", dailyReport);
router.get("/weekly", weeklyReport);
router.get("/monthly", monthlyReport);
router.get("/yearly", yearlyReport);
router.get("/custom", customReport);

router.get("/daily-excel", exportDailyExcel);
router.get("/weekly-excel", exportWeeklyExcel);
router.get("/monthly-excel", exportMonthlyExcel);
router.get("/yearly-excel", exportYearlyExcel);

export default router;