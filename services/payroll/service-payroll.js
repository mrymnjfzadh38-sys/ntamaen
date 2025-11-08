require('dotenv').config();
const express = require('express');
const cors = require('cors');
const controller = require('../../dist/backend/controllers/payrollController');

const app = express();
app.use(cors());
app.use(express.json());

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res)).then(result => { if (!res.headersSent) res.json(result); }).catch(err => { console.error('[Payroll Service] Error', err); res.status(400).json({ message: err.message }); });
};

app.get('/api/payrolls', asyncHandler(async (req, res) => controller.getPayrolls()));
app.get('/api/payrolls/:id', asyncHandler(async (req, res) => controller.getPayrollDetails(Number(req.params.id))));

const PORT = process.env.SERVICE_PAYROLL_PORT || process.env.PORT || 3020;
app.listen(PORT, () => console.log(`💼 Payroll service running on port ${PORT}`));
