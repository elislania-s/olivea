// ===== FORMULÁRIO DE CONTATO → E-MAIL =====
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const botao = contactForm.querySelector('.contact-submit');
        const textoOriginal = botao.textContent;

        botao.disabled = true;
        botao.textContent = 'ENVIANDO...';

        const dados = {
            Nome: document.getElementById('nome').value,
            Email: document.getElementById('email').value,
            WhatsApp: document.getElementById('whatsapp').value,
            Mensagem: document.getElementById('mensagem').value,
            _subject: 'Nova mensagem pelo site Olivea',
            _template: 'table',
            _captcha: 'false',
            _replyto: document.getElementById('email').value
        };

        try {
            const resposta = await fetch(
                'https://formsubmit.co/ajax/contatobyolivea@gmail.com',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(dados)
                }
            );

            if (!resposta.ok) throw new Error('Falha no envio');

            alert('Mensagem enviada com sucesso! Em breve entraremos em contato.');
            contactForm.reset();
        } catch (erro) {
            alert('Não foi possível enviar agora. Tente novamente ou fale conosco pelo WhatsApp.');
        } finally {
            botao.disabled = false;
            botao.textContent = textoOriginal;
        }
    });
}