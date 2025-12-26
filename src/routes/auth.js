import express from 'express';
import {
  register,
  login,
  verifyToken
} from '../controllers/authController.js';

const router = express.Router();

// POST /auth/register - Registrar novo usuário
router.post('/register', register);

// POST /auth/login - Login
router.post('/login', login);

// GET /auth/verify - Verificar token
router.get('/verify', verifyToken);

export default router;

