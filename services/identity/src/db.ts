import sqlite3 from 'sqlite3';
import { SystemUser, Beneficiary, PettyCashHolder, Role } from './types';

class Database {
    private db: sqlite3.Database;
    private static instance: Database;

    private constructor() {
        this.db = new sqlite3.Database(':memory:');
        this.initializeTables();
    }

    public static getInstance(): Database {
        if (!Database.instance) {
            Database.instance = new Database();
        }
        return Database.instance;
    }

    private initializeTables() {
        this.db.serialize(() => {
            // SystemUsers table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS system_users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT UNIQUE,
                    password TEXT,
                    status TEXT,
                    forcePasswordChange BOOLEAN,
                    passwordNeverExpires BOOLEAN
                )
            `);

            // Beneficiaries table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS beneficiaries (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT,
                    status TEXT
                )
            `);

            // PettyCashHolders table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS petty_cash_holders (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT,
                    pettyCashLimit DECIMAL(10,2)
                )
            `);

            // Roles table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS roles (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT,
                    status TEXT,
                    userCount INTEGER DEFAULT 0
                )
            `);
        });
    }

    // SystemUsers methods
    async getSystemUsers(): Promise<SystemUser[]> {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM system_users', (err, rows) => {
                if (err) reject(err);
                else resolve(rows as SystemUser[]);
            });
        });
    }

    async addSystemUser(user: Omit<SystemUser, 'id'>): Promise<SystemUser> {
        return new Promise((resolve, reject) => {
            const stmt = this.db.prepare(
                'INSERT INTO system_users (username, password, status, forcePasswordChange, passwordNeverExpires) VALUES (?, ?, ?, ?, ?)'
            );
            stmt.run(
                [user.username, user.password, user.status, user.forcePasswordChange, user.passwordNeverExpires],
                function(err) {
                    if (err) reject(err);
                    else resolve({ ...user, id: this.lastID });
                }
            );
        });
    }

    // Similar methods for other entities...
}

export const db = Database.getInstance();