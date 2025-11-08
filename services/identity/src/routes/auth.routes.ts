import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';

const router = Router();

// Authentication routes
router.post('/login', AuthController.login);

// User management routes
router.get('/users', AuthController.getSystemUsers);
router.post('/users', AuthController.addSystemUser);

export default router;