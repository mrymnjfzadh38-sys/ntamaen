const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
// Prefer central SERVICE_CONTRACTS_PORT from the root .env, fall back to PORT or 3004
const PORT = process.env.SERVICE_CONTRACTS_PORT || process.env.PORT || 3004;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'contracts' });
});

app.get('/api/contracts', (req, res) => {
  res.json([
    { id: 1, title: 'قرارداد نمونه', status: 'active' }
  ]);
});

app.listen(PORT, () => {
  console.log(`Contracts service running on port ${PORT}`);
});
