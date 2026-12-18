const express = require("express");
const supabase = require("./db");

const router = express.Router();

function baseUrlSuperfrete() {
    return process.env.SUPERFRETE_AMBIENTE === "producao"
        ? "https://api.superfrete.com/api/v0/calculator"
        : "https://sandbox.superfrete.com/api/v0/calculator";
}

function erroHttp(status, mensagem) {
    const erro = new Error(mensagem);
    erro.status = status;
    return erro;
}

// Consulta a SuperFrete e devolve as opções de frete.
// listaConsulta: [{ id, quantidade }]   cepLimpo: só números (8 dígitos)
// Usada pela rota abaixo E pelo servidor na hora de criar o pagamento.
async function calcularOpcoesFrete(listaConsulta, cepLimpo) {

    if (String(cepLimpo).length !== 8) {
        throw erroHttp(400, "CEP de destino inválido");
    }

    if (!process.env.SUPERFRETE_TOKEN || !process.env.SUPERFRETE_CEP_ORIGEM) {
        throw erroHttp(500, "Cálculo de frete não configurado no servidor (.env)");
    }

    const idsProdutos = listaConsulta.map((item) => item.id);

    const { data: produtos, error: erroProduto } = await supabase
        .from("produtos")
        .select("id, peso_kg, altura_cm, largura_cm, comprimento_cm")
        .in("id", idsProdutos);

    if (erroProduto || !produtos || produtos.length === 0) {
        throw erroHttp(404, "Produto(s) não encontrado(s)");
    }

    let pesoTotal = 0;
    let alturaMax = 4;
    let larguraMax = 12;
    let comprimentoMax = 17;

    listaConsulta.forEach((itemPedido) => {
        const produto = produtos.find((p) => String(p.id) === String(itemPedido.id));
        if (!produto) return;

        const quantidade = itemPedido.quantidade || 1;

        pesoTotal += (Number(produto.peso_kg) || 0.2) * quantidade;
        alturaMax = Math.max(alturaMax, Number(produto.altura_cm) || 4);
        larguraMax = Math.max(larguraMax, Number(produto.largura_cm) || 12);
        comprimentoMax = Math.max(comprimentoMax, Number(produto.comprimento_cm) || 17);
    });

    const corpoSuperfrete = {
        from: { postal_code: process.env.SUPERFRETE_CEP_ORIGEM },
        to: { postal_code: cepLimpo },
        package: {
            height: alturaMax,
            width: larguraMax,
            length: comprimentoMax,
            weight: Math.max(pesoTotal, 0.1)
        },
        // 1 = PAC, 2 = SEDEX, 17 = Mini Envios (Correios).
        services: "1,2,17"
    };

    console.log("[Olivea] Consultando frete:", JSON.stringify(corpoSuperfrete));

    const respostaSuperfrete = await fetch(baseUrlSuperfrete(), {
        method: "POST",
        headers: {
            "Authorization": "Bearer " + process.env.SUPERFRETE_TOKEN,
            "User-Agent": `Olivea/1.0 (${process.env.SUPERFRETE_EMAIL || "contato@olivea.com"})`,
            "Accept": "application/json",
            "Content-Type": "application/json"
        },
        body: JSON.stringify(corpoSuperfrete)
    });

    const dadosSuperfrete = await respostaSuperfrete.json();

    console.log("[Olivea] Resposta da SuperFrete:", JSON.stringify(dadosSuperfrete));

    if (!respostaSuperfrete.ok) {
        console.error("[Olivea] Erro da SuperFrete:", dadosSuperfrete);
        throw erroHttp(502, "Não foi possível calcular o frete agora");
    }

    return (Array.isArray(dadosSuperfrete) ? dadosSuperfrete : [])
        .filter((opcao) => !opcao.error)
        .map((opcao) => ({
            servico: (opcao.company && opcao.company.name) || opcao.name || "Frete",
            nome: opcao.name || "",
            preco: Number(opcao.price),
            prazoDias: opcao.delivery_time || opcao.delivery_range?.max || null
        }));
}

router.post("/api/calcular-frete", async (req, res) => {

    try {
        const { produtoId, itens, cepDestino } = req.body;

        const cepLimpo = String(cepDestino || "").replace(/\D/g, "");

        // Ou é 1 produto só (prévia na página de produto) ou a sacola inteira.
        const listaConsulta = itens && itens.length
            ? itens
            : [{ id: produtoId, quantidade: 1 }];

        const opcoes = await calcularOpcoesFrete(listaConsulta, cepLimpo);

        res.json({ opcoes });

    } catch (erro) {
        if (erro.status) {
            return res.status(erro.status).json({ erro: erro.message });
        }

        console.error("[Olivea] Erro ao calcular frete:", erro);
        res.status(500).json({ erro: "Erro ao calcular o frete" });
    }
});

module.exports = router;
module.exports.calcularOpcoesFrete = calcularOpcoesFrete;