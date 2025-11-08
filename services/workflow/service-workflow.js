require('dotenv').config();
const express = require('express');
const cors = require('cors');
const controller = require('../../dist/backend/controllers/workflowController');

const app = express();
app.use(cors());
app.use(express.json());

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res)).then(result => { if (!res.headersSent) res.json(result); }).catch(err => { console.error('[Workflow Service] Error', err); res.status(400).json({ message: err.message }); });
};

app.get('/api/request-types', asyncHandler(async (req, res) => controller.getRequestTypes()));
app.get('/api/workflows', asyncHandler(async (req, res) => controller.getWorkflows()));

const PORT = process.env.SERVICE_WORKFLOW_PORT || process.env.PORT || 3013;
app.listen(PORT, () => console.log(`🔁 Workflow service running on port ${PORT}`));
