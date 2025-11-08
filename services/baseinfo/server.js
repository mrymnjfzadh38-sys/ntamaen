const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.SERVICE_BASEINFO_PORT || process.env.PORT || 3006;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'baseinfo' });
});

app.get('/api/org-units', (req, res) => {
  res.json([
    { id: 1, name: 'واحد نمونه' }
  ]);
});

app.listen(PORT, () => {
  console.log(`BaseInfo service running on port ${PORT}`);
});
