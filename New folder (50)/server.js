// This server implements the user's plan for a local, offline-first backend.
// It uses SQLite for persistent user authentication as requested.
// For other data (projects, requests, etc.), it uses the existing in-memory mock backend
// to ensure the application remains fully functional without a full database migration.

const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');

// Since this is a JS server, we use the compiled JS output from the TS virtual backend.
// In a real project, you'd run `tsc` to generate these files. For this environment, we will mock the require.
// We are dynamically requiring the controllers to avoid a complex build setup.
// This is a simplified approach for demonstration.
const { virtualApi } = require('./dist/backend/api');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('dist'));

// --- SQLite Setup for Authentication ---
const dbPath = process.env.DATABASE_PATH || './localdb.sqlite';
const JWT_SECRET = process.env.JWT_SECRET || 'mysecret';
const db = new sqlite3.Database(dbPath);

const initialUsersForAuth = [
    { id: 1, username: 'ali.ahmadi', password: 'password' },
    { id: 6, username: 'admin', password: 'password' },
    { id: 7, username: 'sara.ahmadi', password: 'password' },
    { id: 8, username: 'ali.rezaei', password: 'password' },
    { id: 9, username: 'maryam.hosseini', password: 'password' },
    { id: 10, username: 'reza.ghasemi', password: 'password' },
    { id: 4, username: 'roohollah.j', password: 'password' },
    { id: 5, username: 'mohsen.s', password: 'password' },
];

// Create users table and seed it if it doesn't exist
db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY,
        username TEXT UNIQUE,
        password TEXT
      )
    `);

    const stmt = db.prepare("INSERT OR IGNORE INTO users (id, username, password) VALUES (?, ?, ?)");
    const saltRounds = 10;
    initialUsersForAuth.forEach(user => {
        bcrypt.hash(user.password, saltRounds, (err, hash) => {
            if (!err) {
                stmt.run(user.id, user.username, hash);
            }
        });
    });
    stmt.finalize();
    console.log("✅ SQLite user database is ready.");
});

// --- API Routes ---

// New Authentication Routes from User's Plan
app.post("/api/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required." });
  }
  const hashed = await bcrypt.hash(password, 10);
  db.run(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, hashed],
    function (err) {
      if (err) return res.status(400).json({ message: "User already exists" });
      res.status(201).json({ id: this.lastID, username });
    }
  );
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  db.get("SELECT * FROM users WHERE username = ?", [username], async (err, user) => {
    if (err || !user) return res.status(401).json({ message: "Invalid credentials" });
    
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    // Find full user details from the in-memory DB to return to client
    const allSystemUsers = await virtualApi.identity.getSystemUsers();
    const fullUserDetails = allSystemUsers.find(u => u.id === user.id);

    if (!fullUserDetails) {
        return res.status(404).json({ message: "User details not found after authentication." });
    }
    
    const token = jwt.sign({ id: user.id, username }, JWT_SECRET, { expiresIn: "8h" });
    // Return both token and full user object to satisfy client expectations
    res.json({ token, user: fullUserDetails });
  });
});

// --- Integrating Existing Mock API Endpoints ---
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(error => {
        console.error(`Error in ${req.method} ${req.path}:`, error);
        res.status(400).json({ message: error.message });
    });
};

// Map virtual API controllers to Express routes
Object.keys(virtualApi).forEach(apiKey => {
    const controller = virtualApi[apiKey];
    Object.keys(controller).forEach(methodKey => {
        // This is a simplified mapping. A real app would have more specific routes.
        // Example: virtualApi.identity.getSystemUsers -> GET /api/users
        // Example: virtualApi.request.getRequestDetails -> GET /api/requests/:id
        
        if (methodKey.startsWith('get')) {
            const endpoint = methodKey.substring(3).toLowerCase();
            if (endpoint.includes('details') || endpoint.includes('letter')) {
                 app.get(`/api/${endpoint.replace('details', 's/:id').replace('letter','letters/:id')}`, asyncHandler(async (req, res) => res.json(await controller[methodKey](req.params.id))));
            } else {
                 app.get(`/api/${endpoint}`, asyncHandler(async (req, res) => res.json(await controller[methodKey](req.query))));
            }
        }
        if (methodKey.startsWith('add') || methodKey.startsWith('send') || methodKey.startsWith('updateAll')) {
            const endpoint = methodKey.substring(3).toLowerCase();
             app.post(`/api/${endpoint}`, asyncHandler(async (req, res) => res.status(201).json(await controller[methodKey](req.body))));
        }
         if (methodKey.startsWith('update')) {
            const endpoint = methodKey.substring(6).toLowerCase();
             app.put(`/api/${endpoint}/:id`, asyncHandler(async (req, res) => res.json(await controller[methodKey]({ ...req.body, id: req.params.id }))));
        }
         if (methodKey.startsWith('delete')) {
            const endpoint = methodKey.substring(6).toLowerCase();
             app.delete(`/api/${endpoint}/:id`, asyncHandler(async (req, res) => res.json(await controller[methodKey](req.params.id))));
        }
    });
});

// Special routes from the old server that don't fit the pattern
app.get('/api/users', asyncHandler(async (req, res) => res.json(await virtualApi.identity.getSystemUsers())));
app.post('/api/requests/:id/approve', asyncHandler(async (req, res) => res.json(await virtualApi.request.approveRequestStep(req.params.id))));
app.post('/api/requests', asyncHandler(async (req, res) => res.status(201).json(await virtualApi.request.addRequest(req.body.requestData, req.body.invoicesData))));
app.post('/api/notifications/:id/read', asyncHandler(async(req, res) => res.json(await virtualApi.notification.markNotificationAsRead(req.params.id))));
app.post('/api/notifications/read-all', asyncHandler(async(req, res) => res.json(await virtualApi.notification.markAllNotificationsAsRead())));
app.post('/api/analysis', asyncHandler(async(req, res) => res.json(await virtualApi.analysis.getAnalysis(req.body.question))));
app.get('/api/analysis/templates', asyncHandler(async (req, res) => res.json(await virtualApi.analysis.getTemplates())));


// Fallback to serving the client's index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});


// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running locally on http://localhost:${PORT}`);
});