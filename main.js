// Configuração do Supabase
const SUPABASE_URL = 'https://osgnybspiqxrkmtbhfyp.supabase.co/rest/v1/Leads';
const SUPABASE_API_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zZ255YnNwaXF4cmttdGJoZnlwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwNTQ4OTksImV4cCI6MjA2ODYzMDg5OX0.EZQj0GCmYigmUZOy-X9ku3q5sWTKeqXUEXmYbQ0dr-E';

// Elementos do DOM
const form = document.getElementById('leadForm');
const nomeInput = document.getElementById('nome');
const dddInput = document.getElementById('ddd');
const telefoneInput = document.getElementById('telefone');
const submitBtn = document.getElementById('submitBtn');
const successMessage = document.getElementById('successMessage');
const formWrapper = document.querySelector('.form-wrapper');

// Máscaras e validações
function aplicarMascaraTelefone(input) {
    let valor = input.value.replace(/\D/g, '');
    
    if (valor.length <= 8) {
        valor = valor.replace(/(\d{4})(\d{0,4})/, '$1-$2');
    } else {
        valor = valor.replace(/(\d{5})(\d{0,4})/, '$1-$2');
    }
    
    input.value = valor;
}

function aplicarMascaraDDD(input) {
    let valor = input.value.replace(/\D/g, '');
    input.value = valor.substring(0, 2);
}

function validarNome(nome) {
    const nomeRegex = /^[a-zA-ZÀ-ÿ\s]{2,50}$/;
    return nomeRegex.test(nome.trim());
}

function validarDDD(ddd) {
    const dddRegex = /^[1-9][0-9]$/;
    return dddRegex.test(ddd);
}

function validarTelefone(telefone) {
    const telefoneNumeros = telefone.replace(/\D/g, '');
    return telefoneNumeros.length >= 8 && telefoneNumeros.length <= 9;
}

function mostrarErro(campo, mensagem) {
    const formGroup = campo.closest('.form-group');
    const errorElement = formGroup.querySelector('.error-message');
    
    formGroup.classList.add('error');
    formGroup.classList.remove('valid');
    errorElement.textContent = mensagem;
    errorElement.classList.add('show');
}

function limparErro(campo) {
    const formGroup = campo.closest('.form-group');
    const errorElement = formGroup.querySelector('.error-message');
    
    formGroup.classList.remove('error');
    errorElement.classList.remove('show');
    errorElement.textContent = '';
}

function marcarValido(campo) {
    const formGroup = campo.closest('.form-group');
    formGroup.classList.add('valid');
    formGroup.classList.remove('error');
}

// Event listeners para máscaras
dddInput.addEventListener('input', function() {
    aplicarMascaraDDD(this);
    
    if (this.value.length > 0) {
        if (validarDDD(this.value)) {
            limparErro(this);
            marcarValido(this);
        } else {
            mostrarErro(this, 'DDD inválido');
        }
    } else {
        limparErro(this);
    }
});

telefoneInput.addEventListener('input', function() {
    aplicarMascaraTelefone(this);
    
    if (this.value.length > 0) {
        if (validarTelefone(this.value)) {
            limparErro(this);
            marcarValido(this);
        } else {
            mostrarErro(this, 'Telefone deve ter 8 ou 9 dígitos');
        }
    } else {
        limparErro(this);
    }
});

nomeInput.addEventListener('input', function() {
    if (this.value.length > 0) {
        if (validarNome(this.value)) {
            limparErro(this);
            marcarValido(this);
        } else {
            mostrarErro(this, 'Nome deve ter entre 2 e 50 caracteres');
        }
    } else {
        limparErro(this);
    }
});

// Função para enviar dados ao Supabase
async function enviarLead(dadosLead) {
    try {
        const response = await fetch(SUPABASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_API_KEY,
                'Authorization': `Bearer ${SUPABASE_API_KEY}`,
                'Prefer': 'return=minimal'
            },
            body: JSON.stringify(dadosLead)
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`Erro ${response.status}: ${errorData}`);
        }

        return true;
    } catch (error) {
        console.error('Erro ao enviar lead:', error);
        throw error;
    }
}

// Função para mostrar loading
function mostrarLoading() {
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
}

// Função para esconder loading
function esconderLoading() {
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
}

// Função para mostrar sucesso
function mostrarSucesso() {
    formWrapper.classList.add('success');
    successMessage.classList.add('show');
    
    // Reset form após 3 segundos
    setTimeout(() => {
        resetarFormulario();
    }, 3000);
}

// Função para resetar formulário
function resetarFormulario() {
    form.reset();
    formWrapper.classList.remove('success');
    successMessage.classList.remove('show');
    
    // Limpar todos os estados de validação
    document.querySelectorAll('.form-group').forEach(group => {
        group.classList.remove('error', 'valid');
    });
    
    document.querySelectorAll('.error-message').forEach(error => {
        error.classList.remove('show');
        error.textContent = '';
    });
}

// Função para mostrar erro geral
function mostrarErroGeral(mensagem) {
    alert(`Erro: ${mensagem}`);
}

// Validação completa do formulário
function validarFormulario() {
    let valido = true;
    
    // Validar nome
    if (!validarNome(nomeInput.value)) {
        mostrarErro(nomeInput, 'Nome deve ter entre 2 e 50 caracteres');
        valido = false;
    } else {
        limparErro(nomeInput);
        marcarValido(nomeInput);
    }
    
    // Validar DDD
    if (!validarDDD(dddInput.value)) {
        mostrarErro(dddInput, 'DDD inválido');
        valido = false;
    } else {
        limparErro(dddInput);
        marcarValido(dddInput);
    }
    
    // Validar telefone
    if (!validarTelefone(telefoneInput.value)) {
        mostrarErro(telefoneInput, 'Telefone deve ter 8 ou 9 dígitos');
        valido = false;
    } else {
        limparErro(telefoneInput);
        marcarValido(telefoneInput);
    }
    
    return valido;
}

// Event listener para o formulário
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Validar formulário
    if (!validarFormulario()) {
        return;
    }
    
    // Mostrar loading
    mostrarLoading();
    
    try {
        // Preparar dados
        const nome = nomeInput.value.trim();
        const ddd = dddInput.value.trim();
        const telefoneNumeros = telefoneInput.value.replace(/\D/g, '');
        const telefoneCompleto = `(${ddd}) ${telefoneNumeros}`;
        
        const dadosLead = {
            nome: nome,
            telefone: telefoneCompleto
        };
        
        // Enviar para Supabase
        await enviarLead(dadosLead);
        
        // Mostrar sucesso
        esconderLoading();
        mostrarSucesso();
        
    } catch (error) {
        esconderLoading();
        mostrarErroGeral('Não foi possível cadastrar. Tente novamente.');
    }
});

// Prevenir envio com Enter nos campos de input
document.querySelectorAll('input').forEach(input => {
    input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            form.dispatchEvent(new Event('submit'));
        }
    });
});

// Foco automático no primeiro campo
window.addEventListener('load', function() {
    nomeInput.focus();
});

// Navegação com Tab otimizada
dddInput.addEventListener('input', function() {
    if (this.value.length === 2 && validarDDD(this.value)) {
        telefoneInput.focus();
    }
});

telefoneInput.addEventListener('input', function() {
    const telefoneNumeros = this.value.replace(/\D/g, '');
    if (telefoneNumeros.length >= 8) {
        // Auto-focus no botão de submit quando telefone estiver completo
        if (validarFormulario()) {
            submitBtn.focus();
        }
    }
});