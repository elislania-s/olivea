/* =====================================================
   FORMULÁRIO CONTATE-NOS → E-MAIL (resposta imediata)
===================================================== */

const contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const dados = {
            Nome: document.getElementById("nome").value.trim(),
            Email: document.getElementById("email").value.trim(),
            WhatsApp: document.getElementById("whatsapp").value.trim(),
            Mensagem: document.getElementById("mensagem").value.trim(),
            _subject: "Nova mensagem pelo site Olivea",
            _template: "table",
            _captcha: "false",
            _replyto: document.getElementById("email").value.trim()
        };

        // Envia em segundo plano (keepalive mantém o envio mesmo se a página fechar)
        fetch("https://formsubmit.co/ajax/contatobyolivea@gmail.com", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(dados),
            keepalive: true
        }).catch(function (erro) {
            console.error("Erro no envio:", erro);
        });

        // Resposta imediata para o cliente
        alert("Mensagem enviada com sucesso! Em breve entraremos em contato.");
        contactForm.reset();

    });

}