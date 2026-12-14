(function () {
  var raiz = document.getElementById("produto-raiz");
  if (!raiz || !globalThis.BD) return;
  var BD = globalThis.BD;
  var id = new URLSearchParams(location.search).get("id");
  var produto = BD.produto(id);

  if (!produto) {
    document.title = "Peça não encontrada • Boutique Dendê";
    raiz.innerHTML = '<div class="pagina envolve"><p class="sobretitulo">Catálogo de exemplo</p><h1>Peça não encontrada</h1><p>Esse link não corresponde a nenhuma peça de exemplo.</p><p><a class="btn" href="produtos.html">Ver peças</a></p></div>';
    return;
  }

  var cor = produto.variacoes[0].cor;
  var tamanho = "";
  var qtd = 1;
  var foto = 0;
  produto.variacoes.forEach(function (v) {
    var chaves = Object.keys(v.tamanhos);
    var tem = chaves.some(function (t) { return Number(v.tamanhos[t]) > 0; });
    if (tem && cor === produto.variacoes[0].cor && !algumEstoque(produto.variacoes[0])) {
      cor = v.cor;
    }
  });
  tamanho = primeiroTamanho(cor);

  function algumEstoque(variacao) {
    return Object.keys(variacao.tamanhos).some(function (t) { return Number(variacao.tamanhos[t]) > 0; });
  }

  function primeiroTamanho(nomeCor) {
    var variacao = produto.variacoes.find(function (v) { return v.cor === nomeCor; }) || produto.variacoes[0];
    var ordem = BD.CFG.tamanhosOrdem.filter(function (t) {
      return Object.prototype.hasOwnProperty.call(variacao.tamanhos, t);
    });
    var comEstoque = ordem.find(function (t) { return Number(variacao.tamanhos[t]) > 0; });
    return comEstoque || ordem[0];
  }

  function render() {
    var variacao = produto.variacoes.find(function (v) { return v.cor === cor; }) || produto.variacoes[0];
    cor = variacao.cor;
    if (!Object.prototype.hasOwnProperty.call(variacao.tamanhos, tamanho)) tamanho = primeiroTamanho(cor);
    var est = BD.estoque(produto, cor, tamanho);
    var noCarrinho = BD.qtdNoCarrinho(produto.id, cor, tamanho);
    var disponivel = Math.max(0, est - noCarrinho);
    if (qtd > disponivel) qtd = disponivel || 1;
    if (qtd < 1) qtd = 1;
    var cat = BD.categoria(produto.categoria);
    var imagem = produto.imagens[Math.min(foto, produto.imagens.length - 1)];
    document.title = produto.nome + " • Boutique Dendê";
    var cores = produto.variacoes.map(function (v) {
      return '<button type="button" class="cor" data-cor="' + BD.esc(v.cor) + '" aria-pressed="' + (v.cor === cor ? "true" : "false") + '"><i style="background:' + (/^#[0-9A-Fa-f]{6}$/.test(v.hex) ? v.hex : "#ccc") + '"></i>' + BD.esc(v.cor) + "</button>";
    }).join("");
    var ordem = BD.CFG.tamanhosOrdem.filter(function (t) {
      return Object.prototype.hasOwnProperty.call(variacao.tamanhos, t);
    });
    var tamanhos = ordem.map(function (t) {
      var q = Number(variacao.tamanhos[t]) || 0;
      return '<button type="button" class="opcao" data-tamanho="' + BD.esc(t) + '" aria-pressed="' + (t === tamanho ? "true" : "false") + '"' + (q === 0 ? " disabled" : "") + ">" + BD.esc(t) + "</button>";
    }).join("");
    var estoqueTxt = est === 0 ? "Esgotado neste tamanho (exemplo)" : (est <= 2 ? "Últimas unidades de exemplo (" + est + ")" : "Em estoque (exemplo)");
    var miniaturas = produto.imagens.length > 1 ? '<div class="miniaturas">' + produto.imagens.map(function (img, indice) {
      return '<button type="button" data-foto="' + indice + '" aria-pressed="' + (indice === foto ? "true" : "false") + '" aria-label="Foto ' + (indice + 1) + '"><img src="' + BD.esc(img.src) + '" alt=""></button>';
    }).join("") + "</div>" : "";
    var relacionados = BD.PRODUTOS.filter(function (p) {
      return p.categoria === produto.categoria && p.id !== produto.id;
    }).slice(0, 4);
    var guia = ordem.length === 1 && ordem[0] === "Único"
      ? ""
      : '<button type="button" class="link-texto" data-acao="guia">Guia de tamanhos (provisório)</button>';

    raiz.innerHTML = '<div class="pagina envolve">' +
      BD.migalhas([{ nome: cat ? cat.nome : "Peças", href: "produtos.html?cat=" + encodeURIComponent(produto.categoria) }, { nome: produto.nome }]) +
      '<article class="produto"><div class="galeria-produto"><img class="principal" src="' + BD.esc(imagem.src) + '" alt="' + BD.esc(imagem.alt) + '">' + miniaturas + "</div>" +
      '<div class="compra"><p class="sku">' + BD.esc((variacao.skus && variacao.skus[tamanho]) || produto.sku) + " · exemplo</p><h1>" + BD.esc(produto.nome) + "</h1>" +
      (produto.marca ? "<p>" + BD.esc(produto.marca) + (produto.marcaNaFoto ? " · marca visível na foto do Instagram" : "") + "</p>" : "") +
      '<p class="preco-grande">' + BD.brl(produto.preco) + '</p><p class="nota">Preço e estoque de exemplo.</p>' +
      '<div class="bloco"><span>Cor</span><div class="grupo-opcoes">' + cores + "</div></div>" +
      '<div class="bloco"><span>Tamanho</span><div class="grupo-opcoes">' + tamanhos + "</div>" + guia + "</div>" +
      '<p class="estoque' + (est <= 2 ? " baixo" : "") + '">' + BD.esc(estoqueTxt) + "</p>" +
      '<div class="linha-preco"><div class="qtd"><button type="button" data-acao="menos" aria-label="Diminuir">−</button><span>' + qtd + '</span><button type="button" data-acao="mais" aria-label="Aumentar">+</button></div>' +
      '<button type="button" class="btn" data-acao="add"' + (disponivel <= 0 ? " disabled" : "") + ">" + (disponivel <= 0 ? (est === 0 ? "Esgotado" : "Estoque de exemplo no carrinho") : "Adicionar ao carrinho") + "</button></div>" +
      "<p>" + BD.esc(produto.descricao) + "</p>" +
      '<div id="faixa-confianca"></div>' +
      '<p class="nota">Foto do Instagram da Boutique Dendê, usada como referência. Composição e cuidados: a confirmar com a loja.</p>' +
      '<div id="frete-produto"></div>' +
      "</div></article>" +
      (relacionados.length ? '<section class="relacionados"><h2>Na mesma coleção</h2><div class="grade">' + relacionados.map(BD.cardProduto).join("") + "</div></section>" : "") +
      "</div>";
    if (BD.montarConfianca) BD.montarConfianca(document.getElementById("faixa-confianca"), false);
    if (BD.frete) BD.frete.montar(document.getElementById("frete-produto"), "produto");
    var principal = raiz.querySelector(".principal");
    if (principal) {
      principal.setAttribute("fetchpriority", "high");
      principal.decoding = "async";
      principal.width = 720;
      principal.height = 960;
    }
  }

  raiz.addEventListener("click", function (evento) {
    var corBtn = evento.target.closest("[data-cor]");
    if (corBtn) {
      cor = corBtn.getAttribute("data-cor");
      tamanho = primeiroTamanho(cor);
      qtd = 1;
      render();
      return;
    }
    var tamBtn = evento.target.closest("[data-tamanho]");
    if (tamBtn && !tamBtn.disabled) {
      tamanho = tamBtn.getAttribute("data-tamanho");
      qtd = 1;
      render();
      return;
    }
    var fotoBtn = evento.target.closest("[data-foto]");
    if (fotoBtn) {
      foto = Number(fotoBtn.getAttribute("data-foto")) || 0;
      render();
      return;
    }
    var acao = evento.target.closest("[data-acao]");
    if (!acao) return;
    var nome = acao.getAttribute("data-acao");
    var est = BD.estoque(produto, cor, tamanho);
    var disponivel = Math.max(0, est - BD.qtdNoCarrinho(produto.id, cor, tamanho));
    if (nome === "mais" && qtd < disponivel) qtd += 1;
    if (nome === "menos" && qtd > 1) qtd -= 1;
    if (nome === "guia") BD.abrirGuia();
    if (nome === "add") {
      var resultado = BD.adicionar(produto.id, cor, tamanho, qtd);
      BD.toast(resultado.mensagem);
      if (resultado.ok) {
        qtd = 1;
        BD.abrirGaveta();
      }
    }
    if (nome !== "guia") render();
  });

  document.addEventListener("bd:carrinho", function () {
    if (document.body.classList.contains("carrinho-aberto")) return;
    render();
  });

  render();
})();
