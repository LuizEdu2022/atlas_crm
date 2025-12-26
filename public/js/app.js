const API_URL = 'http://localhost:3000/leads';
const AUTH_API_URL = 'http://localhost:3000/auth';

let allLeads = [];
let filteredLeads = [];
let currentUser = null;

// Status válidos com labels
const STATUS_LABELS = {
    'novo': 'Novo',
    'contato_realizado': 'Contato Realizado',
    'qualificado': 'Qualificado',
    'proposta_enviada': 'Proposta Enviada',
    'ganho': 'Ganho',
    'perdido': 'Perdido'
};

// Obter token do localStorage
function getToken() {
    return localStorage.getItem('authToken');
}

// Verificar autenticação
async function checkAuth() {
    const token = getToken();
    
    if (!token) {
        redirectToLogin();
        return false;
    }
    
    try {
        const response = await fetch(`${AUTH_API_URL}/verify`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Token inválido');
        }
        
        const data = await response.json();
        currentUser = data.user;
        updateUserInfo();
        return true;
    } catch (error) {
        console.error('Erro na autenticação:', error);
        logout();
        return false;
    }
}

// Redirecionar para login
function redirectToLogin() {
    window.location.href = '/login.html';
}

// Logout
function logout() {
    localStorage.removeItem('authToken');
    redirectToLogin();
}

// Atualizar informações do usuário no header
function updateUserInfo() {
    const userInfo = document.getElementById('userInfo');
    if (userInfo && currentUser) {
        userInfo.innerHTML = `
            <span style="margin-right: 15px; font-size: 14px;">👤 ${currentUser.name}</span>
            <button class="btn-icon" onclick="logout()" title="Sair">🚪</button>
        `;
    }
}

// Exportar logout para uso global
window.logout = logout;

// Função auxiliar para fazer requisições autenticadas
async function authenticatedFetch(url, options = {}) {
    const token = getToken();
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(url, {
        ...options,
        headers
    });
    
    // Se não autorizado, redirecionar para login
    if (response.status === 401) {
        logout();
        throw new Error('Sessão expirada. Faça login novamente.');
    }
    
    return response;
}

// Inicializar aplicação
document.addEventListener('DOMContentLoaded', async () => {
    const isAuthenticated = await checkAuth();
    if (isAuthenticated) {
        loadLeads();
        setupEventListeners();
    }
});

// Configurar event listeners
function setupEventListeners() {
    // Formulário de criação/edição
    document.getElementById('leadForm').addEventListener('submit', handleLeadSubmit);
    
    // Formulário de status
    document.getElementById('statusForm').addEventListener('submit', handleStatusUpdate);
    
    // Fechar modal ao clicar fora
    window.addEventListener('click', (e) => {
        const leadModal = document.getElementById('leadModal');
        const statusModal = document.getElementById('statusModal');
        
        if (e.target === leadModal) {
            closeModal();
        }
        if (e.target === statusModal) {
            closeStatusModal();
        }
    });
}

// Carregar leads da API
async function loadLeads() {
    try {
        const response = await authenticatedFetch(API_URL);
        if (!response.ok) throw new Error('Erro ao carregar leads');
        
        allLeads = await response.json();
        filteredLeads = [...allLeads];
        renderLeads();
    } catch (error) {
        console.error('Erro:', error);
        showError(error.message || 'Erro ao carregar leads. Verifique se o servidor está rodando.');
    }
}

// Renderizar leads no Kanban
function renderLeads() {
    // Limpar todas as colunas
    const statuses = ['novo', 'contato_realizado', 'qualificado', 'proposta_enviada', 'ganho', 'perdido'];
    
    statuses.forEach(status => {
        const columnBody = document.querySelector(`.kanban-column[data-status="${status}"] .kanban-column-body`);
        if (columnBody) {
            columnBody.innerHTML = '';
        }
    });
    
    if (filteredLeads.length === 0) {
        const firstColumn = document.querySelector('.kanban-column-body');
        if (firstColumn) {
            firstColumn.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #999;">
                    <div style="font-size: 48px; margin-bottom: 10px;">📋</div>
                    <p>Nenhum lead encontrado</p>
                </div>
            `;
        }
        updateKanbanCounts();
        return;
    }
    
    // Agrupar leads por status
    const leadsByStatus = {};
    statuses.forEach(status => {
        leadsByStatus[status] = filteredLeads.filter(lead => lead.status === status);
    });
    
    // Renderizar cards em cada coluna
    statuses.forEach(status => {
        const columnBody = document.querySelector(`.kanban-column[data-status="${status}"] .kanban-column-body`);
        if (!columnBody) return;
        
        const leads = leadsByStatus[status];
        
        if (leads.length === 0) {
            columnBody.innerHTML = '<div style="text-align: center; padding: 20px; color: #ccc; font-size: 12px;">Vazio</div>';
        } else {
            columnBody.innerHTML = leads.map(lead => createKanbanCard(lead)).join('');
        }
    });
    
    updateKanbanCounts();
    setupDragAndDrop();
}

// Criar card do Kanban
function createKanbanCard(lead) {
    return `
        <div class="kanban-card" 
             draggable="true" 
             data-lead-id="${lead.id}"
             data-status="${lead.status}"
             ondragstart="handleDragStart(event, ${lead.id})"
             ondragend="handleDragEnd(event)">
            <div class="kanban-card-header">
                <h4 class="kanban-card-title">${escapeHtml(lead.name)}</h4>
                <span class="kanban-card-date">${formatDate(lead.created_at)}</span>
            </div>
            <div class="kanban-card-body">
                ${lead.email ? `<div class="kanban-card-info-item">📧 ${escapeHtml(lead.email)}</div>` : ''}
                ${lead.phone ? `<div class="kanban-card-info-item">📞 ${escapeHtml(lead.phone)}</div>` : ''}
            </div>
            ${lead.source ? `<div class="kanban-card-footer">
                <span class="kanban-card-source">${escapeHtml(lead.source)}</span>
            </div>` : ''}
        </div>
    `;
}

// Atualizar contadores do Kanban
function updateKanbanCounts() {
    const statuses = ['novo', 'contato_realizado', 'qualificado', 'proposta_enviada', 'ganho', 'perdido'];
    
    statuses.forEach(status => {
        const countElement = document.getElementById(`count-${status}`);
        if (countElement) {
            const count = filteredLeads.filter(lead => lead.status === status).length;
            countElement.textContent = count;
        }
    });
}

// Configurar drag and drop
function setupDragAndDrop() {
    const cards = document.querySelectorAll('.kanban-card');
    cards.forEach(card => {
        card.addEventListener('dragstart', (e) => {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/html', card.outerHTML);
            card.classList.add('dragging');
        });
        
        card.addEventListener('dragend', (e) => {
            card.classList.remove('dragging');
        });
    });
}

// Handlers de drag and drop
let draggedLeadId = null;

function handleDragStart(event, leadId) {
    draggedLeadId = leadId;
    event.dataTransfer.effectAllowed = 'move';
    event.currentTarget.classList.add('dragging');
}

function handleDragEnd(event) {
    event.currentTarget.classList.remove('dragging');
    // Remover classe drag-over de todas as colunas
    document.querySelectorAll('.kanban-column-body').forEach(col => {
        col.classList.remove('drag-over');
    });
}

function handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    event.currentTarget.classList.add('drag-over');
}

function handleDrop(event, newStatus) {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');
    
    if (!draggedLeadId) return;
    
    const lead = allLeads.find(l => l.id === draggedLeadId);
    if (!lead || lead.status === newStatus) {
        draggedLeadId = null;
        return;
    }
    
    // Atualizar status do lead
    updateLeadStatusSilent(draggedLeadId, newStatus);
    draggedLeadId = null;
}

// Atualizar status sem mostrar modal
async function updateLeadStatusSilent(leadId, newStatus) {
    try {
        const response = await authenticatedFetch(`${API_URL}/${leadId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status: newStatus })
        });
        
        if (!response.ok) {
            throw new Error('Erro ao atualizar status');
        }
        
        // Atualizar o lead na lista
        const lead = allLeads.find(l => l.id === leadId);
        if (lead) {
            lead.status = newStatus;
        }
        
        // Re-renderizar
        renderLeads();
        showSuccess('Status atualizado!');
    } catch (error) {
        console.error('Erro:', error);
        showError('Erro ao atualizar status: ' + error.message);
        // Recarregar leads em caso de erro
        loadLeads();
    }
}

// Exportar funções globais
window.handleDragStart = handleDragStart;
window.handleDragEnd = handleDragEnd;
window.handleDragOver = handleDragOver;
window.handleDrop = handleDrop;

// Aplicar filtros
function applyFilters() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const sourceFilter = document.getElementById('sourceFilter').value.toLowerCase();
    
    filteredLeads = allLeads.filter(lead => {
        // Filtro de data
        if (startDate || endDate) {
            const leadDate = new Date(lead.created_at);
            if (startDate && leadDate < new Date(startDate)) return false;
            if (endDate && leadDate > new Date(endDate + 'T23:59:59')) return false;
        }
        
        // Filtro de status (removido para Kanban - mostra todos os status)
        // if (statusFilter && lead.status !== statusFilter) return false;
        
        // Filtro de origem
        if (sourceFilter && (!lead.source || !lead.source.toLowerCase().includes(sourceFilter))) return false;
        
        return true;
    });
    
    renderLeads();
}

// Limpar filtros
function clearFilters() {
    document.getElementById('startDate').value = '';
    document.getElementById('endDate').value = '';
    document.getElementById('statusFilter').value = '';
    document.getElementById('sourceFilter').value = '';
    
    filteredLeads = [...allLeads];
    renderLeads();
}

// Abrir modal de criação
function openCreateModal() {
    document.getElementById('modalTitle').textContent = 'Novo Lead';
    document.getElementById('leadForm').reset();
    document.getElementById('leadId').value = '';
    document.getElementById('leadStatus').value = 'novo';
    document.getElementById('leadModal').classList.add('show');
}

// Fechar modal
function closeModal() {
    document.getElementById('leadModal').classList.remove('show');
}

// Abrir modal de status
function openStatusModal(leadId, currentStatus) {
    document.getElementById('statusLeadId').value = leadId;
    document.getElementById('newStatus').value = currentStatus;
    document.getElementById('statusModal').classList.add('show');
}

// Fechar modal de status
function closeStatusModal() {
    document.getElementById('statusModal').classList.remove('show');
}

// Submeter formulário de lead
async function handleLeadSubmit(e) {
    e.preventDefault();
    
    const leadData = {
        name: document.getElementById('leadName').value.trim(),
        email: document.getElementById('leadEmail').value.trim() || null,
        phone: document.getElementById('leadPhone').value.trim() || null,
        source: document.getElementById('leadSource').value.trim() || null
    };
    
    if (!leadData.name) {
        alert('O nome é obrigatório!');
        return;
    }
    
    try {
        const response = await authenticatedFetch(API_URL, {
            method: 'POST',
            body: JSON.stringify(leadData)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro ao criar lead');
        }
        
        closeModal();
        loadLeads();
        showSuccess('Lead criado com sucesso!');
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao criar lead: ' + error.message);
    }
}

// Atualizar status do lead
async function handleStatusUpdate(e) {
    e.preventDefault();
    
    const leadId = document.getElementById('statusLeadId').value;
    const newStatus = document.getElementById('newStatus').value;
    
    try {
        const response = await authenticatedFetch(`${API_URL}/${leadId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status: newStatus })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro ao atualizar status');
        }
        
        closeStatusModal();
        loadLeads();
        showSuccess('Status atualizado com sucesso!');
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao atualizar status: ' + error.message);
    }
}

// Utilitários
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showSuccess(message) {
    // Criar notificação simples
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 2000;
        animation: slideDown 0.3s;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function showError(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 2000;
        animation: slideDown 0.3s;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

