import Billing from "../models/Billing.js";
import ExcelJS from "exceljs";


// =====================================================
// COMMON FUNCTION: CALCULATE TOTALS
// =====================================================

const calculateTotals = (data) => {

  let totalCompanyFare = 0;
  let totalClientFare = 0;

  data.forEach(item => {

    totalCompanyFare += Number(item.companyFare || 0);
    totalClientFare += Number(item.clientFare || 0);

  });

  return { totalCompanyFare, totalClientFare };

};


// =====================================================
// COMMON FUNCTION: GENERATE EXCEL
// =====================================================

const generateExcel = async (res, data, fileName) => {

  try {

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Billing Report");

    worksheet.columns = [

      { header: "Client Name", key: "clientName", width: 20 },
      { header: "Company Name", key: "companyName", width: 20 },
      { header: "Phone Number", key: "phoneNumber", width: 15 },
      { header: "Vehicle Number", key: "vehicleNumber", width: 15 },
      { header: "Challan Number", key: "challanNumber", width: 15 },
      { header: "From Location", key: "fromLocation", width: 15 },
      { header: "To Location", key: "toLocation", width: 15 },
      { header: "Company Fare", key: "companyFare", width: 15 },
      { header: "Client Fare", key: "clientFare", width: 15 },
      { header: "Created By", key: "createdBy", width: 15 },
      { header: "Date", key: "createdAt", width: 20 }

    ];

    let grandCompanyFare = 0;
    let grandClientFare = 0;

    data.forEach(item => {

      worksheet.addRow({

        clientName: item.clientName || "",
        companyName: item.companyName || "",
        phoneNumber: item.phoneNumber || "",
        vehicleNumber: item.vehicleNumber || "",
        challanNumber: item.challanNumber || "",
        fromLocation: item.fromLocation || "",
        toLocation: item.toLocation || "",
        companyFare: Number(item.companyFare || 0),
        clientFare: Number(item.clientFare || 0),
        createdBy: item.createdBy || "",
        createdAt: item.createdAt
          ? new Date(item.createdAt).toLocaleString()
          : ""

      });

      grandCompanyFare += Number(item.companyFare || 0);
      grandClientFare += Number(item.clientFare || 0);

    });

    worksheet.addRow([]);

    const totalRow = worksheet.addRow([
      "GRAND TOTAL",
      "",
      "",
      "",
      "",
      "",
      "",
      grandCompanyFare,
      grandClientFare
    ]);

    totalRow.font = { bold: true, size: 14 };

    const buffer = await workbook.xlsx.writeBuffer();

    res.set({
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        `attachment; filename="${fileName}"`,
      "Content-Length": buffer.length
    });

    return res.end(buffer);

  }
  catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Excel generation failed"
    });

  }

};


// =====================================================
// COMMON FUNCTION: GENERATE GROUPED EXCEL
// =====================================================

const generateGroupedExcel = async (
  res,
  groupedData,
  fileName,
  groupLabel
) => {

  try {

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Billing Report");

    worksheet.columns = [

      { header: "Client Name", key: "clientName", width: 20 },
      { header: "Company Name", key: "companyName", width: 20 },
      { header: "Phone Number", key: "phoneNumber", width: 15 },
      { header: "Vehicle Number", key: "vehicleNumber", width: 15 },
      { header: "Challan Number", key: "challanNumber", width: 15 },
      { header: "From Location", key: "fromLocation", width: 15 },
      { header: "To Location", key: "toLocation", width: 15 },
      { header: "Company Fare", key: "companyFare", width: 15 },
      { header: "Client Fare", key: "clientFare", width: 15 },
      { header: "Created By", key: "createdBy", width: 15 },
      { header: "Date", key: "createdAt", width: 20 }

    ];

    let grandCompanyFare = 0;
    let grandClientFare = 0;

    for (const group in groupedData) {

      worksheet.addRow([]);

      const title = worksheet.addRow([`${groupLabel}: ${group}`]);

      title.font = { bold: true, size: 14 };

      let groupCompanyFare = 0;
      let groupClientFare = 0;

      groupedData[group].forEach(item => {

        worksheet.addRow({

          clientName: item.clientName || "",
          companyName: item.companyName || "",
          phoneNumber: item.phoneNumber || "",
          vehicleNumber: item.vehicleNumber || "",
          challanNumber: item.challanNumber || "",
          fromLocation: item.fromLocation || "",
          toLocation: item.toLocation || "",
          companyFare: Number(item.companyFare || 0),
          clientFare: Number(item.clientFare || 0),
          createdBy: item.createdBy || "",
          createdAt: new Date(item.createdAt).toLocaleString()

        });

        groupCompanyFare += Number(item.companyFare || 0);
        groupClientFare += Number(item.clientFare || 0);

      });

      grandCompanyFare += groupCompanyFare;
      grandClientFare += groupClientFare;

      const groupTotal = worksheet.addRow([
        `${group} TOTAL`,
        "",
        "",
        "",
        "",
        "",
        "",
        groupCompanyFare,
        groupClientFare
      ]);

      groupTotal.font = { bold: true };

    }

    worksheet.addRow([]);

    const grandTotal = worksheet.addRow([
      "GRAND TOTAL",
      "",
      "",
      "",
      "",
      "",
      "",
      grandCompanyFare,
      grandClientFare
    ]);

    grandTotal.font = { bold: true, size: 16 };

    const buffer = await workbook.xlsx.writeBuffer();

    res.set({
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        `attachment; filename="${fileName}"`,
      "Content-Length": buffer.length
    });

    return res.end(buffer);

  }
  catch (error) {

    res.status(500).json({
      message: "Excel generation failed"
    });

  }

};


// =====================================================
// DAILY REPORT
// =====================================================

export const dailyReport = async (req, res) => {

  try {

    const start = new Date();
    start.setHours(0,0,0,0);

    const end = new Date();
    end.setHours(23,59,59,999);

    const data = await Billing.find({
      createdAt: { $gte: start, $lte: end }
    }).sort({ createdAt: -1 });

    const totals = calculateTotals(data);

    res.json({
      success: true,
      ...totals,
      count: data.length,
      data
    });

  }
  catch (error) {

    res.status(500).json({ message: error.message });

  }

};


// =====================================================
// WEEKLY REPORT
// =====================================================

export const weeklyReport = async (req, res) => {

  try {

    const end = new Date();

    const start = new Date();
    start.setDate(start.getDate() - 7);

    const data = await Billing.find({
      createdAt: { $gte: start, $lte: end }
    });

    const totals = calculateTotals(data);

    res.json({
      success: true,
      ...totals,
      count: data.length,
      data
    });

  }
  catch (error) {

    res.status(500).json({ message: error.message });

  }

};


// =====================================================
// MONTHLY REPORT
// =====================================================

export const monthlyReport = async (req, res) => {

  try {

    const now = new Date();

    const start = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const end = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      1
    );

    const data = await Billing.find({
      createdAt: { $gte: start, $lt: end }
    });

    const totals = calculateTotals(data);

    res.json({
      success: true,
      ...totals,
      count: data.length,
      data
    });

  }
  catch (error) {

    res.status(500).json({ message: error.message });

  }

};


// =====================================================
// YEARLY REPORT
// =====================================================

export const yearlyReport = async (req, res) => {

  try {

    const now = new Date();

    const start = new Date(now.getFullYear(), 0, 1);

    const end = new Date(now.getFullYear()+1, 0, 1);

    const data = await Billing.find({
      createdAt: { $gte: start, $lt: end }
    });

    const totals = calculateTotals(data);

    res.json({
      success: true,
      ...totals,
      count: data.length,
      data
    });

  }
  catch (error) {

    res.status(500).json({ message: error.message });

  }

};


// =====================================================
// CUSTOM REPORT
// =====================================================

export const customReport = async (req, res) => {

  try {

    const { from, to } = req.query;

    const start = new Date(from);
    start.setHours(0,0,0,0);

    const end = new Date(to);
    end.setHours(23,59,59,999);

    const data = await Billing.find({
      createdAt: { $gte: start, $lte: end }
    });

    const totals = calculateTotals(data);

    res.json({
      success: true,
      ...totals,
      count: data.length,
      data
    });

  }
  catch (error) {

    res.status(500).json({ message: error.message });

  }

};


// =====================================================
// EXCEL EXPORTS
// =====================================================

export const exportDailyExcel = async (req,res)=>{
  const data = await Billing.find({});
  await generateExcel(res,data,"billing_daily.xlsx");
};

export const exportWeeklyExcel = async (req,res)=>{
  const data = await Billing.find({});
  await generateExcel(res,data,"billing_weekly.xlsx");
};

export const exportMonthlyExcel = async (req,res)=>{
  const data = await Billing.find({});
  await generateExcel(res,data,"billing_monthly.xlsx");
};

export const exportYearlyExcel = async (req,res)=>{
  const data = await Billing.find({});
  await generateExcel(res,data,"billing_yearly.xlsx");
};