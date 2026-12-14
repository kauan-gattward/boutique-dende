/**
 * Chrome, carrinho (localStorage) e utilidades compartilhadas.
 * Nenhum dado sai do navegador.
 */
(function () {
  var CFG = globalThis.LOJA_CONFIG;
  var PRODUTOS = globalThis.PRODUTOS_EXEMPLO;
  if (!CFG || !PRODUTOS) return;

  function esc(valor) {
    return String(valor == null ? "" : valor).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function brl(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function hexSeguro(hex) {
    return /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : "#cccccc";
  }

  function digitos(valor) {
    return String(valor || "").replace(/\D/g, "");
  }

  function lerStorage(tipo, chave, fallback) {
    try {
      var bruto = tipo.getItem(chave);
      if (!bruto) return fallback;
      return JSON.parse(bruto);
    } catch (e) {
      return fallback;
    }
  }

  function gravarStorage(tipo, chave, valor) {
    try {
      tipo.setItem(chave, JSON.stringify(valor));
    } catch (e) {
      /* modo privado ou cota cheia: a simulação continua só na memória da página */
    }
  }

  function categoria(id) {
    return CFG.categorias.find(function (c) { return c.id === id; }) || null;
  }

  function colecao(id) {
    return CFG.colecoes.find(function (c) { return c.id === id; }) || null;
  }

  function produto(id) {
    return PRODUTOS.find(function (p) { return p.id === id; }) || null;
  }

  function temTamanho(p, tamanho) {
    return p.variacoes.some(function (v) {
      return Object.prototype.hasOwnProperty.call(v.tamanhos, tamanho);
    });
  }

  function estoque(p, cor, tamanho) {
    var variacao = p.variacoes.find(function (v) { return v.cor === cor; });
    if (!variacao || !Object.prototype.hasOwnProperty.call(variacao.tamanhos, tamanho)) return 0;
    return Number(variacao.tamanhos[tamanho]) || 0;
  }

  function medidasDe(p, cor, tamanho) {
    var variacao = p.variacoes.find(function (v) { return v.cor === cor; });
    if (!variacao || !variacao.medidas) return null;
    return variacao.medidas[tamanho] || null;
  }

  function volumeExemplo(modo) {
    var itens = lerCarrinho().itens;
    if (itens.length) {
      var peso = 0;
      var tem = false;
      itens.forEach(function (item) {
        var p = produto(item.id);
        var m = p && medidasDe(p, item.cor, item.tamanho);
        if (!m) return;
        tem = true;
        peso += m.pesoKg * Number(item.qtd);
      });
      if (!tem) return null;
      return {
        peso: peso.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        medidas: "soma das peças do carrinho"
      };
    }
    if (modo !== "produto") return null;
    var id = "";
    try { id = new URLSearchParams(location.search).get("id") || ""; } catch (e) { id = ""; }
    var p = produto(id);
    if (!p) return null;
    var corBtn = document.querySelector("[data-cor][aria-pressed=true]");
    var tamBtn = document.querySelector("[data-tamanho][aria-pressed=true]");
    var cor = corBtn ? corBtn.getAttribute("data-cor") : p.variacoes[0].cor;
    var tam = tamBtn ? tamBtn.getAttribute("data-tamanho") : "";
    var m = medidasDe(p, cor, tam);
    if (!m) return null;
    return {
      peso: Number(m.pesoKg).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      medidas: "altura " + m.alturaCm + " cm, largura " + m.larguraCm + " cm, comprimento " + m.comprimentoCm + " cm"
    };
  }

  function estoqueTotal(p) {
    return p.variacoes.reduce(function (soma, v) {
      return soma + Object.keys(v.tamanhos).reduce(function (s, t) {
        return s + (Number(v.tamanhos[t]) || 0);
      }, 0);
    }, 0);
  }

  function lerCarrinho() {
    var bruto = lerStorage(localStorage, CFG.armazenamento.carrinho, null) || {};
    var itens = Array.isArray(bruto.itens) ? bruto.itens : [];
    return {
      itens: itens.filter(function (item) {
        return item && produto(item.id) && item.cor && item.tamanho && Number(item.qtd) > 0;
      }),
      frete: bruto.frete && typeof bruto.frete === "object" ? bruto.frete : null
    };
  }

  function gravarCarrinho(carrinho) {
    var atual = lerStorage(localStorage, CFG.armazenamento.carrinho, null) || {};
    gravarStorage(localStorage, CFG.armazenamento.carrinho, {
      itens: carrinho.itens || [],
      frete: carrinho.frete !== undefined ? carrinho.frete : (atual.frete || null)
    });
    document.dispatchEvent(new CustomEvent("bd:carrinho"));
  }

  function qtdNoCarrinho(id, cor, tamanho) {
    return lerCarrinho().itens.reduce(function (soma, item) {
      if (item.id === id && item.cor === cor && item.tamanho === tamanho) return soma + Number(item.qtd);
      return soma;
    }, 0);
  }

  function qtdTotal() {
    return lerCarrinho().itens.reduce(function (soma, item) { return soma + Number(item.qtd); }, 0);
  }

  function subtotal() {
    return lerCarrinho().itens.reduce(function (soma, item) {
      var p = produto(item.id);
      return soma + (p ? p.preco * Number(item.qtd) : 0);
    }, 0);
  }

  function linhasCarrinho() {
    return lerCarrinho().itens.map(function (item) {
      var p = produto(item.id);
      if (!p) return null;
      return { item: item, produto: p, total: p.preco * Number(item.qtd) };
    }).filter(Boolean);
  }

  function adicionar(id, cor, tamanho, qtd) {
    qtd = Number(qtd) || 1;
    var p = produto(id);
    if (!p) return { ok: false, mensagem: "Peça não encontrada." };
    var disponivel = estoque(p, cor, tamanho);
    if (disponivel <= 0) return { ok: false, mensagem: "Esta variação está esgotada no exemplo." };
    var carrinho = lerCarrinho();
    var item = carrinho.itens.find(function (i) {
      return i.id === id && i.cor === cor && i.tamanho === tamanho;
    });
    var atual = item ? Number(item.qtd) : 0;
    if (atual >= disponivel) {
      return { ok: false, mensagem: "Você já levou o estoque de exemplo desta variação." };
    }
    var nova = Math.min(disponivel, atual + qtd);
    if (item) item.qtd = nova;
    else carrinho.itens.push({ id: id, cor: cor, tamanho: tamanho, qtd: nova });
    gravarCarrinho(carrinho);
    return {
      ok: true,
      mensagem: nova < atual + qtd ? "Ajustamos a quantidade ao estoque de exemplo." : "Peça adicionada ao carrinho."
    };
  }

  function alterarQtd(chave, delta) {
    var partes = abrirChave(chave);
    var p = produto(partes.id);
    if (!p) return;
    var carrinho = lerCarrinho();
    var item = carrinho.itens.find(function (i) {
      return i.id === partes.id && i.cor === partes.cor && i.tamanho === partes.tamanho;
    });
    if (!item) return;
    var disponivel = estoque(p, partes.cor, partes.tamanho);
    var nova = Number(item.qtd) + delta;
    if (nova <= 0) {
      carrinho.itens = carrinho.itens.filter(function (i) { return i !== item; });
      gravarCarrinho(carrinho);
      return;
    }
    if (nova > disponivel) {
      toast("O estoque de exemplo desta variação é " + disponivel + ".");
      return;
    }
    item.qtd = nova;
    gravarCarrinho(carrinho);
  }

  function remover(chave) {
    var partes = abrirChave(chave);
    var carrinho = lerCarrinho();
    carrinho.itens = carrinho.itens.filter(function (i) {
      return !(i.id === partes.id && i.cor === partes.cor && i.tamanho === partes.tamanho);
    });
    gravarCarrinho(carrinho);
  }

  function esvaziar() {
    gravarCarrinho({ itens: [] });
  }

  function chaveItem(id, cor, tamanho) {
    return [id, cor, tamanho].map(encodeURIComponent).join("|");
  }

  function abrirChave(chave) {
    var partes = String(chave || "").split("|").map(function (parte) {
      try { return decodeURIComponent(parte); } catch (e) { return parte; }
    });
    return { id: partes[0] || "", cor: partes[1] || "", tamanho: partes[2] || "" };
  }

  function fretesAtivos() {
    return (CFG.fretes || []).filter(function (frete) { return frete.ativo; });
  }

  function pagamentosAtivos() {
    return CFG.pagamentos.filter(function (pagamento) { return pagamento.ativo; });
  }

  function fretePorId(id) {
    return fretesAtivos().find(function (frete) { return frete.id === id; }) || null;
  }

  function pagamentoPorId(id) {
    return pagamentosAtivos().find(function (pagamento) { return pagamento.id === id; }) || null;
  }

  function precoFrete(frete) {
    if (!frete) return "";
    return frete.preco === 0 ? "Grátis" : brl(frete.preco);
  }

  function linkWhatsapp() {
    return "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(CFG.whatsappMensagem);
  }

  function cidadeChave(nome) {
    return String(nome || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  function fretesParaContexto(ctx) {
    ctx = ctx || {};
    return fretesAtivos().filter(function (frete) {
      if (!frete.soIlheus) return true;
      if (!ctx.consultou || !ctx.ok) return true;
      return cidadeChave(ctx.cidade) === "ilheus";
    });
  }

  function consultarCep(cep) {
    var limpo = digitos(cep);
    if (limpo.length !== 8) return Promise.resolve({ ok: false, motivo: "invalido" });
    var controle = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (controle) controle.abort();
    }, 4500);
    var opcoes = controle ? { signal: controle.signal } : {};
    return fetch("https://viacep.com.br/ws/" + limpo + "/json/", opcoes).then(function (resposta) {
      clearTimeout(timer);
      if (!resposta.ok) return { ok: false, motivo: "falha" };
      return resposta.json().then(function (dados) {
        if (!dados || dados.erro) return { ok: false, motivo: "nao-encontrado" };
        return {
          ok: true,
          rua: dados.logradouro || "",
          bairro: dados.bairro || "",
          cidade: dados.localidade || "",
          uf: dados.uf || ""
        };
      });
    }).catch(function () {
      clearTimeout(timer);
      return { ok: false, motivo: "falha" };
    });
  }

  function cpfValido(valor) {
    var d = digitos(valor);
    if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
    function dv(base) {
      var soma = 0;
      var peso = base.length + 1;
      for (var i = 0; i < base.length; i += 1) soma += Number(base[i]) * (peso - i);
      var resto = (soma * 10) % 11;
      return resto === 10 ? 0 : resto;
    }
    return dv(d.slice(0, 9)) === Number(d[9]) && dv(d.slice(0, 10)) === Number(d[10]);
  }

  function parcelas(total) {
    var cfg = CFG.parcelamento || { maxParcelas: 1, semJurosAte: 1, jurosMensal: 0, minimoParcela: 0 };
    var lista = [];
    var maximo = Math.max(1, Number(cfg.maxParcelas) || 1);
    var semJurosAte = Math.max(1, Number(cfg.semJurosAte) || 1);
    var taxa = Number(cfg.jurosMensal) || 0;
    var minimo = Number(cfg.minimoParcela) || 0;
    for (var n = 1; n <= maximo; n += 1) {
      var semJuros = n <= semJurosAte;
      var valorParcela;
      var totalFinal;
      if (semJuros || n === 1 || taxa <= 0) {
        totalFinal = total;
        valorParcela = total / n;
      } else {
        var i = taxa / 100;
        var fator = Math.pow(1 + i, n);
        valorParcela = total * (i * fator) / (fator - 1);
        totalFinal = valorParcela * n;
      }
      if (n > 1 && valorParcela + 0.001 < minimo) break;
      lista.push({ n: n, semJuros: semJuros, valorParcela: valorParcela, totalFinal: totalFinal });
    }
    return lista;
  }

  function lerFiltros() {
    var q = new URLSearchParams(location.search);
    function num(chave) {
      if (!q.has(chave) || q.get(chave) === "") return null;
      var n = Number(q.get(chave));
      return Number.isFinite(n) ? n : null;
    }
    var ordens = ["relevancia", "novidades", "menor-preco", "maior-preco", "nome"];
    var ordem = q.get("ordem") || "relevancia";
    if (ordens.indexOf(ordem) === -1) ordem = "relevancia";
    return {
      cat: q.get("cat") || "",
      marca: q.get("marca") || "",
      colecao: q.get("colecao") || "",
      tamanho: q.get("tamanho") || "",
      cor: q.get("cor") || "",
      q: (q.get("q") || "").trim(),
      min: num("min"),
      max: num("max"),
      ordem: ordem
    };
  }

  function passa(p, f) {
    if (f.cat && p.categoria !== f.cat) return false;
    if (f.marca && p.marca !== f.marca) return false;
    if (f.colecao && p.colecoes.indexOf(f.colecao) === -1) return false;
    if (f.tamanho && !temTamanho(p, f.tamanho)) return false;
    if (f.cor && !p.variacoes.some(function (v) { return v.cor === f.cor; })) return false;
    if (f.min !== null && p.preco < f.min) return false;
    if (f.max !== null && p.preco > f.max) return false;
    if (f.q) {
      var blob = (p.nome + " " + p.descricao + " " + (p.marca || "") + " " + (p.buscaSku || p.sku)).toLocaleLowerCase("pt-BR");
      if (blob.indexOf(f.q.toLocaleLowerCase("pt-BR")) === -1) return false;
    }
    return true;
  }

  function ordenar(lista, ordem) {
    var copia = lista.slice();
    function porNome(a, b) { return a.nome.localeCompare(b.nome, "pt-BR"); }
    if (ordem === "menor-preco") copia.sort(function (a, b) { return a.preco - b.preco || porNome(a, b); });
    else if (ordem === "maior-preco") copia.sort(function (a, b) { return b.preco - a.preco || porNome(a, b); });
    else if (ordem === "nome") copia.sort(porNome);
    else if (ordem === "novidades") copia.sort(function (a, b) { return Number(b.novidade) - Number(a.novidade) || b.ordem - a.ordem; });
    else copia.sort(function (a, b) { return Number(b.destaque) - Number(a.destaque) || Number(b.novidade) - Number(a.novidade) || a.ordem - b.ordem; });
    return copia;
  }

  function listar(filtros) {
    var f = filtros || lerFiltros();
    return ordenar(PRODUTOS.filter(function (p) { return passa(p, f); }), f.ordem);
  }

  function urlLista(parcial) {
    var f = Object.assign({}, lerFiltros(), parcial || {});
    var q = new URLSearchParams();
    if (f.cat) q.set("cat", f.cat);
    if (f.marca) q.set("marca", f.marca);
    if (f.colecao) q.set("colecao", f.colecao);
    if (f.tamanho) q.set("tamanho", f.tamanho);
    if (f.cor) q.set("cor", f.cor);
    if (f.q) q.set("q", f.q);
    if (f.min !== null && f.min !== undefined && f.min !== "") q.set("min", String(f.min));
    if (f.max !== null && f.max !== undefined && f.max !== "") q.set("max", String(f.max));
    if (f.ordem && f.ordem !== "relevancia") q.set("ordem", f.ordem);
    var texto = q.toString();
    return "produtos.html" + (texto ? "?" + texto : "");
  }

  function coresDoCatalogo() {
    var vistas = {};
    var lista = [];
    PRODUTOS.forEach(function (p) {
      p.variacoes.forEach(function (v) {
        if (!vistas[v.cor]) {
          vistas[v.cor] = true;
          lista.push({ cor: v.cor, hex: v.hex });
        }
      });
    });
    return lista;
  }

  function tamanhosPresentes() {
    return CFG.tamanhosOrdem.filter(function (tamanho) {
      return PRODUTOS.some(function (p) { return temTamanho(p, tamanho); });
    });
  }

  function precoExtremos() {
    var nums = PRODUTOS.map(function (p) { return p.preco; });
    return { min: Math.min.apply(null, nums), max: Math.max.apply(null, nums) };
  }

  function cardProduto(p) {
    var cat = categoria(p.categoria);
    var foto = p.imagens[0];
    var total = estoqueTotal(p);
    var etiqueta = total === 0
      ? '<span class="etiqueta esgotado">Esgotado</span>'
      : (p.novidade ? '<span class="etiqueta">Novo</span>' : "");
    var cores = p.variacoes.slice(0, 4).map(function (v) {
      return '<span class="bolinha" style="background:' + hexSeguro(v.hex) + '"></span>';
    }).join("");
    return '<a class="card' + (total === 0 ? " card-esgotado" : "") + '" href="produto.html?id=' + encodeURIComponent(p.id) + '">' +
      '<div class="foto">' + etiqueta + '<img src="' + esc(foto.src) + '" alt="' + esc(foto.alt) + '" width="480" height="640" loading="lazy" decoding="async"></div>' +
      '<div class="card-txt"><p class="card-cat">' + esc(cat ? cat.nome : "") + "</p><h3>" + esc(p.nome) + "</h3>" +
      '<p class="preco">' + brl(p.preco) + '</p><div class="bolinhas" aria-hidden="true">' + cores + "</div></div></a>";
  }

  function migalhas(itens) {
    var partes = [{ nome: "Início", href: "index.html" }].concat(itens || []);
    return '<nav class="migalhas" aria-label="Trilha">' + partes.map(function (parte, indice) {
      var ultimo = indice === partes.length - 1;
      if (ultimo || !parte.href) return '<span aria-current="page">' + esc(parte.nome) + "</span>";
      return '<a href="' + esc(parte.href) + '">' + esc(parte.nome) + "</a>";
    }).join('<span aria-hidden="true"> / </span>') + "</nav>";
  }

  function htmlFretes(selecionado, nome, lista) {
    var fonte = lista || fretesAtivos();
    return fonte.map(function (frete) {
      var marcado = frete.id === selecionado ? " checked" : "";
      return '<label class="opcao-frete"><input type="radio" name="' + esc(nome) + '" value="' + esc(frete.id) + '"' + marcado + ">" +
        "<span><strong>" + esc(frete.nome) + "</strong><small>exemplo · " + esc(frete.prazo) + "</small><em>" + esc(frete.texto) + "</em></span>" +
        "<b>" + precoFrete(frete) + "</b></label>";
    }).join("");
  }

  function formatarEndereco(endereco) {
    if (!endereco) return "";
    return [endereco.rua, endereco.numero, endereco.complemento, endereco.bairro, endereco.cidade, endereco.cep].filter(Boolean).join(", ");
  }

  var toastTimer = 0;
  function toast(mensagem) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = mensagem;
    el.classList.add("visivel");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove("visivel"); }, 2600);
  }

  function htmlTopo() {
    var links = CFG.categorias.map(function (cat) {
      return '<a href="produtos.html?cat=' + esc(cat.id) + '">' + esc(cat.nome === "Festa & Ocasiões" ? "Festa" : cat.nome) + "</a>";
    }).join("");
    return '' +
      '<a class="pular" href="#conteudo">Ir para o conteúdo</a>' +
      '<div class="barra-anuncio"><span class="barra-longa">' + esc(CFG.slogan) + " · Delivery em Ilhéus · " + esc(CFG.local.nome) + '</span><span class="barra-curta">' + esc(CFG.slogan) + " · Ilhéus · loja 22</span></div>" +
      '<p class="aviso-exemplo">' + esc(CFG.avisoExemplo) + "</p>" +
      '<header class="topo">' +
        '<button type="button" class="icone abre-menu" aria-expanded="false" aria-controls="menu-mobile" id="abre-menu" aria-label="Abrir menu"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h16M4 17h12"/></svg></button>' +
        '<a class="marca" href="index.html"><img src="assets/logo.jpg" alt=""><span>Dendê</span></a>' +
        '<nav class="menu-desktop" aria-label="Principal"><a href="index.html">Início</a>' + links + '<a href="sobre.html">Sobre</a></nav>' +
        '<form class="busca" action="produtos.html" method="get" role="search">' +
          '<label class="sr" for="busca-q">Buscar</label>' +
          '<input id="busca-q" name="q" type="search" placeholder="Buscar peça" maxlength="60">' +
        "</form>" +
        '<button type="button" class="icone abre-busca" id="abre-busca" aria-label="Abrir busca">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/></svg>' +
        "</button>" +
        '<button type="button" class="icone" id="abre-carrinho" aria-label="Abrir carrinho">' +
          '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>' +
          '<span class="selo-qtd" data-qtd hidden>0</span>' +
        "</button>" +
      "</header>" +
      '<div id="menu-mobile" class="menu-mobile" aria-hidden="true">' +
        '<div class="menu-topo"><p class="script">Dendê</p><button type="button" class="icone" id="fecha-menu" aria-label="Fechar menu">×</button></div>' +
        '<a href="index.html">Início</a>' + links +
        '<a href="produtos.html">Todas as peças</a>' +
        '<a href="sobre.html">Sobre</a><a href="contato.html">Contato</a><a href="trocas.html">Trocas</a>' +
      "</div>";
  }

  function htmlRodape() {
    var loja = CFG.categorias.map(function (cat) {
      return '<li><a href="produtos.html?cat=' + esc(cat.id) + '">' + esc(cat.nome) + "</a></li>";
    }).join("");
    return '' +
      '<footer class="rodape"><div class="envolve rodape-grade">' +
        "<div><img src=\"assets/logo.jpg\" alt=\"\"><p class=\"script\">" + esc(CFG.slogan) + "</p>" +
          "<p>por " + esc(CFG.donas) + " • " + esc(CFG.local.nome) + ", " + esc(CFG.local.linha) + "</p></div>" +
        "<div><h2>Loja</h2><ul><li><a href=\"produtos.html\">Todas as peças</a></li>" + loja + "<li><a href=\"sobre.html\">Sobre</a></li></ul></div>" +
        "<div><h2>Ajuda</h2><ul><li><a href=\"politica-de-troca.html\">Política de Troca</a></li><li><a href=\"politica-de-privacidade.html\">Política de Privacidade</a></li><li><a href=\"trocas.html\">Trocas e devoluções</a></li><li><a href=\"contato.html\">Contato</a></li><li><a href=\"carrinho.html\">Carrinho</a></li></ul></div>" +
        "<div><h2>Visite</h2><p>" + esc(CFG.local.nome) + "<br>" + esc(CFG.local.linha) + "</p><p>" + esc(CFG.local.horario) + "</p>" +
          '<p><a data-maps href="' + esc(CFG.local.maps) + '" target="_blank" rel="noopener">Abrir no Google Maps</a><br>' +
          '<a data-ig href="' + esc(CFG.instagramUrl) + '" target="_blank" rel="noopener">' + esc(CFG.instagramHandle) + "</a></p></div>" +
      "</div><div class=\"envolve rodape-base\"><small>© <span id=\"ano\"></span> Boutique Dendê. Todos os direitos reservados.</small>" +
      "<small>Protótipo de loja para validação. Catálogo de exemplo. Nenhum pedido é cobrado.</small>" +
      "<small><a class=\"link-admin\" href=\"admin/\">Área da loja</a></small></div></footer>";
  }

  function htmlExtras() {
    return '' +
      '<div class="overlay" id="overlay"></div>' +
      '<aside id="gaveta" class="gaveta" aria-hidden="true" aria-label="Carrinho">' +
        '<div class="gaveta-topo"><h2>Carrinho</h2><button type="button" class="icone" id="fecha-gaveta" aria-label="Fechar carrinho">×</button></div>' +
        '<div class="gaveta-corpo" id="gaveta-corpo"></div>' +
        '<div class="gaveta-rodape" id="gaveta-rodape">' +
          '<div class="linha-preco"><span>Subtotal</span><strong id="gaveta-subtotal"></strong></div>' +
          '<p class="nota">Frete na próxima etapa. Os valores de entrega são exemplos.</p>' +
          '<div class="botoes" id="gaveta-acoes"><a class="btn ghost cheia" href="carrinho.html">Ver carrinho</a><a class="btn cheia" href="checkout.html">Fechar pedido</a></div>' +
        "</div>" +
      "</aside>" +
      '<div id="guia" class="modal" role="dialog" aria-modal="true" aria-labelledby="guia-titulo" aria-hidden="true">' +
        '<div class="modal-caixa"><button type="button" class="fechar-abs" id="fecha-guia" aria-label="Fechar guia">×</button>' +
          '<p class="selo-placeholder">Texto provisório</p><h2 id="guia-titulo">Guia de tamanhos</h2>' +
          "<p>A loja ainda não passou a tabela oficial. Este quadro só mostra o lugar onde a tabela entra na página do produto. Não use estes campos para escolher tamanho.</p>" +
          "<table><thead><tr><th>Tamanho</th><th>Busto</th><th>Cintura</th><th>Quadril</th></tr></thead><tbody>" +
          "<tr><td>PP</td><td>a confirmar</td><td>a confirmar</td><td>a confirmar</td></tr>" +
          "<tr><td>P</td><td>a confirmar</td><td>a confirmar</td><td>a confirmar</td></tr>" +
          "<tr><td>M</td><td>a confirmar</td><td>a confirmar</td><td>a confirmar</td></tr>" +
          "<tr><td>G</td><td>a confirmar</td><td>a confirmar</td><td>a confirmar</td></tr>" +
          "<tr><td>GG</td><td>a confirmar</td><td>a confirmar</td><td>a confirmar</td></tr>" +
          "</tbody></table><p class=\"nota\">Modelo de exemplo, a confirmar com Tay e Dulce.</p></div></div>" +
      '<div id="toast" class="toast" role="status" aria-live="polite"></div>' +
      '<a class="float" data-wa aria-label="' + esc(CFG.whatsappRotulo) + '" href="' + esc(linkWhatsapp()) + '">' +
        '<svg viewBox="0 0 32 32" width="28" height="28" fill="#fff" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.5-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8 1 3.9.8a3.3 3.3 0 0 0 2.1-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.5z"/></svg>' +
        '<span class="float-texto"><strong>Dúvidas?</strong><small>Fale com a gente</small><small class="float-numero">' + esc(CFG.whatsappExibicao) + "</small></span></a>" +
      '<nav class="nav-baixo" aria-label="Atalhos">' +
        '<a href="index.html"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 11l8-7 8 7v8H4v-8z"/></svg><span>Início</span></a>' +
        '<button type="button" id="nav-busca"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/></svg><span>Busca</span></button>' +
        '<a href="carrinho.html"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><span>Carrinho</span><span class="selo-qtd" data-qtd hidden>0</span></a>' +
        '<button type="button" id="nav-conta"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="3"/><path d="M5 19c1.5-3 4-4.5 7-4.5S17.5 16 19 19"/></svg><span>Conta</span></button>' +
      "</nav>" +
      '<div id="conta" class="modal" role="dialog" aria-modal="true" aria-labelledby="conta-titulo" aria-hidden="true">' +
        '<div class="modal-caixa"><button type="button" class="fechar-abs" id="fecha-conta" aria-label="Fechar conta">×</button>' +
        '<p class="selo-placeholder">Simulação</p><h2 id="conta-titulo">Conta</h2>' +
        "<p>A conta do cliente entra na Nuvemshop. Aqui não há login nem cadastro real. Nenhum dado é enviado.</p></div></div>";
  }

  function textoConfianca(item) {
    return String(item.titulo || "")
      .replace("{dias}", String((CFG.confianca && CFG.confianca.trocaDias) || ""))
      .replace("{max}", String((CFG.parcelamento && CFG.parcelamento.maxParcelas) || ""));
  }

  function montarConfianca(destino, compacto) {
    if (!destino || !CFG.confianca) return;
    destino.textContent = "";
    var lista = elConfianca(compacto);
    destino.appendChild(lista);
  }

  function elConfianca(compacto) {
    var nav = document.createElement("ul");
    nav.className = "confianca" + (compacto ? " compacta" : "");
    (CFG.confianca.itens || []).forEach(function (item) {
      var li = document.createElement("li");
      var icone = document.createElement("span");
      icone.className = "confianca-icone";
      icone.setAttribute("aria-hidden", "true");
      icone.textContent = item.id === "troca" ? "↻" : (item.id === "parcelas" ? "▢" : "✓");
      var texto = document.createElement("span");
      texto.textContent = textoConfianca(item);
      li.appendChild(icone);
      li.appendChild(texto);
      nav.appendChild(li);
    });
    return nav;
  }

  function renderGaveta() {
    var corpo = document.getElementById("gaveta-corpo");
    var sub = document.getElementById("gaveta-subtotal");
    var rodape = document.getElementById("gaveta-rodape");
    if (!corpo) return;
    var linhas = linhasCarrinho();
    if (!linhas.length) {
      corpo.innerHTML = '<p class="vazio">Sua sacola ainda está vazia.</p><a class="btn" href="produtos.html">Ver peças</a>';
      if (rodape) rodape.hidden = true;
      return;
    }
    if (rodape) rodape.hidden = false;
    corpo.innerHTML = linhas.map(function (linha) {
      var item = linha.item;
      var chave = chaveItem(item.id, item.cor, item.tamanho);
      var foto = linha.produto.imagens[0];
      return '<article class="item-carrinho"><img src="' + esc(foto.src) + '" alt="' + esc(foto.alt) + '">' +
        "<div><h3>" + esc(linha.produto.nome) + "</h3><p>" + esc(item.cor) + " · " + esc(item.tamanho) + "</p>" +
        '<div class="linha-preco"><div class="qtd">' +
          '<button type="button" data-carrinho="menos" data-chave="' + esc(chave) + '" aria-label="Diminuir quantidade">−</button>' +
          "<span>" + esc(item.qtd) + "</span>" +
          '<button type="button" data-carrinho="mais" data-chave="' + esc(chave) + '" aria-label="Aumentar quantidade">+</button>' +
        "</div><strong>" + brl(linha.total) + "</strong></div>" +
        '<button type="button" class="link-texto" data-carrinho="remover" data-chave="' + esc(chave) + '">Remover</button></div></article>';
    }).join("");
    if (sub) sub.textContent = brl(subtotal());
  }

  function atualizarBadge() {
    var n = qtdTotal();
    document.querySelectorAll("[data-qtd]").forEach(function (el) {
      el.textContent = String(n);
      if (n === 0) el.setAttribute("hidden", "");
      else el.removeAttribute("hidden");
    });
    var botao = document.getElementById("abre-carrinho");
    if (botao) botao.setAttribute("aria-label", n ? "Abrir carrinho, " + n + (n === 1 ? " item" : " itens") : "Abrir carrinho");
  }

  function atualizarTudoCarrinho() {
    atualizarBadge();
    renderGaveta();
  }

  function syncInert() {
    var gaveta = document.getElementById("gaveta");
    var menu = document.getElementById("menu-mobile");
    var guia = document.getElementById("guia");
    if (gaveta) {
      gaveta.inert = !document.body.classList.contains("carrinho-aberto");
      gaveta.setAttribute("aria-hidden", gaveta.inert ? "true" : "false");
    }
    if (menu) {
      menu.inert = !document.body.classList.contains("menu-aberto");
      menu.setAttribute("aria-hidden", menu.inert ? "true" : "false");
    }
    if (guia) {
      guia.inert = !guia.classList.contains("aberto");
      guia.setAttribute("aria-hidden", guia.inert ? "true" : "false");
    }
  }

  function abrirGaveta() {
    document.body.classList.remove("menu-aberto", "filtros-abertos");
    document.body.classList.add("carrinho-aberto");
    var abre = document.getElementById("abre-menu");
    if (abre) abre.setAttribute("aria-expanded", "false");
    syncInert();
    var fecha = document.getElementById("fecha-gaveta");
    if (fecha) fecha.focus();
  }

  function fecharGaveta() {
    document.body.classList.remove("carrinho-aberto");
    syncInert();
  }

  function abrirMenu() {
    document.body.classList.remove("carrinho-aberto", "filtros-abertos");
    document.body.classList.add("menu-aberto");
    var abre = document.getElementById("abre-menu");
    if (abre) abre.setAttribute("aria-expanded", "true");
    syncInert();
    var fecha = document.getElementById("fecha-menu");
    if (fecha) fecha.focus();
  }

  function fecharMenu() {
    document.body.classList.remove("menu-aberto");
    var abre = document.getElementById("abre-menu");
    if (abre) abre.setAttribute("aria-expanded", "false");
    syncInert();
  }

  function abrirGuia() {
    var guia = document.getElementById("guia");
    if (!guia) return;
    guia.classList.add("aberto");
    document.body.classList.add("modal-aberto");
    syncInert();
    var fecha = document.getElementById("fecha-guia");
    if (fecha) fecha.focus();
  }

  function fecharGuia() {
    var guia = document.getElementById("guia");
    if (guia) guia.classList.remove("aberto");
    document.body.classList.remove("modal-aberto");
    syncInert();
  }

  function fecharCamadas() {
    fecharGaveta();
    fecharMenu();
    fecharGuia();
    document.body.classList.remove("filtros-abertos");
    var topo = document.querySelector(".topo");
    if (topo) topo.classList.remove("busca-aberta");
    var filtros = document.getElementById("abre-filtros");
    if (filtros) filtros.setAttribute("aria-expanded", "false");
  }

  function ligarAtalhos() {
    document.querySelectorAll("[data-wa]").forEach(function (el) {
      el.href = linkWhatsapp();
      el.target = "_blank";
      el.rel = "noopener";
    });
    document.querySelectorAll("[data-ig]").forEach(function (el) {
      el.href = CFG.instagramUrl;
      el.target = "_blank";
      el.rel = "noopener";
    });
    document.querySelectorAll("[data-maps]").forEach(function (el) {
      el.href = CFG.local.maps;
      el.target = "_blank";
      el.rel = "noopener";
    });
    var ano = document.getElementById("ano");
    if (ano) ano.textContent = String(new Date().getFullYear());
    var busca = document.getElementById("busca-q");
    if (busca && !busca.value) busca.value = lerFiltros().q;
  }

  function ligarChrome() {
    var abreMenuBtn = document.getElementById("abre-menu");
    var fechaMenuBtn = document.getElementById("fecha-menu");
    var abreCarrinho = document.getElementById("abre-carrinho");
    var fechaGaveta = document.getElementById("fecha-gaveta");
    var overlay = document.getElementById("overlay");
    var abreBusca = document.getElementById("abre-busca");
    var gaveta = document.getElementById("gaveta");
    var guia = document.getElementById("guia");
    if (abreMenuBtn) abreMenuBtn.addEventListener("click", abrirMenu);
    if (fechaMenuBtn) fechaMenuBtn.addEventListener("click", fecharMenu);
    if (abreCarrinho) abreCarrinho.addEventListener("click", abrirGaveta);
    if (fechaGaveta) fechaGaveta.addEventListener("click", fecharGaveta);
    if (overlay) overlay.addEventListener("click", fecharCamadas);
    if (abreBusca) abreBusca.addEventListener("click", function () {
      var topo = document.querySelector(".topo");
      if (!topo) return;
      topo.classList.toggle("busca-aberta");
      if (topo.classList.contains("busca-aberta")) {
        var campo = document.getElementById("busca-q");
        if (campo) campo.focus();
      }
    });
    if (gaveta) gaveta.addEventListener("click", function (evento) {
      var botao = evento.target.closest("[data-carrinho]");
      if (!botao) return;
      var acao = botao.getAttribute("data-carrinho");
      var chave = botao.getAttribute("data-chave");
      if (acao === "mais") alterarQtd(chave, 1);
      if (acao === "menos") alterarQtd(chave, -1);
      if (acao === "remover") remover(chave);
    });
    if (guia) guia.addEventListener("click", function (evento) {
      if (evento.target === guia || evento.target.id === "fecha-guia") fecharGuia();
    });
    var navBusca = document.getElementById("nav-busca");
    var navConta = document.getElementById("nav-conta");
    var conta = document.getElementById("conta");
    var fechaConta = document.getElementById("fecha-conta");
    if (navBusca) navBusca.addEventListener("click", function () {
      var topo = document.querySelector(".topo");
      if (topo) topo.classList.add("busca-aberta");
      var campo = document.getElementById("busca-q");
      if (campo) campo.focus();
    });
    function fecharConta() {
      if (!conta) return;
      conta.classList.remove("aberto");
      document.body.classList.remove("modal-aberto");
      conta.setAttribute("aria-hidden", "true");
      conta.inert = true;
    }
    if (navConta && conta) navConta.addEventListener("click", function () {
      conta.classList.add("aberto");
      document.body.classList.add("modal-aberto");
      conta.setAttribute("aria-hidden", "false");
      conta.inert = false;
      if (fechaConta) fechaConta.focus();
    });
    if (fechaConta) fechaConta.addEventListener("click", fecharConta);
    if (conta) conta.addEventListener("click", function (evento) {
      if (evento.target === conta) fecharConta();
    });
    document.querySelectorAll("#faixa-confianca").forEach(function (destino) {
      montarConfianca(destino, destino.getAttribute("data-compacto") === "1");
    });
    document.addEventListener("keydown", function (evento) {
      if (evento.key === "Escape") fecharCamadas();
    });
    document.addEventListener("bd:carrinho", atualizarTudoCarrinho);
    window.addEventListener("pageshow", atualizarTudoCarrinho);
    syncInert();
    ligarAtalhos();
    atualizarTudoCarrinho();
  }

  var chrome = document.getElementById("chrome");
  var rodape = document.getElementById("rodape");
  if (chrome) chrome.innerHTML = htmlTopo();
  if (rodape) rodape.innerHTML = htmlRodape();
  document.body.insertAdjacentHTML("beforeend", htmlExtras());
  ligarChrome();

  globalThis.BD = {
    CFG: CFG,
    PRODUTOS: PRODUTOS,
    esc: esc,
    brl: brl,
    digitos: digitos,
    categoria: categoria,
    colecao: colecao,
    produto: produto,
    temTamanho: temTamanho,
    estoque: estoque,
    estoqueTotal: estoqueTotal,
    medidasDe: medidasDe,
    volumeExemplo: volumeExemplo,
    qtdNoCarrinho: qtdNoCarrinho,
    qtdTotal: qtdTotal,
    subtotal: subtotal,
    linhasCarrinho: linhasCarrinho,
    adicionar: adicionar,
    alterarQtd: alterarQtd,
    remover: remover,
    esvaziar: function () { gravarCarrinho({ itens: [], frete: null }); },
    chaveItem: chaveItem,
    fretesAtivos: fretesAtivos,
    pagamentosAtivos: pagamentosAtivos,
    fretePorId: fretePorId,
    pagamentoPorId: pagamentoPorId,
    precoFrete: precoFrete,
    htmlFretes: htmlFretes,
    fretesParaContexto: fretesParaContexto,
    consultarCep: consultarCep,
    cpfValido: cpfValido,
    parcelas: parcelas,
    linkWhatsapp: linkWhatsapp,
    lerLocal: function (chave, fallback) { return lerStorage(localStorage, chave, fallback); },
    gravarLocal: function (chave, valor) { gravarStorage(localStorage, chave, valor); },
    lerFiltros: lerFiltros,
    listar: listar,
    urlLista: urlLista,
    coresDoCatalogo: coresDoCatalogo,
    tamanhosPresentes: tamanhosPresentes,
    precoExtremos: precoExtremos,
    cardProduto: cardProduto,
    montarConfianca: montarConfianca,
    migalhas: migalhas,
    formatarEndereco: formatarEndereco,
    toast: toast,
    abrirGaveta: abrirGaveta,
    fecharGaveta: fecharGaveta,
    abrirGuia: abrirGuia,
    fecharGuia: fecharGuia,
    lerSession: function (chave, fallback) { return lerStorage(sessionStorage, chave, fallback); },
    gravarSession: function (chave, valor) { gravarStorage(sessionStorage, chave, valor); },
    apagarSession: function (chave) {
      try { sessionStorage.removeItem(chave); } catch (e) { /* ignora */ }
    }
  };
})();
