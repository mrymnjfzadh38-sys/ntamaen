require('dotenv').config();
const express = require('express');
const cors = require('cors');
const controller = require('../../dist/backend/controllers/reportController');

const app = express();
app.use(cors());
app.use(express.json());

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res)).then(result => { if (!res.headersSent) res.json(result); }).catch(err => { console.error('[Report Service] Error', err); res.status(400).json({ message: err.message }); });
};

app.get('/api/reports/project-financial-summary', asyncHandler(async (req, res) => controller.getProjectFinancialSummary()));
app.get('/api/reports/status-distribution', asyncHandler(async (req, res) => controller.getStatusDistribution()));
app.get('/api/reports/monthly-request-volume', asyncHandler(async (req, res) => controller.getMonthlyRequestVolume()));
app.get('/api/invoice-items/search', asyncHandler(async (req, res) => controller.searchInvoiceItems(req.query)));

const PORT = process.env.SERVICE_REPORT_PORT || process.env.PORT || 3021;
app.listen(PORT, () => console.log(`📈 Report service running on port ${PORT}`));
