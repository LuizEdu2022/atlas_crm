const API_URL = 'http://localhost:3000/auth';

// Verificar se estamos na página de login ou cadastro
const isLoginPage = window.location.pathname.includes('login.html');
const isRegisterPage = window.location.pathname.includes('register.html');

// Função para mostrar erro
function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        errorDiv.className = 'error-message';
        
        // Scroll para o erro
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

// Função para mostrar sucesso
function showSuccess(message) {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        errorDiv.className = 'success-message';
    }
}

// Função para esconder mensagens
function hideMessage() {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.style.display = 'none';
    }
}

// Salvar token no localStorage
function saveToken(token) {
    localStorage.setItem('authToken', token);
}

// Redirecionar para o dashboard
function redirectToDashboard() {
    window.location.href = '/index.html';
}

// Login
if (isLoginPage) {
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        hideMessage();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        
        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Entrando...';
        
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Erro ao fazer login');
            }
            
            // Salvar token
            saveToken(data.token);
            showSuccess('Login realizado com sucesso! Redirecionando...');
            
            // Redirecionar após 1 segundo
            setTimeout(() => {
                redirectToDashboard();
            }, 1000);
            
        } catch (error) {
            console.error('Erro:', error);
            showError(error.message);
            submitBtn.disabled = false;
            submitBtn.textContent = 'Entrar';
        }
    });
}

// Cadastro
if (isRegisterPage) {
    document.getElementById('registerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        hideMessage();
        
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Validações
        if (password !== confirmPassword) {
            showError('As senhas não coincidem');
            return;
        }
        
        if (password.length < 6) {
            showError('A senha deve ter no mínimo 6 caracteres');
            return;
        }
        
        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Cadastrando...';
        
        try {
            const response = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Erro ao cadastrar');
            }
            
            // Salvar token
            saveToken(data.token);
            showSuccess('Cadastro realizado com sucesso! Redirecionando...');
            
            // Redirecionar após 1 segundo
            setTimeout(() => {
                redirectToDashboard();
            }, 1000);
            
        } catch (error) {
            console.error('Erro:', error);
            showError(error.message);
            submitBtn.disabled = false;
            submitBtn.textContent = 'Cadastrar';
        }
    });
}

