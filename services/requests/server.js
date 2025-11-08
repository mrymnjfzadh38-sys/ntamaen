const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.SERVICE_REQUESTS_PORT || process.env.PORT || 3005;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'requests' });
});

app.get('/api/requests', (req, res) => {
  res.json([
    { id: 1, type: 'leave', title: 'درخواست مرخصی' }
  ]);
});

app.listen(PORT, () => {
  console.log(`Requests service running on port ${PORT}`);
});
