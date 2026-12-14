(function () {
  var raiz = document.getElementById("carrinho-raiz");
  if (!raiz || !globalThis.BD) return;
  var BD = globalThis.BD;

  function render() {
    var linhas = BD.linhasCarrinho();
    if (!linhas.length) {
      raiz.innerHTML = '<div class="pagina envolve">' + BD.migalhas([{ nome: "Carrinho" }]) +
        '<div id="faixa-confianca" data-compacto="1"></div>' +
        '<h1>Carrinho</h1><div class="caixa"><p>Sua sacola está vazia.</p><p><a class="btn" href="produtos.html">Ver peças</a></p></div></div>';
      if (BD.montarConfianca) BD.montarConfianca(document.getElementById("faixa-confianca"), true);
      return;
    }
    var itens = linhas.map(function (linha) {
      var item = linha.item;
      var chave = BD.chaveItem(item.id, item.cor, item.tamanho);
      var foto = linha.produto.imagens[0];
      return '<article class="item-carrinho"><a href="produto.html?id=' + encodeURIComponent(linha.produto.id) + '"><img src="' + BD.esc(foto.src) + '" alt="' + BD.esc(foto.alt) + '" width="72" height="90" decoding="async"></a>' +
        '<div><h3><a href="produto.html?id=' + encodeURIComponent(linha.produto.id) + '">' + BD.esc(linha.produto.nome) + "</a></h3>" +
        "<p>" + BD.esc(item.cor) + " · " + BD.esc(item.tamanho) + "</p>" +
        '<div class="linha-preco"><div class="qtd">' +
          '<button type="button" data-acao="menos" data-chave="' + BD.esc(chave) + '" aria-label="Diminuir">−</button><span>' + BD.esc(item.qtd) + "</span>" +
          '<button type="button" data-acao="mais" data-chave="' + BD.esc(chave) + '" aria-label="Aumentar">+</button></div>' +
          "<strong>" + BD.brl(linha.total) + "</strong></div>" +
        '<button type="button" class="link-texto" data-acao="remover" data-chave="' + BD.esc(chave) + '">Remover</button></div></article>';
    }).join("");
    raiz.innerHTML = '<div class="pagina envolve">' + BD.migalhas([{ nome: "Carrinho" }]) +
      '<div id="faixa-confianca" data-compacto="1"></div><h1>Carrinho</h1><div class="carrinho-layout"><div>' + itens + "</div>" +
      '<aside class="resumo"><h2>Resumo</h2><div id="frete-carrinho"></div>' +
      '<p><a class="btn cheia" href="checkout.html">Fechar pedido</a></p><p><a href="produtos.html">Continuar escolhendo</a></p></aside></div></div>';
    if (BD.montarConfianca) BD.montarConfianca(document.getElementById("faixa-confianca"), true);
    if (BD.frete) BD.frete.montar(document.getElementById("frete-carrinho"), "carrinho");
  }

  raiz.addEventListener("click", function (evento) {
    var botao = evento.target.closest("[data-acao]");
    if (!botao) return;
    var acao = botao.getAttribute("data-acao");
    var chave = botao.getAttribute("data-chave");
    if (acao === "mais") BD.alterarQtd(chave, 1);
    if (acao === "menos") BD.alterarQtd(chave, -1);
    if (acao === "remover") BD.remover(chave);
  });

  document.addEventListener("bd:carrinho", render);
  render();
})();
