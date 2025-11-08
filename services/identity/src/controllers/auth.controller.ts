import { Request, Response } from 'express';
import * as bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { db } from '../db';
import { SystemUser, AuthResponse } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export class AuthController {
    static async login(req: Request, res: Response) {
        try {
            const username = String(req.body.username || '').toLowerCase();
            const password = String(req.body.password || '');

            // Get user from database
            const users = await db.getSystemUsers();
            const user = users.find((u: any) => u.username?.toLowerCase() === username);

            if (!user) {
                return res.status(401).json({ error: 'نام کاربری یا رمز عبور اشتباه است.' });
            }

            if (user.status === 'inactive') {
                return res.status(401).json({ error: 'حساب کاربری شما غیرفعال است.' });
            }

            // Check password
            if (!user.password) {
                return res.status(401).json({ error: 'نام کاربری یا رمز عبور اشتباه است.' });
            }
            const isValid = await bcrypt.compare(password, user.password);
            if (!isValid) {
                return res.status(401).json({ error: 'نام کاربری یا رمز عبور اشتباه است.' });
            }

            // Generate token
            const token = jwt.sign(
                { userId: user.id, username: user.username },
                JWT_SECRET,
                { expiresIn: '24h' }
            );

            // Remove password from response
            const { password: _, ...userWithoutPassword } = user;
            
            const response: AuthResponse = {
                user: userWithoutPassword,
                token
            };

            res.json(response);
        } catch (error) {
            res.status(500).json({ error: 'خطا در احراز هویت' });
        }
    }

    static async getSystemUsers(req: Request, res: Response) {
        try {
            const users = await db.getSystemUsers();
            // Remove passwords from response
            const sanitizedUsers = users.map(({ password, ...user }) => user);
            res.json(sanitizedUsers);
        } catch (error) {
            res.status(500).json({ error: 'خطا در دریافت لیست کاربران' });
        }
    }

    static async addSystemUser(req: Request, res: Response) {
        try {
            const userData: Omit<SystemUser, 'id'> = req.body;
            
            // Hash password if provided
            if (userData.password) {
                const salt = await bcrypt.genSalt(10);
                userData.password = await bcrypt.hash(userData.password, salt);
            }

            const newUser = await db.addSystemUser(userData);
            const { password, ...userWithoutPassword } = newUser;
            
            res.status(201).json(userWithoutPassword);
        } catch (error) {
            res.status(500).json({ error: 'خطا در ایجاد کاربر جدید' });
        }
    }

    // Add other controller methods for user management...
}