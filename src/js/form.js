/**
 * Script para gerenciar o formulário de lista de espera - Hidro Tech Day 2027
 */

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('waitlist-form');
    const successMessage = document.getElementById('success-message');

    // API endpoint - será substituído pelo script de deploy
    const API_ENDPOINT = 'https://7ql0lk60o4.execute-api.us-east-2.amazonaws.com/prod/subscribe';

    // URL de compra de ingresso no Sympla
    const SYMPLA_URL = 'https://www.sympla.com.br/evento/hidro-tech-day-2027/3604810';

    if (!form) return;

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const submitBtn = form.querySelector('.cta-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
        submitBtn.disabled = true;

        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            company: document.getElementById('company').value,
            position: document.getElementById('position').value,
            source: 'inscricao-2027',
            timestamp: new Date().toISOString()
        };

        try {
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                form.style.display = 'none';
                successMessage.style.display = 'block';
                // Redireciona para a compra do ingresso no Sympla
                window.location.href = SYMPLA_URL;
            } else {
                throw new Error('Erro no servidor');
            }
        } catch (error) {
            console.error('Erro ao enviar formulário:', error);
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            alert('Ocorreu um erro ao processar sua solicitação. Por favor, tente novamente.');
        }
    });
});
