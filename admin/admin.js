(function () {
  var FLAG = "bd_admin_demo";
  var pagina = document.body.getAttribute("data-pagina");

  if (pagina === "login") {
    var entrar = document.getElementById("entrar-demo");
    if (entrar) entrar.addEventListener("click", function () {
      try { sessionStorage.setItem(FLAG, "1"); } catch (e) { /* sessão indisponível: o painel volta ao login */ }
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
  var PRODUTOS = globalThis.PRODUTOS_EXEMPLO || [];
  var limiar = (CFG.adminDemo && Number(CFG.adminDemo.estoqueBaixoAte)) || 2;
  var categorias = {};
  (CFG.categorias || []).forEach(function (cat) { categorias[cat.id] = cat.nome; });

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
  function linhasEstoque() {
    var linhas = [];
    PRODUTOS.forEach(function (produto) {
      (produto.variacoes || []).forEach(function (variacao) {
        Object.keys(variacao.tamanhos || {}).forEach(function (tamanho) {
          var qtd = Number(variacao.tamanhos[tamanho]) || 0;
          linhas.push({
            nome: produto.nome,
            colecao: categorias[produto.categoria] || produto.categoria,
            colecaoId: produto.categoria,
            variacao: variacao.cor + " · " + tamanho,
            qtd: qtd,
            status: statusDe(qtd),
            foto: (produto.imagens && produto.imagens[0]) || null
          });
        });
      });
    });
    return linhas;
  }

  var todas = linhasEstoque();
  var somaPecas = todas.reduce(function (s, linha) { return s + linha.qtd; }, 0);
  var alertas = todas.filter(function (linha) { return linha.status.id === "baixo"; }).length;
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

  var filtro = document.getElementById("filtro-colecao");
  var opcaoTodas = el("option");
  opcaoTodas.value = "";
  opcaoTodas.textContent = "Todas as coleções";
  filtro.appendChild(opcaoTodas);
  (CFG.categorias || []).forEach(function (cat) {
    var opcao = el("option");
    opcao.value = cat.id;
    opcao.textContent = cat.nome;
    filtro.appendChild(opcao);
  });

  var busca = document.getElementById("busca-estoque");
  var tabela = document.getElementById("tabela");

  function desenharTabela() {
    var termo = (busca.value || "").toLocaleLowerCase("pt-BR");
    var colecao = filtro.value;
    var visiveis = todas.filter(function (linha) {
      if (colecao && linha.colecaoId !== colecao) return false;
      if (termo && linha.nome.toLocaleLowerCase("pt-BR").indexOf(termo) === -1) return false;
      return true;
    });
    tabela.textContent = "";
    var table = el("table");
    var thead = el("thead");
    var trh = el("tr");
    ["", "Peça", "Coleção", "Tamanho / cor", "Qtd.", "Status", ""].forEach(function (titulo) {
      var th = el("th");
      th.textContent = titulo;
      trh.appendChild(th);
    });
    thead.appendChild(trh);
    var tbody = el("tbody");
    if (!visiveis.length) {
      var vazio = el("tr");
      var td = el("td");
      td.colSpan = 7;
      td.textContent = "Nenhuma peça de exemplo com esse filtro.";
      vazio.appendChild(td);
      tbody.appendChild(vazio);
    }
    visiveis.forEach(function (linha) {
      var tr = el("tr");
      var fotoTd = el("td");
      fotoTd.setAttribute("data-rotulo", "Foto");
      if (linha.foto) {
        var img = el("img");
        img.src = "../" + linha.foto.src;
        img.alt = linha.foto.alt || "";
        img.width = 48;
        img.height = 64;
        img.loading = "lazy";
        img.decoding = "async";
        fotoTd.appendChild(img);
      }
      tr.appendChild(fotoTd);
      [["Peça", linha.nome], ["Coleção", linha.colecao], ["Tamanho / cor", linha.variacao], ["Qtd.", String(linha.qtd)]].forEach(function (par) {
        var td = el("td");
        td.setAttribute("data-rotulo", par[0]);
        td.textContent = par[1];
        tr.appendChild(td);
      });
      var statusTd = el("td");
      statusTd.setAttribute("data-rotulo", "Status");
      var selo = el("span", "selo " + linha.status.id);
      selo.textContent = linha.status.nome;
      statusTd.appendChild(selo);
      tr.appendChild(statusTd);
      var acao = el("td");
      var botao = el("button", "btn ghost");
      botao.type = "button";
      botao.textContent = "Editar";
      botao.addEventListener("click", function () { abrirModal("Editar " + linha.nome); });
      acao.appendChild(botao);
      tr.appendChild(acao);
      tbody.appendChild(tr);
    });
    table.appendChild(thead);
    table.appendChild(tbody);
    tabela.appendChild(table);
  }

  var lista = document.getElementById("lista-pedidos");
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
    lista.appendChild(artigo);
  });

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

  busca.addEventListener("input", desenharTabela);
  filtro.addEventListener("change", desenharTabela);
  desenharTabela();

  var menu = document.getElementById("menu-admin");
  var abreMenu = document.getElementById("abre-menu-admin");
  abreMenu.addEventListener("click", function () {
    var aberto = menu.classList.toggle("aberta");
    abreMenu.setAttribute("aria-expanded", aberto ? "true" : "false");
  });
  document.getElementById("sair").addEventListener("click", function () {
    try { sessionStorage.removeItem(FLAG); } catch (e) { /* segue para o login mesmo assim */ }
    location.href = "index.html";
  });
})();
