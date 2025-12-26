import express from 'express';
import {
  createLead,
  listLeads,
  updateLeadStatus
} from '../controllers/leadsController.js';

const router = express.Router();

// POST /leads - Criar lead
router.post('/', createLead);

// GET /leads - Listar leads
router.get('/', listLeads);

// PATCH /leads/:id/status - Atualizar status do lead
router.patch('/:id/status', updateLeadStatus);

export default router;

