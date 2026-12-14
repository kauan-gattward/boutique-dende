/**
 * Boutique Dendê — configuração única do protótipo.
 *
 * O que está aqui em "pagamentos" e "fretes" ainda NÃO foi fechado com a loja.
 * Para desligar uma opção, mude `ativo` para false. Não precisa mexer no resto do código.
 *
 * Textos de identidade (nome, slogan, WhatsApp, Instagram, endereço) repetem a landing.
 * Preço e prazo de frete são EXEMPLO.
 *
 * Links internos são relativos de propósito, para o site funcionar em
 * https://kauan-gattward.github.io/boutique-dende-loja/ e também na raiz.
 */
(function () {
  globalThis.LOJA_CONFIG = {
    nome: "Boutique Dendê",
    slogan: "Vista-se de Dendê",
    donas: "Tay & Dulce",
    lead: "Moda exclusiva com o calor da Bahia. Peças selecionadas a cada estação por Tay & Dulce, para você se sentir única.",
    whatsapp: "5573981063659",
    whatsappExibicao: "(73) 98106-3659",
    /* Só atendimento. Nunca incluir carrinho, pedido ou pedido de compra. */
    whatsappMensagem: "Olá! Tenho uma dúvida sobre a Boutique Dendê.",
    whatsappRotulo: "Dúvidas? Fale com a gente",
    instagramUrl: "https://www.instagram.com/boutique_dende/",
    instagramHandle: "@boutique_dende",
    seguidoras: "Mais de 6 mil seguidoras acompanham novidades, bastidores, desfiles e looks das clientes.",
    local: {
      nome: "Vintage Mall, loja 22",
      linha: "Centro, Ilhéus – BA",
      horario: "Consulte nosso horário de atendimento pelo WhatsApp.",
      maps: "https://www.google.com/maps/search/?api=1&query=Vintage+Mall+Ilh%C3%A9us+BA",
      mapsEmbed: "https://maps.google.com/maps?q=Vintage%20Mall%2C%20Centro%2C%20Ilh%C3%A9us%20-%20BA&z=16&output=embed"
    },
    avisoExemplo: "Protótipo · produtos, preços, estoques e prazos são exemplos",
    armazenamento: {
      carrinho: "bd_carrinho_v1",
      checkout: "bd_checkout_v1",
      frete: "bd_frete_v1",
      pedido: "bd_pedido_v1",
      pedidoNumero: "bd_pedido_seq_v1"
    },
    /* Parcelamento de exemplo do cartão. semJurosAte inclui essa parcela. jurosMensal é % ao mês, tabela Price, só ilustrativo.
       maxParcelas é a única fonte do texto "Parcele em até Nx". */
    parcelamento: {
      maxParcelas: 6,
      semJurosAte: 3,
      jurosMensal: 1.99,
      minimoParcela: 15
    },
    /* Quantidade por variação: acima disto "Em estoque"; de 1 até este número "Baixo"; 0 "Esgotado". */
    adminDemo: {
      estoqueBaixoAte: 2
    },
    /* Faixa de confiança. trocaDias é texto de exemplo (modelo), não a política fechada da loja. */
    confianca: {
      trocaDias: 7,
      itens: [
        { id: "segura", titulo: "Compra segura" },
        { id: "troca", titulo: "Troca em até {dias} dias" },
        { id: "parcelas", titulo: "Parcele em até {max}x" }
      ]
    },
    /*
     * Frete simulado. Origem: Ilhéus-BA. A loja atende o Brasil todo.
     * Todos os preços e prazos são EXEMPLO. Não são tabela de transportadora.
     * Ilhéus: entrega local grátis. Demais regiões: Econômico e Expresso.
     * Envio protegido: valor = fixo + subtotal * (percentual / 100).
     * disponivelEmIlheus: true — a proteção vale também na entrega local (embalagem e seguro).
     * Faixas de CEP por UF são intervalos numéricos públicos, só para o fallback offline.
     */
    freteTabela: {
      origem: "Ilhéus-BA",
      ilheus: { min: 45650000, max: 45664999, cidade: "Ilhéus", uf: "BA" },
      local: { id: "local", nome: "Entrega em Ilhéus", preco: 0, prazoMin: 1, prazoMax: 1 },
      regioes: {
        nordeste: {
          economico: { preco: 22.9, prazoMin: 5, prazoMax: 9 },
          expresso: { preco: 36.9, prazoMin: 2, prazoMax: 4 }
        },
        sudeste: {
          economico: { preco: 29.9, prazoMin: 6, prazoMax: 10 },
          expresso: { preco: 44.9, prazoMin: 3, prazoMax: 5 }
        },
        sul: {
          economico: { preco: 34.9, prazoMin: 7, prazoMax: 12 },
          expresso: { preco: 52.9, prazoMin: 4, prazoMax: 6 }
        },
        "centro-oeste": {
          economico: { preco: 32.9, prazoMin: 6, prazoMax: 11 },
          expresso: { preco: 49.9, prazoMin: 3, prazoMax: 6 }
        },
        norte: {
          economico: { preco: 39.9, prazoMin: 8, prazoMax: 14 },
          expresso: { preco: 59.9, prazoMin: 4, prazoMax: 7 }
        }
      },
      protegido: {
        ativo: true,
        disponivelEmIlheus: true,
        fixo: 6.9,
        percentual: 1.5,
        nome: "Envio protegido",
        descricao: "Embalagem reforçada, seguro pelo valor declarado e rastreio prioritário."
      },
      textos: {
        simulado: "Valor estimado / simulação",
        seguro: "Envio com seguro e rastreio",
        invalido: "Informe um CEP com 8 números.",
        inexistente: "Não encontramos esse CEP. Confira os números.",
        offline: "Não deu para consultar o CEP agora. A UF abaixo é estimada pela faixa e o frete segue como simulação.",
        calcular: "Calcular frete"
      },
      faixasUf: [
        { uf: "SP", regiao: "sudeste", min: 1000000, max: 19999999 },
        { uf: "RJ", regiao: "sudeste", min: 20000000, max: 28999999 },
        { uf: "ES", regiao: "sudeste", min: 29000000, max: 29999999 },
        { uf: "MG", regiao: "sudeste", min: 30000000, max: 39999999 },
        { uf: "BA", regiao: "nordeste", min: 40000000, max: 48999999 },
        { uf: "SE", regiao: "nordeste", min: 49000000, max: 49999999 },
        { uf: "PE", regiao: "nordeste", min: 50000000, max: 56999999 },
        { uf: "AL", regiao: "nordeste", min: 57000000, max: 57999999 },
        { uf: "PB", regiao: "nordeste", min: 58000000, max: 58999999 },
        { uf: "RN", regiao: "nordeste", min: 59000000, max: 59999999 },
        { uf: "CE", regiao: "nordeste", min: 60000000, max: 63999999 },
        { uf: "PI", regiao: "nordeste", min: 64000000, max: 64999999 },
        { uf: "MA", regiao: "nordeste", min: 65000000, max: 65999999 },
        { uf: "PA", regiao: "norte", min: 66000000, max: 68899999 },
        { uf: "AP", regiao: "norte", min: 68900000, max: 68999999 },
        { uf: "AM", regiao: "norte", min: 69000000, max: 69299999 },
        { uf: "RR", regiao: "norte", min: 69300000, max: 69399999 },
        { uf: "AM", regiao: "norte", min: 69400000, max: 69899999 },
        { uf: "AC", regiao: "norte", min: 69900000, max: 69999999 },
        { uf: "DF", regiao: "centro-oeste", min: 70000000, max: 72799999 },
        { uf: "GO", regiao: "centro-oeste", min: 72800000, max: 72999999 },
        { uf: "DF", regiao: "centro-oeste", min: 73000000, max: 73699999 },
        { uf: "GO", regiao: "centro-oeste", min: 73700000, max: 76799999 },
        { uf: "RO", regiao: "norte", min: 76800000, max: 76999999 },
        { uf: "TO", regiao: "norte", min: 77000000, max: 77999999 },
        { uf: "MT", regiao: "centro-oeste", min: 78000000, max: 78899999 },
        { uf: "MS", regiao: "centro-oeste", min: 79000000, max: 79999999 },
        { uf: "PR", regiao: "sul", min: 80000000, max: 87999999 },
        { uf: "SC", regiao: "sul", min: 88000000, max: 89999999 },
        { uf: "RS", regiao: "sul", min: 90000000, max: 99999999 }
      ]
    },
    tamanhosOrdem: ["PP", "P", "M", "G", "GG", "Único"],
    categorias: [
      {
        id: "verao",
        nome: "Verão",
        texto: "Moda praia, kimonos e tecidos leves para os dias de sol no litoral.",
        imagem: "assets/post05.jpg",
        alt: "Body e kimono estampado"
      },
      {
        id: "resort",
        nome: "Resort",
        texto: "Saídas, cangas e saias amarradas que vão da praia ao jantar.",
        imagem: "assets/post08.jpg",
        alt: "Saída de praia listrada"
      },
      {
        id: "festa",
        nome: "Festa & Ocasiões",
        texto: "Vestidos e conjuntos para celebrar datas especiais com elegância.",
        imagem: "assets/post06.jpg",
        alt: "Vestido longo listrado"
      },
      {
        id: "acessorios",
        nome: "Acessórios",
        texto: "Bolsas, chapéus e colares que aparecem nos looks publicados pela loja.",
        imagem: "assets/post11.jpg",
        alt: "Colar dourado"
      }
    ],
    /* Marcas e destaques citados na landing. A ligação com cada peça de exemplo está em data/catalogo.json. */
    marcasCitadas: ["Feline", "Shoulder", "Dress To", "Animale Jeans", "Cantão"],
    colecoes: [
      { id: "desfile", nome: "Desfile" },
      { id: "dia-das-maes", nome: "Dia das Mães" }
    ],
    /* Meios no molde do Nuvem Pago. Desligue com ativo: false. Não há opção de WhatsApp. */
    pagamentos: [
      {
        id: "pix",
        ativo: true,
        nome: "Pix",
        texto: "Demonstração no molde do Nuvem Pago. Nenhum Pix é gerado de verdade."
      },
      {
        id: "cartao",
        ativo: true,
        nome: "Cartão de crédito",
        texto: "Demonstração com parcelamento de exemplo. Nenhum número de cartão é pedido."
      },
      {
        id: "boleto",
        ativo: true,
        nome: "Boleto",
        texto: "Demonstração. A linha digitável é fictícia e não deve ser paga."
      }
    ]
  };
})();
