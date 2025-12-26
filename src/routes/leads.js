import express from 'express';
import {
  createLead,
  listLeads,
  updateLeadStatus
} from '../controllers/leadsController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Todas as rotas de leads requerem autenticação
router.use(authenticate);

// POST /leads - Criar lead
router.post('/', createLead);

// GET /leads - Listar leads
router.get('/', listLeads);

// PATCH /leads/:id/status - Atualizar status do lead
router.patch('/:id/status', updateLeadStatus);

export default router;

