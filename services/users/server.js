const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
// Prefer central SERVICE_USERS_PORT from the root .env, fall back to PORT or 3001
const PORT = process.env.SERVICE_USERS_PORT || process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'users' });
});

// User authentication routes
app.post('/api/auth/login', (req, res) => {
  // Implementation similar to virtual backend
  const { username, password } = req.body;
  // Add your authentication logic here
  res.json({ token: 'sample-token' });
});

app.get('/api/users/me', (req, res) => {
  // Get current user info
  res.json({
    id: 1,
    username: 'test_user',
    email: 'test@example.com'
  });
});

app.listen(PORT, () => {
  console.log(`Users service running on port ${PORT}`);
});