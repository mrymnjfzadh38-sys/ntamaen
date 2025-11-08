require('dotenv').config();
const express = require('express');
const cors = require('cors');
const controller = require('../../dist/backend/controllers/automationController');

const app = express();
app.use(cors());
app.use(express.json());

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res)).then(result => { if (!res.headersSent) res.json(result); }).catch(err => { console.error('[Automation Service] Error', err); res.status(400).json({ message: err.message }); });
};

app.get('/api/automation/inbox', asyncHandler(async (req, res) => controller.getInboxLetters(6)));
app.get('/api/automation/letters/:id', asyncHandler(async (req, res) => controller.getLetterDetails(Number(req.params.id), 6)));
app.post('/api/automation/letters', asyncHandler(async (req, res) => { const result = controller.sendLetter(req.body); res.status(201).json(result); }));
app.get('/api/automation/templates', asyncHandler(async (req, res) => controller.getLetterTemplates()));
app.post('/api/automation/templates', asyncHandler(async (req, res) => { const result = controller.addLetterTemplate(req.body); res.status(201).json(result); }));
app.delete('/api/automation/templates/:id', asyncHandler(async (req, res) => controller.deleteLetterTemplate(Number(req.params.id))));

const PORT = process.env.SERVICE_AUTOMATION_PORT || process.env.PORT || 3022;
app.listen(PORT, () => console.log(`✉️ Automation service running on port ${PORT}`));
