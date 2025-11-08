require('dotenv').config();
const express = require('express');
const cors = require('cors');
const controller = require('../../dist/backend/controllers/financialResourceController');

const app = express();
app.use(cors());
app.use(express.json());

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res)).then(result => { if (!res.headersSent) res.json(result); }).catch(err => { console.error('[FinancialResource Service] Error', err); res.status(400).json({ message: err.message }); });
};

app.get('/api/financial-resources', asyncHandler(async (req, res) => controller.getFinancialResources()));

const PORT = process.env.SERVICE_FINANCIALRESOURCE_PORT || process.env.PORT || 3016;
app.listen(PORT, () => console.log(`💰 FinancialResource service running on port ${PORT}`));
