const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
// Prefer central SERVICE_PROJECTS_PORT from the root .env, fall back to PORT or 3003
const PORT = process.env.SERVICE_PROJECTS_PORT || process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'projects' });
});

// Project routes
app.get('/api/projects', (req, res) => {
  // Implementation similar to virtual backend
  res.json([
    {
      id: 1,
      name: 'پروژه نمونه',
      status: 'در حال اجرا'
    }
  ]);
});

app.listen(PORT, () => {
  console.log(`Projects service running on port ${PORT}`);
});