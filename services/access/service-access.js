require('dotenv').config();
const express = require('express');
const cors = require('cors');
const controller = require('../../dist/backend/controllers/accessController');

const app = express();
app.use(cors());
app.use(express.json());

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res)).then(result => { if (!res.headersSent) res.json(result); }).catch(err => { console.error('[Access Service] Error', err); res.status(400).json({ message: err.message }); });
};

app.get('/api/access-levels', asyncHandler(async (req, res) => controller.getAccessLevels()));

const PORT = process.env.SERVICE_ACCESS_PORT || process.env.PORT || 3015;
app.listen(PORT, () => console.log(`🔐 Access service running on port ${PORT}`));
