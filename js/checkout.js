(function () {
  var raiz = document.getElementById("checkout-raiz");
  if (!raiz || !globalThis.BD) return;
  var BD = globalThis.BD;
  var CFG = BD.CFG;
  var mapa = { dados: 1, entrega: 2, pagamento: 3, confirmacao: 4 };
  var nomes = { 1: "dados", 2: "entrega", 3: "pagamento", 4: "confirmacao" };
  var pixCodigo = "SIMULACAO-NAO-E-PIX";
  var boletoLinha = "SIMULACAO NAO PAGAR 00090.00000 00000.000000 00000.000000 0 00000000000000";

  function vazio() {
    return {
      dados: { nome: "", email: "", cpf: "", telefone: "" },
      entrega: {
        freteId: "",
        cep: "",
        rua: "",
        numero: "",
        complemento: "",
        bairro: "",
        cidade: "",
        uf: "",
        consultou: false,
        cepOk: false,
        aviso: ""
      },
      pagamentoId: "",
      parcelas: 1
    };
  }

  var estado = BD.lerSession(CFG.armazenamento.checkout, null) || vazio();
  if (!estado.dados) estado = vazio();
  if (!estado.dados.cpf) estado.dados.cpf = "";
  if (!estado.entrega) estado.entrega = vazio().entrega;
  if (!estado.parcelas) estado.parcelas = 1;

  function emailOk(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(valor || "").trim());
  }

  function dadosOk() {
    var d = estado.dados;
    return d.nome.trim().length >= 3 && emailOk(d.email) && BD.cpfValido(d.cpf) && BD.digitos(d.telefone).length >= 10;
  }

  function contextoFrete() {
    return { consultou: !!estado.entrega.consultou, ok: !!estado.entrega.cepOk, cidade: estado.entrega.cidade || "" };
  }

  function quote() {
    return BD.frete.cotacao(BD.subtotal());
  }

  function freteAtual() {
    return quote().opcao;
  }

  function entregaOk() {
    var q = quote();
    var e = (q.estado && q.estado.endereco) || {};
    var consulta = q.estado && q.estado.consulta;
    if (!q.opcao || !consulta) return false;
    if (consulta.status === "invalido" || consulta.status === "inexistente") return false;
    return !!(String(e.rua || "").trim() && String(e.numero || "").trim() && String(e.bairro || "").trim() && String(e.cidade || "").trim());
  }

  function totalBase() {
    return quote().total;
  }

  function parcelaEscolhida() {
    var lista = BD.parcelas(totalBase());
    var n = Number(estado.parcelas) || 1;
    return lista.filter(function (item) { return item.n === n; })[0] || lista[0] || null;
  }

  function totalCobrado() {
    if (estado.pagamentoId === "cartao") {
      var parcela = parcelaEscolhida();
      return parcela ? parcela.totalFinal : totalBase();
    }
    return totalBase();
  }

  function pagamentoOk() {
    var pagamento = BD.pagamentoPorId(estado.pagamentoId);
    if (!pagamento) return false;
    if (pagamento.id === "cartao") return !!parcelaEscolhida();
    return true;
  }

  function pedidoSalvo() {
    return BD.lerSession(CFG.armazenamento.pedido, null);
  }

  function salvar() {
    BD.gravarSession(CFG.armazenamento.checkout, estado);
  }

  function etapaAtual() {
    var hash = (location.hash || "").replace("#", "");
    var etapa = mapa[hash] || 1;
    if (etapa === 4) return pedidoSalvo() ? 4 : (BD.linhasCarrinho().length ? 1 : 4);
    if (!BD.linhasCarrinho().length) return pedidoSalvo() ? 4 : 0;
    if (etapa > 1 && !dadosOk()) return 1;
    if (etapa > 2 && !entregaOk()) return 2;
    if (etapa > 3 && !pagamentoOk()) return 3;
    return etapa;
  }

  function ir(etapa) {
    history.replaceState(null, "", "checkout.html#" + (nomes[etapa] || "dados"));
    render();
  }

  function lerFormulario() {
    var form = raiz.querySelector("form");
    if (!form) return;
    var dados = new FormData(form);
    if (form.id === "form-dados") {
      estado.dados.email = String(dados.get("email") || "").trim();
      estado.dados.nome = String(dados.get("nome") || "").trim();
      estado.dados.cpf = String(dados.get("cpf") || "").trim();
      estado.dados.telefone = String(dados.get("telefone") || "").trim();
    }
    if (form.id === "form-entrega") {
      estado.entrega.cep = String(dados.get("cep") || "");
      estado.entrega.freteId = String(dados.get("frete") || estado.entrega.freteId || "");
      if (form.elements.rua) {
        estado.entrega.rua = String(dados.get("rua") || "").trim();
        estado.entrega.numero = String(dados.get("numero") || "").trim();
        estado.entrega.complemento = String(dados.get("complemento") || "").trim();
        estado.entrega.bairro = String(dados.get("bairro") || "").trim();
        estado.entrega.cidade = String(dados.get("cidade") || "").trim();
      }
      BD.gravarSession(CFG.armazenamento.frete, estado.entrega.freteId);
    }
    if (form.id === "form-pagamento") {
      estado.pagamentoId = String(dados.get("pagamento") || "");
      if (dados.get("parcelas")) estado.parcelas = Number(dados.get("parcelas")) || 1;
    }
    salvar();
  }

  function errosDados() {
    var d = estado.dados;
    if (!emailOk(d.email)) return "O e-mail precisa ter o formato nome@dominio.com.";
    if (d.nome.trim().length < 3) return "Escreva o nome completo.";
    if (!BD.cpfValido(d.cpf)) return "O CPF precisa ter 11 números válidos. Ele fica só nesta aba.";
    if (BD.digitos(d.telefone).length < 10) return "O telefone precisa ter DDD e número.";
    return "";
  }

  function errosEntrega() {
    var q = quote();
    var consulta = q.estado && q.estado.consulta;
    if (!consulta) return "Calcule o frete com o CEP antes de continuar.";
    if (consulta.status === "invalido") return "Informe um CEP com 8 números.";
    if (consulta.status === "inexistente") return "Não encontramos esse CEP. Confira os números.";
    if (!q.opcao) return "Escolha uma forma de entrega da simulação.";
    var e = q.estado.endereco || {};
    if (!String(e.rua || "").trim() || !String(e.numero || "").trim() || !String(e.bairro || "").trim() || !String(e.cidade || "").trim()) return "Preencha rua, número, bairro e cidade.";
    return "";
  }

  function resumoLateral() {
    var linhas = BD.linhasCarrinho();
    var frete = freteAtual();
    var sub = BD.subtotal();
    var total = totalCobrado();
    var itens = linhas.map(function (linha) {
      return "<li>" + BD.esc(linha.produto.nome) + " · " + BD.esc(linha.item.cor) + " / " + BD.esc(linha.item.tamanho) + " · " + linha.item.qtd + "×</li>";
    }).join("");
    var q = quote();
    var entrega = q.opcao ? (q.frete === 0 ? "Grátis" : BD.brl(q.frete)) : "a escolher";
    var extra = "";
    if (estado.pagamentoId === "cartao" && parcelaEscolhida()) {
      var parcela = parcelaEscolhida();
      extra = '<div class="linha-preco"><span>Parcelas</span><strong>' + parcela.n + "× " + BD.brl(parcela.valorParcela) + "</strong></div>";
    }
    return '<aside class="resumo"><h2>Seu pedido</h2><ul class="lista-pedido">' + itens + "</ul>" +
      '<div class="linha-preco"><span>Subtotal</span><strong data-resumo="subtotal">' + BD.brl(sub) + "</strong></div>" +
      '<div class="linha-preco"><span>Frete</span><strong data-resumo="frete">' + entrega + "</strong></div>" +
      '<div class="linha-preco"><span>Envio protegido</span><strong data-resumo="protegido">' + BD.brl(q.protegido) + "</strong></div>" + extra +
      '<div class="linha-preco"><span>Total</span><strong data-resumo="total">' + BD.brl(total) + "</strong></div>" +
      '<p class="nota">Demonstração. Nenhum valor será cobrado.</p><p><a href="carrinho.html">Editar carrinho</a></p></aside>';
  }

  function passos(etapa) {
    var rotulos = ["Identificação", "Entrega", "Pagamento", "Confirmação"];
    return '<ol class="passos">' + rotulos.map(function (rotulo, indice) {
      var n = indice + 1;
      var classe = n === etapa ? "ativo" : (n < etapa ? "feito" : "");
      var disabled = n > etapa ? " disabled" : "";
      return '<li class="' + classe + '"><button type="button" data-etapa="' + n + '"' + disabled + ">" + rotulo + "</button></li>";
    }).join("") + "</ol>";
  }

  function campo(rotulo, nome, tipo, valor, auto, extra) {
    return '<label class="campo"><span>' + rotulo + '</span><input name="' + nome + '" type="' + tipo + '" maxlength="80" autocomplete="' + auto + '" value="' + BD.esc(valor) + '"' + (extra || "") + "></label>";
  }

  function htmlDados(erro) {
    var d = estado.dados;
    return '<form id="form-dados" novalidate><div class="campos">' +
      '<p class="caixa-aviso">Demonstração do checkout, no molde da Nuvemshop. Estes dados ficam só nesta aba e não são enviados.</p>' +
      campo("E-mail", "email", "email", d.email, "email") +
      campo("Nome completo", "nome", "text", d.nome, "name") +
      campo("CPF", "cpf", "text", d.cpf, "off", ' inputmode="numeric" placeholder="000.000.000-00"') +
      campo("Telefone", "telefone", "tel", d.telefone, "tel") +
      '<p class="erro" role="alert">' + BD.esc(erro || "") + "</p>" +
      '<button class="btn" type="submit">Continuar para entrega</button></div></form>';
  }

  function htmlEntrega(erro) {
    return '<form id="form-entrega" novalidate><div id="frete-checkout"></div>' +
      '<p class="erro" role="alert">' + BD.esc(erro || "") + '</p><div class="ctas"><button type="button" class="btn ghost" data-voltar="1">Voltar</button><button class="btn" type="submit">Continuar para pagamento</button></div></form>';
  }

  function htmlParcelas() {
    var lista = BD.parcelas(totalBase());
    var atual = Number(estado.parcelas) || 1;
    if (!lista.some(function (item) { return item.n === atual; })) atual = lista.length ? lista[0].n : 1;
    estado.parcelas = atual;
    var opcoes = lista.map(function (item) {
      var rotulo = item.n + "× de " + BD.brl(item.valorParcela);
      rotulo += item.semJuros ? " sem juros" : " · total " + BD.brl(item.totalFinal) + " (juros de exemplo)";
      return '<option value="' + item.n + '"' + (item.n === atual ? " selected" : "") + ">" + BD.esc(rotulo) + "</option>";
    }).join("");
    var ate = (CFG.parcelamento && CFG.parcelamento.semJurosAte) || 1;
    return '<label class="campo"><span>Parcelas</span><select name="parcelas" id="parcelas">' + opcoes + "</select></label>" +
      '<p class="nota">Exemplo: sem juros até ' + ate + "×. Nas demais, o total inclui juros ilustrativos. Nenhum número de cartão é pedido.</p>" +
      '<div class="cartao-falso" aria-hidden="true"><span>Cartão de crédito · demonstração</span><strong>•••• •••• •••• ••••</strong><small>Nenhum dado de cartão é digitado nem guardado</small></div>';
  }

  function htmlExtraPagamento() {
    var pagamento = BD.pagamentoPorId(estado.pagamentoId);
    if (!pagamento) return "";
    if (pagamento.id === "pix") {
      return '<div class="caixa"><p><strong>Pix · demonstração</strong></p><div class="qr-falso" role="img" aria-label="Desenho ilustrativo, não é um QR de pagamento"></div><p class="codigo-falso">' + pixCodigo + '</p><p class="nota">Não escaneie. Não é um código Pix. Na loja real, o Nuvem Pago gera o código.</p><button type="button" class="btn ghost sm" id="copiar-pix">Copiar código fictício</button></div>';
    }
    if (pagamento.id === "cartao") return htmlParcelas();
    if (pagamento.id === "boleto") {
      return '<div class="caixa"><p><strong>Boleto · demonstração</strong></p><p class="codigo-falso">' + boletoLinha + '</p><p class="nota">Linha digitável fictícia. Não pague. Na loja real, o boleto sai pelo Nuvem Pago.</p></div>';
    }
    return "";
  }

  function htmlPagamento(erro) {
    var opcoes = BD.pagamentosAtivos().map(function (item) {
      return '<label class="opcao-frete"><input type="radio" name="pagamento" value="' + BD.esc(item.id) + '"' + (estado.pagamentoId === item.id ? " checked" : "") + "><span><strong>" + BD.esc(item.nome) + "</strong><em>" + BD.esc(item.texto) + "</em></span></label>";
    }).join("");
    if (!opcoes) opcoes = '<p class="nota">Nenhum meio de pagamento está ativo.</p>';
    return '<form id="form-pagamento" novalidate><p class="caixa-aviso">Pagamento de demonstração, no molde do Nuvem Pago. Nada é cobrado.</p>' + opcoes +
      '<div id="pagamento-extra">' + htmlExtraPagamento() + "</div>" +
      '<p class="erro" role="alert">' + BD.esc(erro || "") + '</p><div class="ctas"><button type="button" class="btn ghost" data-voltar="2">Voltar</button><button class="btn" type="submit">Concluir demonstração</button></div></form>';
  }

  function proximoNumero() {
    var atual = Number(BD.lerLocal(CFG.armazenamento.pedidoNumero, 1000)) || 1000;
    var proximo = atual + 1;
    BD.gravarLocal(CFG.armazenamento.pedidoNumero, proximo);
    return proximo;
  }

  function statusDe(id) {
    if (id === "pix") return "Aguardando pagamento";
    if (id === "boleto") return "Aguardando compensação";
    if (id === "cartao") return "Pagamento simulado";
    return "Recebido";
  }

  function concluir() {
    var linhas = BD.linhasCarrinho();
    if (!linhas.length || !dadosOk() || !entregaOk() || !pagamentoOk()) return;
    var q = quote();
    var frete = q.opcao;
    var pagamento = BD.pagamentoPorId(estado.pagamentoId);
    var parcela = pagamento.id === "cartao" ? parcelaEscolhida() : null;
    if (!frete) return;
    var numero = proximoNumero();
    var pedido = {
      numero: "#" + numero,
      quando: new Date().toISOString(),
      status: statusDe(pagamento.id),
      itens: linhas.map(function (linha) {
        return {
          nome: linha.produto.nome,
          cor: linha.item.cor,
          tamanho: linha.item.tamanho,
          qtd: Number(linha.item.qtd),
          preco: linha.produto.preco,
          imagem: linha.produto.imagens[0].src
        };
      }),
      subtotal: BD.subtotal(),
      frete: { id: frete.id, nome: frete.nome, preco: frete.preco, prazo: frete.prazo },
      protegido: { nome: CFG.freteTabela.protegido.nome, preco: q.protegido },
      total: pagamento.id === "cartao" && parcela ? parcela.totalFinal : q.total,
      dados: {
        nome: estado.dados.nome,
        email: estado.dados.email,
        cpf: estado.dados.cpf,
        telefone: estado.dados.telefone
      },
      endereco: {
        cep: q.estado.cep,
        rua: q.estado.endereco.rua,
        numero: q.estado.endereco.numero,
        complemento: q.estado.endereco.complemento,
        bairro: q.estado.endereco.bairro,
        cidade: q.estado.endereco.cidade
      },
      pagamento: {
        id: pagamento.id,
        nome: pagamento.nome,
        parcelas: parcela ? parcela.n : 1,
        valorParcela: parcela ? parcela.valorParcela : 0,
        semJuros: parcela ? parcela.semJuros : true
      }
    };
    BD.gravarSession(CFG.armazenamento.pedido, pedido);
    BD.esvaziar();
    BD.apagarSession(CFG.armazenamento.checkout);
    estado = vazio();
    ir(4);
  }

  function htmlConfirmacao() {
    var pedido = pedidoSalvo();
    if (!pedido) {
      return '<div class="caixa"><p>Não há uma demonstração concluída nesta aba.</p><p><a class="btn" href="produtos.html">Ver peças</a></p></div>';
    }
    var quando = new Date(pedido.quando);
    var data = Number.isNaN(quando.getTime()) ? "" : quando.toLocaleString("pt-BR");
    var itens = pedido.itens.map(function (item) {
      return "<li>" + BD.esc(item.nome) + " — " + BD.esc(item.cor) + " / " + BD.esc(item.tamanho) + " — " + item.qtd + "× — " + BD.brl(item.preco * item.qtd) + "</li>";
    }).join("");
    var pagamento = pedido.pagamento || { nome: "", id: "" };
    var detalhe = BD.esc(pagamento.nome);
    if (pagamento.id === "cartao" && pagamento.parcelas) {
      detalhe += " · " + pagamento.parcelas + "× de " + BD.brl(pagamento.valorParcela) + (pagamento.semJuros ? " sem juros" : " com juros de exemplo");
    }
    return '<div class="confirmacao"><p class="sobretitulo">Demonstração concluída</p><h1>Pedido ' + BD.esc(pedido.numero) + "</h1>" +
      '<p class="status-pedido">Status: ' + BD.esc(pedido.status) + "</p>" +
      "<p>Nenhum pagamento foi processado. Nenhum dado saiu deste navegador. Na loja real, este pedido apareceria no painel da Nuvemshop.</p>" +
      "<p>" + BD.esc(data) + " · " + detalhe + "</p>" +
      '<div class="caixa" style="text-align:left"><ul class="lista-pedido">' + itens + "</ul>" +
      '<div class="linha-preco"><span>Frete</span><strong>' + BD.esc(pedido.frete.nome) + " · " + (pedido.frete.preco === 0 ? "Grátis" : BD.brl(pedido.frete.preco)) + "</strong></div>" +
      '<div class="linha-preco"><span>Envio protegido</span><strong>' + BD.brl(pedido.protegido ? pedido.protegido.preco : 0) + "</strong></div>" +
      '<div class="linha-preco"><span>Total de exemplo</span><strong>' + BD.brl(pedido.total) + "</strong></div>" +
      "<p>" + BD.esc(pedido.dados.nome) + " · " + BD.esc(pedido.dados.email) + "</p>" +
      "<p>" + BD.esc(pedido.endereco ? BD.formatarEndereco(pedido.endereco) : (CFG.local.nome + ", " + CFG.local.linha)) + "</p></div>" +
      '<p class="ctas" style="justify-content:center"><a class="btn" href="produtos.html">Continuar vendo</a><a class="btn ghost" href="index.html">Ir ao início</a></p></div>';
  }

  function render(erro) {
    document.title = "Fechar pedido • Boutique Dendê";
    var etapa = etapaAtual();
    if (etapa === 0) {
      raiz.innerHTML = '<div class="pagina envolve"><h1>Fechar pedido</h1><div class="caixa"><p>Seu carrinho está vazio.</p><p><a class="btn" href="produtos.html">Ver peças</a></p></div></div>';
      return;
    }
    if (etapa === 4) {
      raiz.innerHTML = '<div class="pagina envolve">' + BD.migalhas([{ nome: "Carrinho", href: "carrinho.html" }, { nome: "Confirmação" }]) +
        '<div id="faixa-confianca" data-compacto="1"></div>' + htmlConfirmacao() + "</div>";
      if (BD.montarConfianca) BD.montarConfianca(document.getElementById("faixa-confianca"), true);
      return;
    }
    var miolo = etapa === 1 ? htmlDados(erro) : (etapa === 2 ? htmlEntrega(erro) : htmlPagamento(erro));
    var titulos = { 1: "Identificação", 2: "Entrega", 3: "Pagamento" };
    raiz.innerHTML = '<div class="pagina envolve">' + BD.migalhas([{ nome: "Carrinho", href: "carrinho.html" }, { nome: "Fechar pedido" }]) +
      '<div id="faixa-confianca" data-compacto="1"></div><h1>' + titulos[etapa] + "</h1>" + passos(etapa) +
      '<div class="checkout-layout"><div class="painel">' + miolo + "</div>" + resumoLateral() + "</div></div>";
    if (BD.montarConfianca) BD.montarConfianca(document.getElementById("faixa-confianca"), true);
    if (etapa === 2 && BD.frete) BD.frete.montar(document.getElementById("frete-checkout"), "checkout");
  }

  raiz.addEventListener("submit", function (evento) {
    evento.preventDefault();
    lerFormulario();
    var form = evento.target;
    if (form.id === "form-dados") {
      var erro = errosDados();
      if (erro) return render(erro);
      ir(2);
    }
    if (form.id === "form-entrega") {
      var erroEntrega = errosEntrega();
      if (erroEntrega) return render(erroEntrega);
      ir(3);
    }
    if (form.id === "form-pagamento") {
      if (!pagamentoOk()) return render("Escolha uma forma de pagamento da demonstração.");
      concluir();
    }
  });

  raiz.addEventListener("click", function (evento) {
    var voltar = evento.target.closest("[data-voltar]");
    if (voltar) {
      lerFormulario();
      ir(Number(voltar.getAttribute("data-voltar")));
      return;
    }
    var passo = evento.target.closest("[data-etapa]");
    if (passo && !passo.disabled) {
      lerFormulario();
      ir(Number(passo.getAttribute("data-etapa")));
      return;
    }
    if (evento.target.id === "copiar-pix") {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(pixCodigo).then(function () {
          BD.toast("Código fictício copiado.");
        }).catch(function () {
          BD.toast("Copie o código fictício manualmente.");
        });
      } else {
        BD.toast("Copie o código fictício manualmente.");
      }
    }
  });

  raiz.addEventListener("change", function (evento) {
    if (evento.target.name === "frete") {
      lerFormulario();
      render();
    }
    if (evento.target.name === "pagamento" || evento.target.id === "parcelas") {
      lerFormulario();
      render();
    }
  });

  function atualizarResumo() {
    var q = quote();
    var freteEl = document.querySelector("[data-resumo=frete]");
    if (!freteEl) return;
    freteEl.textContent = q.opcao ? (q.frete === 0 ? "Grátis" : BD.brl(q.frete)) : "a escolher";
    var prot = document.querySelector("[data-resumo=protegido]");
    if (prot) prot.textContent = BD.brl(q.protegido);
    var totalEl = document.querySelector("[data-resumo=total]");
    if (totalEl) totalEl.textContent = BD.brl(estado.pagamentoId === "cartao" ? totalCobrado() : (q.opcao ? q.total : BD.subtotal()));
  }
  if (BD.frete) BD.frete.aoMudar(atualizarResumo);
  if (!location.hash) history.replaceState(null, "", "checkout.html#dados");
  render();
})();
