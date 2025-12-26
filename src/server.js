import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import leadsRoutes from './routes/leads.js';
import authRoutes from './routes/auth.js';
import db from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Servir arquivos estáticos
app.use(express.static(join(__dirname, '..', 'public')));

// Redirecionar raiz para login
app.get('/', (req, res) => {
  res.redirect('/login.html');
});

// Rotas de autenticação (públicas)
app.use('/auth', authRoutes);

// Rotas de leads (protegidas)
app.use('/leads', leadsRoutes);

// Rota de health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'CRM API está funcionando' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📊 API disponível em http://localhost:${PORT}`);
  console.log(`📝 Endpoints:`);
  console.log(`   POST   /leads - Criar lead`);
  console.log(`   GET    /leads - Listar leads`);
  console.log(`   PATCH  /leads/:id/status - Atualizar status`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Erro ao fechar banco de dados:', err.message);
    } else {
      console.log('Banco de dados fechado.');
    }
    process.exit(0);
  });
});

