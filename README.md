# Atlas CRM

CRM simples em Node.js para organização de leads (times enxutos)

## 📋 Descrição

Sistema backend leve e fácil de manter para gerenciar leads comerciais. Focado em baixo custo cognitivo, facilidade de manutenção e rápida evolução.

## 🚀 Instalação

```bash
# Instalar dependências
npm install
```

## ▶️ Executar

```bash
# Iniciar o sistema
npm start
```

O servidor estará disponível em `http://localhost:3000`

**Modo desenvolvimento (com auto-reload):**
```bash
npm run dev
```

## 🌐 Interface Web

O CRM possui uma interface web completa e moderna. Após iniciar o servidor, acesse:

**http://localhost:3000**

### Funcionalidades da Interface:

- ✅ **Visualização de Leads**: Tabela com todos os leads ordenados por data
- ✅ **Filtros Avançados**: Filtre por data, status e origem
- ✅ **Criar Lead**: Modal para adicionar novos leads
- ✅ **Alterar Status**: Atualize o status dos leads diretamente na interface
- ✅ **Design Responsivo**: Interface adaptável para diferentes tamanhos de tela
- ✅ **Badges de Status**: Visualização colorida dos status dos leads

## 📡 Endpoints

### POST /leads
Criar um novo lead.

**Exemplo de requisição:**
```bash
curl -X POST http://localhost:3000/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria",
    "email": "maria@email.com",
    "phone": "11999999999",
    "source": "landing-page"
  }'
```

**Campos:**
- `name` (obrigatório): Nome do lead
- `email` (opcional): Email do lead
- `phone` (opcional): Telefone do lead
- `source` (opcional): Origem do lead

### GET /leads
Listar todos os leads ordenados por data de criação (mais recentes primeiro).

**Exemplo de requisição:**
```bash
curl http://localhost:3000/leads
```

### PATCH /leads/:id/status
Atualizar o status de um lead.

**Exemplo de requisição:**
```bash
curl -X PATCH http://localhost:3000/leads/1/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "qualificado"
  }'
```

**Status válidos:**
- `novo` (padrão)
- `contato_realizado`
- `qualificado`
- `proposta_enviada`
- `ganho`
- `perdido`

## 🗄️ Banco de Dados

O sistema utiliza SQLite e cria automaticamente o arquivo `database.sqlite` na raiz do projeto na primeira execução.

## 📁 Estrutura do Projeto

```
atlas_crm/
 ├─ src/
 │   ├─ server.js              # Servidor Express
 │   ├─ db.js                  # Configuração do SQLite
 │   ├─ routes/
 │   │   └─ leads.js          # Rotas REST para leads
 │   └─ controllers/
 │       └─ leadsController.js # Lógica de negócio
 ├─ public/
 │   ├─ index.html            # Interface web principal
 │   ├─ css/
 │   │   └─ style.css         # Estilos da interface
 │   └─ js/
 │       └─ app.js            # Lógica frontend
 └─ package.json
```

## ✅ Critérios de Aceite

- ✅ API sobe sem erros
- ✅ Banco SQLite criado automaticamente
- ✅ Lead é persistido corretamente
- ✅ Leads retornam ordenados por data (mais recentes primeiro)
- ✅ Status do lead é atualizado corretamente
- ✅ Código organizado em camadas (routes / controllers)
- ✅ Validação de campos obrigatórios
- ✅ Proteção contra SQL injection (usar parâmetros)

## 🛠️ Tecnologias

**Backend:**
- Node.js ≥ 18
- Express
- SQLite3
- CORS

**Frontend:**
- HTML5
- CSS3 (com design moderno e responsivo)
- JavaScript (Vanilla JS - sem dependências)

## 📝 Notas

- Sem autenticação inicial (uso interno)
- Persistência local (SQLite)
- Código simples e fácil de manter
- Evolutivo (possível virar micro-SaaS depois)
