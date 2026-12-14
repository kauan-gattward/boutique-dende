(function () {
  var FLAG = "bd_admin_demo";
  var pagina = document.body.getAttribute("data-pagina");

  if (pagina === "login") {
    var entrar = document.getElementById("entrar-demo");
    if (entrar) entrar.addEventListener("click", function () {
      try { sessionStorage.setItem(FLAG, "1"); } catch (e) { /* o painel volta ao login */ }
      location.href = "painel.html";
    });
    return;
  }

  if (pagina !== "painel") return;
  var sessao = "";
  try { sessao = sessionStorage.getItem(FLAG) || ""; } catch (e) { sessao = ""; }
  if (sessao !== "1") {
    location.replace("index.html");
    return;
  }
  document.body.classList.add("liberado");

  var CFG = globalThis.LOJA_CONFIG || {};
  var CATALOGO = globalThis.CATALOGO;
  if (!CATALOGO) return;
  var limiar = (CFG.adminDemo && Number(CFG.adminDemo.estoqueBaixoAte)) || 2;

  var pedidos = [
    { numero: "#1042", cliente: "Cliente exemplo 1", status: "Pago", classe: "pago", total: 459 },
    { numero: "#1041", cliente: "Cliente exemplo 2", status: "Separando", classe: "separando", total: 298 },
    { numero: "#1038", cliente: "Cliente exemplo 3", status: "Enviado", classe: "enviado", total: 489 },
    { numero: "#1033", cliente: "Cliente exemplo 4", status: "Entregue", classe: "entregue", total: 219 },
    { numero: "#1029", cliente: "Cliente exemplo 5", status: "Pago", classe: "pago", total: 359 }
  ];
  var meses = [
    { nome: "Jul", valor: 980 },
    { nome: "Ago", valor: 1120 },
    { nome: "Set", valor: 1340 },
    { nome: "Out", valor: 1210 },
    { nome: "Nov", valor: 1560 },
    { nome: "Dez", valor: 1824 }
  ];

  function brl(n) {
    return Number(n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }
  function el(tag, classe) {
    var no = document.createElement(tag);
    if (classe) no.className = classe;
    return no;
  }
  function statusDe(qtd) {
    if (qtd <= 0) return { id: "esgotado", nome: "Esgotado" };
    if (qtd <= limiar) return { id: "baixo", nome: "Baixo" };
    return { id: "ok", nome: "Em estoque" };
  }
  function categoriaDe(id) {
    return (CATALOGO.categorias || []).find(function (c) { return c.id === id; }) || null;
  }
  function subDe(cat, id) {
    return cat && (cat.subcategorias || []).find(function (s) { return s.id === id; });
  }
  function caminho(produto) {
    var cat = categoriaDe(produto.categorias[0]);
    var sub = subDe(cat, produto.subcategoria);
    if (!cat) return "";
    return sub ? cat.nome + " > " + sub.nome : cat.nome;
  }
  function rotuloVar(v) {
    var partes = [];
    if (v.atributos && v.atributos.Tamanho) partes.push(v.atributos.Tamanho);
    if (v.atributos && v.atributos.Cor) partes.push(v.atributos.Cor);
    if (!partes.length) partes.push(v.cor || v.tamanho || "");
    return partes.join(" · ");
  }

  var todas = [];
  (CATALOGO.produtos || []).forEach(function (produto) {
    (produto.variacoes || []).forEach(function (variacao) {
      todas.push({ produto: produto, variacao: variacao, status: statusDe(variacao.estoque) });
    });
  });
  var somaPecas = todas.reduce(function (s, linha) { return s + linha.variacao.estoque; }, 0);
  var alertas = todas.filter(function (linha) { return linha.status.id === "baixo"; }).length;
  var esgotados = todas.filter(function (linha) { return linha.status.id === "esgotado"; }).length;
  var vendasMes = pedidos.reduce(function (s, pedido) { return s + pedido.total; }, 0);

  function card(rotulo, valor) {
    var artigo = el("article", "card-num");
    var forte = el("strong");
    forte.textContent = valor;
    var span = el("span");
    span.textContent = rotulo;
    artigo.appendChild(forte);
    artigo.appendChild(span);
    return artigo;
  }
  var cards = document.getElementById("cards");
  cards.appendChild(card("Vendas do mês", brl(vendasMes)));
  cards.appendChild(card("Pedidos recentes", String(pedidos.length)));
  cards.appendChild(card("Peças em estoque", String(somaPecas)));
  cards.appendChild(card("Alertas de estoque baixo", String(alertas)));
  document.getElementById("nota-estoque").textContent = esgotados + " variações esgotadas no exemplo. O alerta de estoque baixo vale de 1 até " + limiar + ".";

  var grafico = document.getElementById("grafico-caixa");
  var max = meses.reduce(function (m, item) { return Math.max(m, item.valor); }, 1);
  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 360 160");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Gráfico de exemplo das vendas dos últimos meses");
  meses.forEach(function (mes, indice) {
    var altura = Math.max(4, Math.round((mes.valor / max) * 110));
    var x = 20 + indice * 56;
    var y = 130 - altura;
    var barra = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    barra.setAttribute("x", String(x));
    barra.setAttribute("y", String(y));
    barra.setAttribute("width", "32");
    barra.setAttribute("height", String(altura));
    barra.setAttribute("rx", "6");
    barra.setAttribute("fill", indice === meses.length - 1 ? "#B5512B" : "#E8A317");
    var legenda = document.createElementNS("http://www.w3.org/2000/svg", "text");
    legenda.setAttribute("x", String(x + 16));
    legenda.setAttribute("y", "148");
    legenda.setAttribute("text-anchor", "middle");
    legenda.setAttribute("fill", "#3A2118");
    legenda.setAttribute("font-size", "12");
    legenda.textContent = mes.nome;
    svg.appendChild(barra);
    svg.appendChild(legenda);
  });
  grafico.appendChild(svg);
  var notaGrafico = el("p", "nota");
  notaGrafico.textContent = "Dezembro de exemplo soma os cinco pedidos da lista: " + brl(vendasMes) + ".";
  grafico.appendChild(notaGrafico);

  var modal = document.getElementById("modal");
  var modalTitulo = document.getElementById("modal-titulo");
  var modalAviso = document.getElementById("modal-aviso");
  function abrirModal(titulo) {
    modalTitulo.textContent = titulo;
    modalAviso.textContent = "Demonstração: nada é salvo";
    modal.classList.add("aberto");
    modal.setAttribute("aria-hidden", "false");
    document.getElementById("fecha-modal").focus();
  }
  function fecharModal() {
    modal.classList.remove("aberto");
    modal.setAttribute("aria-hidden", "true");
  }
  document.getElementById("adicionar-peca").addEventListener("click", function () { abrirModal("Adicionar peça"); });
  document.getElementById("fecha-modal").addEventListener("click", fecharModal);
  document.getElementById("fechar-modal-acao").addEventListener("click", fecharModal);
  modal.addEventListener("click", function (evento) { if (evento.target === modal) fecharModal(); });
  document.addEventListener("keydown", function (evento) { if (evento.key === "Escape") fecharModal(); });

  var listaProdutos = document.getElementById("lista-produtos");
  (CATALOGO.produtos || []).forEach(function (produto) {
    var artigo = el("article", "item-admin");
    var topo = el("div", "item-topo");
    var foto = produto.imagens && produto.imagens[0];
    if (foto) {
      var img = el("img");
      img.src = "../" + foto.src;
      img.alt = foto.alt || "";
      img.width = 48;
      img.height = 64;
      img.loading = "lazy";
      img.decoding = "async";
      topo.appendChild(img);
    }
    var nome = el("div");
    var forte = el("strong");
    forte.textContent = produto.nome;
    var meta = el("p", "nota");
    meta.textContent = caminho(produto) + " · " + produto.variacoes.length + " variações";
    nome.appendChild(forte);
    nome.appendChild(meta);
    topo.appendChild(nome);
    var botao = el("button", "btn ghost");
    botao.type = "button";
    botao.textContent = "Variações";
    botao.setAttribute("aria-expanded", "false");
    topo.appendChild(botao);
    var detalhe = el("div", "variacoes");
    detalhe.hidden = true;
    produto.variacoes.forEach(function (variacao) {
      var linha = el("div", "linha-var");
      var sku = el("span", "sku");
      sku.textContent = variacao.sku;
      var spec = el("span");
      spec.textContent = rotuloVar(variacao);
      var preco = el("span");
      preco.textContent = brl(variacao.preco);
      var qtd = el("span");
      qtd.textContent = String(variacao.estoque) + " un.";
      var estado = statusDe(variacao.estoque);
      var selo = el("span", "selo " + estado.id);
      selo.textContent = estado.nome;
      var editar = el("button", "btn ghost");
      editar.type = "button";
      editar.textContent = "Editar";
      editar.addEventListener("click", function () { abrirModal("Editar " + produto.nome); });
      linha.appendChild(sku);
      linha.appendChild(spec);
      linha.appendChild(preco);
      linha.appendChild(qtd);
      linha.appendChild(selo);
      linha.appendChild(editar);
      detalhe.appendChild(linha);
    });
    botao.addEventListener("click", function () {
      detalhe.hidden = !detalhe.hidden;
      botao.setAttribute("aria-expanded", detalhe.hidden ? "false" : "true");
      botao.textContent = detalhe.hidden ? "Variações" : "Ocultar";
    });
    artigo.appendChild(topo);
    artigo.appendChild(detalhe);
    listaProdutos.appendChild(artigo);
  });

  var filtroCat = document.getElementById("filtro-categoria");
  var opTodas = el("option");
  opTodas.value = "";
  opTodas.textContent = "Todas as categorias";
  filtroCat.appendChild(opTodas);
  (CATALOGO.categorias || []).forEach(function (cat) {
    var op = el("option");
    op.value = cat.id;
    op.textContent = cat.nome;
    filtroCat.appendChild(op);
  });
  var filtroStatus = document.getElementById("filtro-status");
  [["", "Todos os status"], ["ok", "Em estoque"], ["baixo", "Baixo"], ["esgotado", "Esgotado"]].forEach(function (par) {
    var op = el("option");
    op.value = par[0];
    op.textContent = par[1];
    filtroStatus.appendChild(op);
  });
  var busca = document.getElementById("busca-estoque");
  var listaEstoque = document.getElementById("lista-estoque");

  function desenharEstoque() {
    var termo = (busca.value || "").toLocaleLowerCase("pt-BR");
    var cat = filtroCat.value;
    var st = filtroStatus.value;
    var visiveis = todas.filter(function (linha) {
      if (cat && linha.produto.categorias[0] !== cat) return false;
      if (st && linha.status.id !== st) return false;
      if (!termo) return true;
      var blob = (linha.produto.nome + " " + linha.variacao.sku).toLocaleLowerCase("pt-BR");
      return blob.indexOf(termo) !== -1;
    });
    listaEstoque.textContent = "";
    if (!visiveis.length) {
      var vazio = el("p");
      vazio.textContent = "Nenhuma variação de exemplo com esse filtro.";
      listaEstoque.appendChild(vazio);
      return;
    }
    visiveis.forEach(function (linha) {
      var artigo = el("article", "linha-var item-admin" + (linha.variacao.estoque <= limiar ? " alerta" : ""));
      var sku = el("strong", "sku");
      sku.textContent = linha.variacao.sku;
      var nome = el("span");
      nome.textContent = linha.produto.nome + " · " + rotuloVar(linha.variacao);
      var colecao = el("span");
      colecao.textContent = caminho(linha.produto);
      var qtd = el("span");
      qtd.textContent = String(linha.variacao.estoque) + " un.";
      var selo = el("span", "selo " + linha.status.id);
      selo.textContent = linha.status.nome;
      artigo.appendChild(sku);
      artigo.appendChild(nome);
      artigo.appendChild(colecao);
      artigo.appendChild(qtd);
      artigo.appendChild(selo);
      listaEstoque.appendChild(artigo);
    });
  }
  busca.addEventListener("input", desenharEstoque);
  filtroCat.addEventListener("change", desenharEstoque);
  filtroStatus.addEventListener("change", desenharEstoque);
  desenharEstoque();

  var listaCat = document.getElementById("lista-categorias");
  (CATALOGO.categorias || []).forEach(function (cat) {
    var bloco = el("article", "item-admin");
    var produtosCat = (CATALOGO.produtos || []).filter(function (p) { return p.categorias[0] === cat.id; });
    var titulo = el("h3");
    titulo.textContent = cat.nome;
    var conta = el("p");
    conta.textContent = produtosCat.length + (produtosCat.length === 1 ? " produto" : " produtos");
    bloco.appendChild(titulo);
    bloco.appendChild(conta);
    (cat.subcategorias || []).forEach(function (sub) {
      var n = produtosCat.filter(function (p) { return p.subcategoria === sub.id; }).length;
      var linha = el("p", "nota");
      linha.textContent = sub.nome + " · " + n + (n === 1 ? " produto" : " produtos");
      bloco.appendChild(linha);
    });
    listaCat.appendChild(bloco);
  });

  var listaPedidos = document.getElementById("lista-pedidos");
  pedidos.forEach(function (pedido) {
    var artigo = el("article", "pedido");
    var nome = el("strong");
    nome.textContent = pedido.numero + " · " + pedido.cliente;
    var valor = el("span");
    valor.textContent = brl(pedido.total);
    var selo = el("span", "selo " + pedido.classe);
    selo.textContent = pedido.status;
    artigo.appendChild(nome);
    artigo.appendChild(valor);
    artigo.appendChild(selo);
    listaPedidos.appendChild(artigo);
  });

  var abas = ["produtos", "estoque", "categorias", "pedidos"];
  function mostrar(id) {
    abas.forEach(function (aba) {
      document.getElementById("painel-" + aba).hidden = aba !== id;
      document.getElementById("aba-" + aba).setAttribute("aria-selected", aba === id ? "true" : "false");
    });
  }
  abas.forEach(function (aba) {
    document.getElementById("aba-" + aba).addEventListener("click", function () { mostrar(aba); });
  });

  document.getElementById("sair").addEventListener("click", function () {
    try { sessionStorage.removeItem(FLAG); } catch (e) { /* segue para o login */ }
    location.href = "index.html";
  });
})();
