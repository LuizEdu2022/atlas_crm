import db from '../db.js';

// Status válidos
const VALID_STATUSES = [
  'novo',
  'contato_realizado',
  'qualificado',
  'proposta_enviada',
  'ganho',
  'perdido'
];

// Criar um novo lead
export async function createLead(req, res) {
  try {
    const { name, email, phone, source } = req.body;

    // Validar campo obrigatório
    if (!name || name.trim() === '') {
      return res.status(400).json({ 
        error: 'O campo "name" é obrigatório' 
      });
    }

    // Inserir lead no banco
    const result = await db.runAsync(
      `INSERT INTO leads (name, email, phone, source, status) 
       VALUES (?, ?, ?, ?, ?)`,
      [name.trim(), email?.trim() || null, phone?.trim() || null, source?.trim() || null, 'novo']
    );

    // Buscar o lead criado
    const lead = await db.getAsync('SELECT * FROM leads WHERE id = ?', [result.lastID]);

    if (!lead) {
      return res.status(500).json({ error: 'Lead criado mas não foi possível recuperá-lo' });
    }

    res.status(201).json(lead);
  } catch (error) {
    console.error('Erro ao criar lead:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

// Listar todos os leads
export async function listLeads(req, res) {
  try {
    const leads = await db.allAsync(
      `SELECT * FROM leads 
       ORDER BY created_at DESC`
    );

    res.json(leads);
  } catch (error) {
    console.error('Erro ao listar leads:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

// Atualizar status do lead
export async function updateLeadStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validar status
    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ 
        error: `Status inválido. Status válidos: ${VALID_STATUSES.join(', ')}` 
      });
    }

    // Verificar se o lead existe
    const lead = await db.getAsync('SELECT * FROM leads WHERE id = ?', [id]);
    
    if (!lead) {
      return res.status(404).json({ error: 'Lead não encontrado' });
    }

    // Atualizar status
    await db.runAsync(
      'UPDATE leads SET status = ? WHERE id = ?',
      [status, id]
    );

    // Buscar lead atualizado
    const updatedLead = await db.getAsync('SELECT * FROM leads WHERE id = ?', [id]);

    res.json(updatedLead);
  } catch (error) {
    console.error('Erro ao atualizar status do lead:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

