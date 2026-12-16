/* =====================================================
   FORMULÁRIO CONTATE-NOS → EMAILJS
===================================================== */

const EMAILJS_PUBLIC_KEY = "Eeqb4gFA3K63-kybc";
const EMAILJS_SERVICE_ID = "service_0ompbif";
const EMAILJS_TEMPLATE_ID = "template_mxh67oj";

emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

const contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const botao = contactForm.querySelector(".contact-submit");
        const textoOriginal = botao.textContent;

        botao.disabled = true;
        botao.textContent = "ENVIANDO...";

        const parametros = {
            nome: document.getElementById("nome").value.trim(),
            email: document.getElementById("email").value.trim(),
            whatsapp: document.getElementById("whatsapp").value.trim(),
            mensagem: document.getElementById("mensagem").value.trim()
        };

        try {

            await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, parametros);

            alert("Mensagem enviada com sucesso! Em breve entraremos em contato.");
            contactForm.reset();

        } catch (erro) {

            console.error("Erro no envio:", erro);
            alert("Não foi possível enviar agora. Tente novamente ou fale conosco pelo WhatsApp.");

        } finally {

            botao.disabled = false;
            botao.textContent = textoOriginal;

        }

    });

}