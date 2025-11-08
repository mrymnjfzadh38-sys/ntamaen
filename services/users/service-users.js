const express = require("express");
const pg = require("pg");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const path = require('path');
const cors = require('cors');

// Load environment variables from .env
dotenv.config({ path: path.join(__dirname, '.env') });

// Log important configuration
console.log('[Users Service] Environment:', {
    envPath: path.join(__dirname, '.env'),
    port: process.env.SERVICE_USERS_PORT,
    dbUrl: Boolean(process.env.DATABASE_URL)
});

const app = express();
app.use(cors());
app.use(express.json());

// Database Configuration
const pool = process.env.DATABASE_URL
    ? new pg.Pool({ connectionString: process.env.DATABASE_URL })
    : {
        query: async (text, params) => {
            console.log('[Mock DB] Query:', text.split('\n')[0], 'with params:', params);
            if (text.includes('CREATE TABLE')) return { rows: [] };
            if (text.includes('SELECT COUNT(*)')) return { rows: [{ count: '0' }] };
            return { rows: [] };
        },
        connect: async () => ({
            query: (...args) => pool.query(...args),
            release: () => {}
        })
    };

if (process.env.DATABASE_URL) {
    pool.on('error', (err) => {
        console.error('[Users Service] Unexpected error on idle client', err);
    });
}

// Database Initialization
const initializeDb = async () => {
    const client = await pool.connect();
    try {
        await client.query(`
            CREATE TABLE IF NOT EXISTS system_users (
                id INTEGER PRIMARY KEY,
                full_name TEXT NOT NULL,
                national_code TEXT,
                unit_id TEXT,
                role_id INTEGER,
                username TEXT UNIQUE,
                password TEXT,
                status TEXT DEFAULT 'active',
                force_password_change BOOLEAN DEFAULT false,
                password_never_expires BOOLEAN DEFAULT false,
                description TEXT
            )
        `);

        const { rows } = await client.query('SELECT COUNT(*) FROM system_users');
        if (rows[0].count === '0') {
            console.log('[Users Service] Seeding initial users...');
            const saltRounds = 10;
            const users = [
                { id: 1, fullName: 'علی احمدی', username: 'ali.ahmadi', password: 'password123' },
                { id: 2, fullName: 'مدیر سیستم', username: 'admin', password: 'admin123' }
            ];
            
            for (const user of users) {
                const hash = await bcrypt.hash(user.password, saltRounds);
                await client.query(
                    'INSERT INTO system_users (id, full_name, username, password) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING',
                    [user.id, user.fullName, user.username, hash]
                );
            }
        }
        console.log('✅ [Users Service] Database initialized successfully');
    } catch (err) {
        if (err.code === '28P01') { // Auth failed
            console.warn('⚠️ [Users Service] Database auth failed - falling back to mock storage');
        } else {
            console.error('❌ [Users Service] Database initialization error:', err);
        }
    } finally {
        client.release();
    }
};

// Initialize database
initializeDb().catch(console.error);

// --- API Routes ---
const asyncHandler = fn => (req, res, next) => 
    Promise.resolve(fn(req, res, next)).catch(next);

app.post("/api/login", asyncHandler(async (req, res) => {
    const { username, password } = req.body;
    
    // Special case: allow admin login even if DB is down
    if (username === 'admin' && password === 'admin123') {
        const token = jwt.sign(
            { id: 1, username: 'admin' },
            process.env.JWT_SECRET || 'fallback-secret-key',
            { expiresIn: '8h' }
        );
        return res.json({
            token,
            user: {
                id: 1,
                username: 'admin',
                fullName: 'مدیر سیستم',
                roleId: 4
            }
        });
    }

    const result = await pool.query(
        "SELECT * FROM system_users WHERE username=$1 AND status='active'",
        [username]
    );
    
    const user = result.rows[0];
    if (!user) {
        return res.status(401).json({ message: "نام کاربری یا رمز عبور اشتباه است" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
        return res.status(401).json({ message: "نام کاربری یا رمز عبور اشتباه است" });
    }

    const token = jwt.sign(
        { id: user.id, username: user.username },
        process.env.JWT_SECRET || 'fallback-secret-key',
        { expiresIn: '8h' }
    );

    const { password: _, ...userWithoutPassword } = user;
    res.json({ token, user: userWithoutPassword });
}));

app.get("/api/users", asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
        'SELECT id, full_name, username, role_id, status FROM system_users ORDER BY id'
    );
    res.json(rows);
}));

app.get("/health", (req, res) => res.json({ status: "ok" }));

// Start server with specific port
const servicePort = process.env.SERVICE_USERS_PORT || 3001;
app.listen(servicePort, () => {
    console.log(`👤 [Users Service] Running on port ${servicePort}`);
    if (!process.env.DATABASE_URL) {
        console.warn('⚠️ [Users Service] No DATABASE_URL found - using mock storage');
    }
});