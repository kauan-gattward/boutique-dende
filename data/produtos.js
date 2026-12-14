/**
 * =============================================================================
 * CATÁLOGO DE EXEMPLO — não é o estoque da Boutique Dendê.
 * Preços, SKUs, estoques, descrições e a grade de tamanhos são ilustrativos.
 * Marca só é preenchida quando a própria foto do Instagram mostra a grife
 * (Feline em post05, Dress To em post11). As outras marcas da landing
 * (Shoulder, Animale Jeans, Cantão) ficam sem peça de propósito.
 * Fotos: as mesmas da landing, vindas do Instagram da loja.
 * Para o catálogo real, substitua este arquivo (ou a planilha CSV da Nuvemshop).
 * =============================================================================
 */
(function () {
  function T(p, m, g, pp, gg) {
    var o = { P: p, M: m, G: g };
    if (pp !== undefined) o.PP = pp;
    if (gg !== undefined) o.GG = gg;
    return o;
  }
  function V(cor, hex, tamanhos) {
    return { cor: cor, hex: hex, tamanhos: tamanhos };
  }
  function U(cor, hex, qtd) {
    return [V(cor, hex, { "Único": qtd })];
  }
  function img(src, alt) {
    return [{ src: src, alt: alt }];
  }

  var lista = [
    {
      id: "body-floral-feline",
      nome: "Body floral",
      preco: 298,
      categoria: "verao",
      marca: "Feline",
      marcaNaFoto: true,
      novidade: true,
      destaque: true,
      imagens: img("assets/post05.jpg", "Body floral azul e kimono leve, foto do Instagram da Boutique Dendê"),
      descricao: "Body de alças com estampa floral em azul e verde, o mesmo look do kimono leve. A marca Feline aparece na foto publicada pela loja.",
      variacoes: [
        V("Azul", "#2F7C86", T(3, 4, 6, 5, 4)),
        V("Verde-água", "#7EAE90", T(6, 3, 5, 4, 5))
      ]
    },
    {
      id: "kimono-leve-feline",
      nome: "Kimono leve estampado",
      preco: 259,
      categoria: "verao",
      marca: "Feline",
      marcaNaFoto: true,
      novidade: true,
      destaque: false,
      imagens: img("assets/post05.jpg", "Kimono leve estampado sobre o body, foto do Instagram da Boutique Dendê"),
      descricao: "Kimono aberto e leve da mesma foto do body floral, para sobrepor o maiô ou o biquíni nos dias de sol.",
      variacoes: [
        V("Estampa", "#C4A574", T(6, 3, 2, undefined, undefined))
      ]
    },
    {
      id: "biquini-conchas",
      nome: "Biquíni conchas",
      preco: 219,
      categoria: "verao",
      marca: null,
      novidade: false,
      destaque: true,
      imagens: img("assets/post03.jpg", "Biquíni com detalhes de conchas, foto do Instagram da Boutique Dendê"),
      descricao: "Biquíni de cortininha com conchas na lateral, em azul petróleo. Foto de detalhe publicada no Instagram da loja.",
      variacoes: [
        V("Azul petróleo", "#1F6A6A", T(4, 3, 1))
      ]
    },
    {
      id: "biquini-tomara-que-caia",
      nome: "Biquíni tomara que caia",
      preco: 239,
      categoria: "verao",
      marca: null,
      novidade: false,
      destaque: false,
      imagens: img("assets/post08.jpg", "Biquíni tomara que caia estampado com saia amarração, foto do Instagram da Boutique Dendê"),
      descricao: "Top tomara que caia de estampa listrada e paisley, o biquíni da foto da saia de amarrar.",
      variacoes: [
        V("Estampa", "#C4A574", T(6, 6, 6))
      ]
    },
    {
      id: "biquini-listras",
      nome: "Biquíni listras amarração",
      preco: 229,
      categoria: "verao",
      marca: null,
      novidade: true,
      destaque: false,
      imagens: img("assets/post12.jpg", "Biquíni de listras com amarração e camisa estampada, foto do Instagram da Boutique Dendê"),
      descricao: "Biquíni de listras com amarração na lateral, da foto da camisa estampada aberta.",
      variacoes: [
        V("Listrado", "#8E5A4A", T(3, 4, 0)),
        V("Marinho", "#1E2A44", T(5, 6, 6))
      ]
    },
    {
      id: "vestido-curto-alcas-branco",
      nome: "Vestido curto de alças",
      preco: 269,
      categoria: "verao",
      marca: null,
      novidade: true,
      destaque: false,
      imagens: img("assets/post09.jpg", "Looks brancos de vestido curto e conjunto com recorte, foto do Instagram da Boutique Dendê"),
      descricao: "Vestido curto branco de alças finas, um dos looks brancos do mosaico publicado pela loja.",
      variacoes: [
        V("Branco", "#F7F4EF", T(3, 3, 6, 6, 1))
      ]
    },
    {
      id: "saida-praia-listrada",
      nome: "Saída de praia listrada",
      preco: 199,
      categoria: "resort",
      marca: null,
      novidade: false,
      destaque: true,
      imagens: img("assets/post08.jpg", "Saída de praia listrada amarrada na cintura, foto do Instagram da Boutique Dendê"),
      descricao: "Saída listrada para ir da praia ao jantar, no espírito da coleção Resort.",
      variacoes: [
        V("Estampa", "#C4A574", T(6, 4, 6))
      ]
    },
    {
      id: "saia-amarracao-listras",
      nome: "Saia amarração listras",
      preco: 249,
      categoria: "resort",
      marca: null,
      novidade: true,
      destaque: false,
      imagens: img("assets/post08.jpg", "Saia longa amarrada com listras e estampa, foto do Instagram da Boutique Dendê"),
      descricao: "Saia longa de amarrar na cintura, com listras e arabescos. A mesma foto também ilustra a saída e o biquíni, de propósito neste catálogo de exemplo.",
      variacoes: [
        V("Estampa", "#C4A574", T(6, 3, 1)),
        V("Marinho", "#1E2A44", T(5, 6, 6))
      ]
    },
    {
      id: "camisa-estampada",
      nome: "Camisa estampada aberta",
      preco: 279,
      categoria: "resort",
      marca: null,
      novidade: true,
      destaque: false,
      imagens: img("assets/post12.jpg", "Camisa estampada aberta sobre biquíni, foto do Instagram da Boutique Dendê"),
      descricao: "Camisa ampla de mangas longas, estampa de paisley e listras, para usar aberta por cima do biquíni.",
      variacoes: [
        V("Estampa", "#C4A574", T(6, 3, 6, undefined, 5))
      ]
    },
    {
      id: "conjunto-cropped-saia-branco",
      nome: "Conjunto cropped e saia",
      preco: 359,
      categoria: "resort",
      marca: null,
      novidade: false,
      destaque: true,
      colecoes: ["dia-das-maes"],
      imagens: img("assets/post07.jpg", "Look branco de cropped e saia longa nas ruas de pedra, foto do Instagram da Boutique Dendê"),
      descricao: "Cropped de alças e saia longa branca, o look das ruas de pedra. Foto de referência do hero da landing.",
      variacoes: [
        V("Branco", "#F7F4EF", T(6, 3, 6, 5, 4)),
        V("Off-white", "#F3E6D4", T(5, 6, 5, 4, 4))
      ]
    },
    {
      id: "vestido-recorte-branco",
      nome: "Vestido curto com recorte",
      preco: 289,
      categoria: "resort",
      marca: null,
      novidade: true,
      destaque: false,
      imagens: img("assets/post09.jpg", "Vestido branco curto com recorte na cintura, foto do Instagram da Boutique Dendê"),
      descricao: "Vestido branco curto com recorte na cintura, outro dos looks brancos do mosaico da loja.",
      variacoes: [
        V("Branco", "#F7F4EF", T(6, 3, 1))
      ]
    },
    {
      id: "vestido-evase-renda",
      nome: "Vestido evasê de renda",
      preco: 329,
      categoria: "festa",
      marca: null,
      novidade: false,
      destaque: false,
      colecoes: ["dia-das-maes"],
      imagens: img("assets/post04.jpg", "Vestido branco curto com renda e bolsa de palha, foto do Instagram da Boutique Dendê"),
      descricao: "Vestido curto evasê com corpo de renda e manga leve. A bolsa de palha da mesma foto está listada à parte, nos acessórios.",
      variacoes: [
        V("Off-white", "#F3E6D4", T(6, 6, 6, 1, 5))
      ]
    },
    {
      id: "vestido-longo-listras-terra",
      nome: "Vestido longo listras terra",
      preco: 459,
      categoria: "festa",
      marca: null,
      novidade: true,
      destaque: true,
      colecoes: ["desfile"],
      imagens: img("assets/post01.jpg", "Vestido longo com listras em tons de terra, foto do Instagram da Boutique Dendê"),
      descricao: "Vestido longo de alças com listras verticais em terracota, pêssego e azul. Uma das fotos de look da loja.",
      variacoes: [
        V("Terracota", "#C4623A", T(6, 3, 6, 5, 4)),
        V("Areia", "#E6D2B0", T(5, 6, 5, 4, 4))
      ]
    },
    {
      id: "vestido-longo-babados",
      nome: "Vestido longo de babados",
      preco: 489,
      categoria: "festa",
      marca: null,
      novidade: false,
      destaque: true,
      colecoes: ["desfile"],
      imagens: img("assets/post06.jpg", "Vestido longo listrado com babados, foto do Instagram da Boutique Dendê"),
      descricao: "Vestido longo de alças com listras em tijolo e babados na cintura, usado com a bolsa rede.",
      variacoes: [
        V("Tijolo", "#A84832", T(6, 3, 4, 4, 5))
      ]
    },
    {
      id: "vestido-longo-listras-navy",
      nome: "Vestido longo listras navy",
      preco: 469,
      categoria: "festa",
      marca: null,
      novidade: false,
      destaque: false,
      colecoes: ["desfile"],
      imagens: img("assets/post10.jpg", "Vestido longo listrado em azul-marinho no interior da loja, foto do Instagram da Boutique Dendê"),
      descricao: "Vestido longo listrado em marinho e branco, fotografado dentro da Boutique Dendê, com o chapéu de palha.",
      variacoes: [
        V("Marinho", "#1E2A44", T(6, 3, 6, 5, 5)),
        V("Branco", "#F7F4EF", T(5, 5, 6, 4, 4))
      ]
    },
    {
      id: "vestido-listrado-dress-to",
      nome: "Vestido listrado",
      preco: 389,
      categoria: "festa",
      marca: "Dress To",
      marcaNaFoto: true,
      novidade: false,
      destaque: false,
      colecoes: ["dia-das-maes"],
      imagens: img("assets/post11.jpg", "Decote listrado e colar com pingente dourado, foto do Instagram da Boutique Dendê"),
      descricao: "Vestido de listras navy e off-white. A foto do Instagram traz a marca Dress To. O colar da mesma imagem está em Acessórios.",
      variacoes: [
        V("Marinho", "#1E2A44", T(6, 3, 6)),
        V("Off-white", "#F3E6D4", T(5, 6, 5))
      ]
    },
    {
      id: "conjunto-terracota",
      nome: "Conjunto terracota",
      preco: 419,
      categoria: "festa",
      marca: null,
      novidade: false,
      destaque: false,
      imagens: img("assets/post02.jpg", "Conjunto terracota de manga longa, foto do Instagram da Boutique Dendê"),
      descricao: "Conjunto em terracota de manga longa e calça reta, num dos registros de bastidor publicados pela loja.",
      variacoes: [
        V("Terracota", "#C4623A", T(1, 6, 6, undefined, 5))
      ]
    },
    {
      id: "colar-pingente-dourado",
      nome: "Colar pingente dourado",
      preco: 169,
      categoria: "acessorios",
      marca: null,
      novidade: false,
      destaque: true,
      colecoes: ["dia-das-maes"],
      imagens: img("assets/post11.jpg", "Colar dourado com pingente, foto do Instagram da Boutique Dendê"),
      descricao: "Colar de aro com pingente dourado em formato de peixe, o close publicado no Instagram da loja.",
      variacoes: U("Dourado", "#C6A15B", 4)
    },
    {
      id: "bolsa-palha-croche",
      nome: "Bolsa de palha crochê",
      preco: 179,
      categoria: "acessorios",
      marca: null,
      novidade: false,
      destaque: false,
      imagens: img("assets/post04.jpg", "Bolsa de palha de crochê com vestido branco, foto do Instagram da Boutique Dendê"),
      descricao: "Bolsa de palha em crochê com alças de couro, a que aparece com o vestido de renda.",
      variacoes: U("Natural", "#D7B98A", 3)
    },
    {
      id: "bolsa-rede-ambar",
      nome: "Bolsa rede âmbar",
      preco: 149,
      categoria: "acessorios",
      marca: null,
      novidade: false,
      destaque: false,
      imagens: [
        { src: "assets/post06.jpg", alt: "Bolsa rede âmbar com vestido longo listrado, foto do Instagram da Boutique Dendê" },
        { src: "assets/post07.jpg", alt: "Bolsa rede âmbar com look branco, foto do Instagram da Boutique Dendê" }
      ],
      descricao: "Bolsa rede no tom âmbar, vista com o vestido de babados e com o look branco das ruas de pedra.",
      variacoes: U("Âmbar", "#C47A2C", 5)
    },
    {
      id: "chapeu-palha",
      nome: "Chapéu de palha",
      preco: 139,
      categoria: "acessorios",
      marca: null,
      novidade: true,
      destaque: false,
      imagens: img("assets/post10.jpg", "Chapéu de palha na loja, foto do Instagram da Boutique Dendê"),
      descricao: "Chapéu de palha de aba larga, fotografado no interior da Boutique Dendê.",
      variacoes: U("Natural", "#D7B98A", 2)
    },
    {
      id: "cinto-conchas",
      nome: "Cinto de conchas",
      preco: 119,
      categoria: "acessorios",
      marca: null,
      novidade: false,
      destaque: false,
      imagens: img("assets/post03.jpg", "Detalhe de conchas do biquíni, foto do Instagram da Boutique Dendê"),
      descricao: "Cinto de conchas visto no detalhe do biquíni. Neste exemplo o estoque está zerado, para mostrar a peça esgotada.",
      variacoes: U("Natural", "#D7B98A", 0)
    },
    {
      id: "colar-corrente-fina",
      nome: "Colar corrente fina",
      preco: 129,
      categoria: "acessorios",
      marca: null,
      novidade: false,
      destaque: false,
      imagens: img("assets/post01.jpg", "Colar fino usado com vestido longo listrado, foto do Instagram da Boutique Dendê"),
      descricao: "Corrente fina dourada que acompanha o vestido longo de listras terra na foto da loja.",
      variacoes: U("Dourado", "#C6A15B", 3)
    },
    {
      id: "pulseiras-turquesa",
      nome: "Pulseiras turquesa",
      preco: 89,
      categoria: "acessorios",
      marca: null,
      novidade: false,
      destaque: false,
      imagens: img("assets/post07.jpg", "Pulseiras turquesa no pulso, no look branco, foto do Instagram da Boutique Dendê"),
      descricao: "Conjunto de pulseiras turquesa que aparece nos looks brancos e no vestido de babados. A foto mostra o look inteiro, não a pulseira isolada.",
      variacoes: U("Turquesa", "#3AA6A0", 6)
    }
  ];

  lista.forEach(function (p, i) {
    p.exemplo = true;
    p.ordem = i + 1;
    p.sku = "EX-" + String(i + 1).padStart(3, "0");
    if (!p.colecoes) p.colecoes = [];
    if (!("marca" in p) || p.marca === undefined) p.marca = null;
    if (p.marcaNaFoto !== true) p.marcaNaFoto = false;
    if (p.novidade !== true) p.novidade = false;
    if (p.destaque !== true) p.destaque = false;
  });

  globalThis.PRODUTOS_EXEMPLO = lista;
})();
