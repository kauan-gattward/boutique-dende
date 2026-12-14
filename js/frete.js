/**
 * Simulação de frete por CEP. Preços vêm só de LOJA_CONFIG.freteTabela.
 * Cidade e UF do ViaCEP entram na tela por textContent, nunca por innerHTML.
 */
(function () {
  var BD = globalThis.BD;
  var CFG = BD && BD.CFG;
  if (!BD || !CFG || !CFG.freteTabela) return;
  var TAB = CFG.freteTabela;
  var ouvintes = [];

  function digitos(valor) {
    return String(valor || "").replace(/\D/g, "");
  }

  function dinheiro(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function mascarar(valor) {
    var d = digitos(valor).slice(0, 8);
    if (d.length > 5) return d.slice(0, 5) + "-" + d.slice(5);
    return d;
  }

  function prazoTexto(min, max) {
    if (min === max) return min === 1 ? "1 dia útil" : min + " dias úteis";
    return min + " a " + max + " dias úteis";
  }

  function chaveCidade(nome) {
    return String(nome || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  function faixaDe(cep) {
    var n = parseInt(cep, 10);
    var lista = TAB.faixasUf || [];
    for (var i = 0; i < lista.length; i += 1) {
      if (n >= lista[i].min && n <= lista[i].max) return lista[i];
    }
    return null;
  }

  function ehIlheus(cep, cidade, uf) {
    if (chaveCidade(cidade) === "ilheus" && String(uf || "").toUpperCase() === "BA") return true;
    var n = parseInt(cep, 10);
    return n >= TAB.ilheus.min && n <= TAB.ilheus.max && !cidade;
  }

  function opcoesDe(consulta) {
    if (!consulta || (consulta.status !== "ok" && consulta.status !== "offline")) return [];
    if (consulta.ilheus) {
      var local = TAB.local;
      return [{
        id: local.id,
        nome: local.nome,
        preco: local.preco,
        prazo: prazoTexto(local.prazoMin, local.prazoMax),
        pedeEndereco: true
      }];
    }
    var regiao = TAB.regioes[consulta.regiao];
    if (!regiao) return [];
    return [
      {
        id: "economico",
        nome: "Econômico",
        preco: regiao.economico.preco,
        prazo: prazoTexto(regiao.economico.prazoMin, regiao.economico.prazoMax),
        pedeEndereco: true
      },
      {
        id: "expresso",
        nome: "Expresso",
        preco: regiao.expresso.preco,
        prazo: prazoTexto(regiao.expresso.prazoMin, regiao.expresso.prazoMax),
        pedeEndereco: true
      }
    ];
  }

  function precoProtegido(subtotal) {
    var p = TAB.protegido;
    if (!p || !p.ativo) return 0;
    return dinheiro(Number(p.fixo) + (Number(subtotal) || 0) * (Number(p.percentual) / 100));
  }

  function ler() {
    var carrinho = BD.lerLocal(CFG.armazenamento.carrinho, null) || {};
    var frete = carrinho.frete;
    if (!frete || typeof frete !== "object") {
      return { cep: "", opcaoId: "", protegido: false, consulta: null, endereco: { rua: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" } };
    }
    frete.endereco = frete.endereco || { rua: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" };
    return frete;
  }

  function salvar(frete) {
    var carrinho = BD.lerLocal(CFG.armazenamento.carrinho, null) || { itens: [] };
    if (!Array.isArray(carrinho.itens)) carrinho.itens = [];
    carrinho.frete = frete;
    BD.gravarLocal(CFG.armazenamento.carrinho, carrinho);
    ouvintes.forEach(function (fn) { fn(frete); });
  }

  function opcaoAtual(estado) {
    if (!estado || !estado.consulta) return null;
    var lista = opcoesDe(estado.consulta);
    for (var i = 0; i < lista.length; i += 1) {
      if (lista[i].id === estado.opcaoId) return lista[i];
    }
    return null;
  }

  function protegidoLigado(estado) {
    if (!estado || !estado.protegido || !TAB.protegido || !TAB.protegido.ativo) return false;
    if (estado.consulta && estado.consulta.ilheus && !TAB.protegido.disponivelEmIlheus) return false;
    return !!opcaoAtual(estado);
  }

  function cotacao(subtotal) {
    var estado = ler();
    var opcao = opcaoAtual(estado);
    var frete = opcao ? opcao.preco : 0;
    var extra = protegidoLigado(estado) ? precoProtegido(subtotal) : 0;
    return {
      estado: estado,
      opcao: opcao,
      frete: frete,
      protegido: extra,
      total: dinheiro((Number(subtotal) || 0) + frete + extra)
    };
  }

  function consultar(cep) {
    var limpo = digitos(cep);
    if (limpo.length !== 8) return Promise.resolve({ status: "invalido" });
    var controle = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (controle) controle.abort(); }, 4000);
    var opcoes = controle ? { signal: controle.signal } : {};
    return fetch("https://viacep.com.br/ws/" + limpo + "/json/", opcoes).then(function (resposta) {
      clearTimeout(timer);
      if (!resposta.ok) throw new Error("cep");
      return resposta.json();
    }).then(function (dados) {
      if (!dados || dados.erro) return { status: "inexistente", cep: limpo };
      var cidade = String(dados.localidade || "");
      var uf = String(dados.uf || "");
      var faixa = faixaDe(limpo);
      return {
        status: "ok",
        fonte: "viacep",
        cep: limpo,
        cidade: cidade,
        uf: uf,
        regiao: faixa ? faixa.regiao : "",
        ilheus: chaveCidade(cidade) === "ilheus" && uf.toUpperCase() === "BA",
        rua: String(dados.logradouro || ""),
        bairro: String(dados.bairro || "")
      };
    }).catch(function () {
      clearTimeout(timer);
      var faixa = faixaDe(limpo);
      var n = parseInt(limpo, 10);
      var ilheus = !!(faixa && n >= TAB.ilheus.min && n <= TAB.ilheus.max);
      return {
        status: "offline",
        fonte: "faixa",
        cep: limpo,
        cidade: ilheus ? TAB.ilheus.cidade : "",
        uf: faixa ? faixa.uf : "",
        regiao: ilheus ? "nordeste" : (faixa ? faixa.regiao : ""),
        ilheus: ilheus,
        rua: "",
        bairro: ""
      };
    });
  }

  function el(tag, classe) {
    var no = document.createElement(tag);
    if (classe) no.className = classe;
    return no;
  }

  function linhaPreco(rotulo, valor) {
    var linha = el("div", "linha-preco");
    var nome = el("span");
    nome.textContent = rotulo;
    var forte = el("strong");
    forte.textContent = valor;
    linha.appendChild(nome);
    linha.appendChild(forte);
    return linha;
  }

  function montar(container, modo) {
    if (!container) return;
    var estado = ler();
    container.textContent = "";

    var caixa = el("div", "bloco-frete");
    var titulo = el("p");
    var forte = el("strong");
    forte.textContent = modo === "produto" ? "Calcular entrega" : "Entrega";
    titulo.appendChild(forte);
    caixa.appendChild(titulo);

    var simulado = el("p", "selo-placeholder");
    simulado.textContent = TAB.textos.simulado;
    caixa.appendChild(simulado);

    var notaVolume = el("p", "nota");
    caixa.appendChild(notaVolume);

    var seguro = el("p", "nota");
    seguro.textContent = TAB.textos.seguro;
    caixa.appendChild(seguro);

    var cepLinha = el("div", "cep-linha");
    var campo = el("label", "campo");
    var legenda = el("span");
    legenda.textContent = "CEP";
    var input = el("input");
    input.type = "text";
    input.inputMode = "numeric";
    input.autocomplete = "postal-code";
    input.maxLength = 9;
    input.placeholder = "00000-000";
    input.setAttribute("aria-label", "CEP");
    input.value = mascarar(estado.cep || "");
    campo.appendChild(legenda);
    campo.appendChild(input);
    var botao = el("button", "btn ghost");
    botao.type = "button";
    botao.textContent = TAB.textos.calcular;
    cepLinha.appendChild(campo);
    cepLinha.appendChild(botao);
    caixa.appendChild(cepLinha);

    var mensagem = el("p", "nota");
    mensagem.setAttribute("role", "status");
    var local = el("p", "frete-local");
    caixa.appendChild(mensagem);
    caixa.appendChild(local);

    var grupo = el("div", "frete-opcoes");
    grupo.setAttribute("role", "radiogroup");
    grupo.setAttribute("aria-label", "Opções de entrega");
    caixa.appendChild(grupo);

    var protecao = el("label", "opcao-protegida");
    var check = el("input");
    check.type = "checkbox";
    var textoProtecao = el("span");
    protecao.appendChild(check);
    protecao.appendChild(textoProtecao);
    var descProtecao = el("p", "nota");
    descProtecao.textContent = TAB.protegido.descricao;
    caixa.appendChild(protecao);
    caixa.appendChild(descProtecao);

    var totais = el("div", "frete-totais");
    caixa.appendChild(totais);

    if (modo === "checkout") {
      var endereco = el("div", "campos");
      endereco.appendChild(campoTexto("Rua", "frete-rua", estado.endereco.rua, "address-line1"));
      endereco.appendChild(campoTexto("Número", "frete-numero", estado.endereco.numero, "off"));
      endereco.appendChild(campoTexto("Complemento", "frete-complemento", estado.endereco.complemento, "off"));
      endereco.appendChild(campoTexto("Bairro", "frete-bairro", estado.endereco.bairro, "off"));
      endereco.appendChild(campoTexto("Cidade", "frete-cidade", estado.endereco.cidade, "address-level2"));
      caixa.appendChild(endereco);
    }

    container.appendChild(caixa);
    desenharResultado();

    input.addEventListener("input", function () {
      input.value = mascarar(input.value);
    });
    botao.addEventListener("click", function () {
      var cep = digitos(input.value);
      if (cep.length !== 8) {
        estado.cep = cep;
        estado.consulta = { status: "invalido", cep: cep };
        estado.opcaoId = "";
        salvar(estado);
        desenharResultado();
        return;
      }
      botao.disabled = true;
      botao.textContent = "Consultando…";
      consultar(cep).then(function (resultado) {
        botao.disabled = false;
        botao.textContent = TAB.textos.calcular;
        estado.cep = cep;
        estado.consulta = resultado;
        if (resultado.status === "ok") {
          if (resultado.rua) estado.endereco.rua = resultado.rua;
          if (resultado.bairro) estado.endereco.bairro = resultado.bairro;
          if (resultado.cidade) estado.endereco.cidade = resultado.cidade;
          if (resultado.uf) estado.endereco.uf = resultado.uf;
        } else if (resultado.status === "offline" && resultado.ilheus) {
          estado.endereco.cidade = resultado.cidade;
          estado.endereco.uf = resultado.uf;
        } else if (resultado.status === "offline" && resultado.uf) {
          estado.endereco.uf = resultado.uf;
        }
        var lista = opcoesDe(resultado);
        if (!lista.some(function (item) { return item.id === estado.opcaoId; })) {
          estado.opcaoId = lista[0] ? lista[0].id : "";
        }
        if (resultado.ilheus && !TAB.protegido.disponivelEmIlheus) estado.protegido = false;
        salvar(estado);
        desenharResultado();
      });
    });

    function campoTexto(rotulo, id, valor, auto) {
      var label = el("label", "campo");
      var span = el("span");
      span.textContent = rotulo;
      var entrada = el("input");
      entrada.id = id;
      entrada.type = "text";
      entrada.autocomplete = auto;
      entrada.value = valor || "";
      entrada.addEventListener("input", function () {
        var mapa = { "frete-rua": "rua", "frete-numero": "numero", "frete-complemento": "complemento", "frete-bairro": "bairro", "frete-cidade": "cidade" };
        estado.endereco[mapa[id]] = entrada.value;
        salvar(estado);
      });
      label.appendChild(span);
      label.appendChild(entrada);
      return label;
    }

    function desenharResultado() {
      var consulta = estado.consulta;
      var volume = BD.volumeExemplo ? BD.volumeExemplo(modo) : null;
      notaVolume.textContent = volume
        ? "Peso de exemplo: " + volume.peso + " kg. Medidas de exemplo (" + volume.medidas + "). Estes dados não alteram o preço da tabela por região."
        : "";
      mensagem.textContent = "";
      local.textContent = "";
      grupo.textContent = "";
      if (!consulta) {
        mensagem.textContent = "Digite o CEP para ver a simulação.";
      } else if (consulta.status === "invalido") {
        mensagem.textContent = TAB.textos.invalido;
      } else if (consulta.status === "inexistente") {
        mensagem.textContent = TAB.textos.inexistente;
      } else if (consulta.status === "offline") {
        mensagem.textContent = TAB.textos.offline;
        local.textContent = consulta.uf ? "UF estimada: " + consulta.uf + (consulta.ilheus ? " · faixa de Ilhéus" : "") : "Não foi possível estimar a UF por esta faixa.";
      } else if (consulta.status === "ok") {
        local.textContent = consulta.cidade + (consulta.uf ? " – " + consulta.uf : "");
      }

      var lista = opcoesDe(consulta);
      lista.forEach(function (opcao) {
        var label = el("label", "opcao-frete");
        var radio = el("input");
        radio.type = "radio";
        radio.name = "frete-simulacao-" + modo;
        radio.value = opcao.id;
        radio.checked = estado.opcaoId === opcao.id;
        var texto = el("span");
        var nome = el("strong");
        nome.textContent = opcao.nome;
        var pequeno = el("small");
        pequeno.textContent = "simulação · " + opcao.prazo;
        texto.appendChild(nome);
        texto.appendChild(pequeno);
        var preco = el("b");
        preco.textContent = opcao.preco === 0 ? "Grátis" : BD.brl(opcao.preco);
        label.appendChild(radio);
        label.appendChild(texto);
        label.appendChild(preco);
        radio.addEventListener("change", function () {
          estado.opcaoId = opcao.id;
          salvar(estado);
          desenharTotais();
        });
        grupo.appendChild(label);
      });

      var podeProteger = TAB.protegido.ativo && lista.length && (!consulta.ilheus || TAB.protegido.disponivelEmIlheus);
      protecao.hidden = !podeProteger;
      descProtecao.hidden = !podeProteger;
      if (!podeProteger) estado.protegido = false;
      check.checked = !!estado.protegido && podeProteger;
      textoProtecao.textContent = "Adicionar envio protegido + " + BD.brl(precoProtegido(BD.subtotal()));
      check.onchange = function () {
        estado.protegido = check.checked;
        salvar(estado);
        desenharTotais();
      };
      desenharTotais();
      if (modo === "checkout") {
        var rua = document.getElementById("frete-rua");
        var bairro = document.getElementById("frete-bairro");
        var cidade = document.getElementById("frete-cidade");
        if (rua && estado.endereco.rua && !rua.value) rua.value = estado.endereco.rua;
        if (bairro && estado.endereco.bairro && !bairro.value) bairro.value = estado.endereco.bairro;
        if (cidade && estado.endereco.cidade && !cidade.value) cidade.value = estado.endereco.cidade;
      }
    }

    function desenharTotais() {
      totais.textContent = "";
      if (modo === "produto" && !opcaoAtual(estado)) return;
      var sub = BD.subtotal();
      var quote = cotacao(sub);
      totais.appendChild(linhaPreco("Subtotal", BD.brl(sub)));
      totais.appendChild(linhaPreco("Frete", quote.opcao ? (quote.frete === 0 ? "Grátis" : BD.brl(quote.frete)) : "a escolher"));
      totais.appendChild(linhaPreco("Envio protegido", BD.brl(quote.protegido)));
      totais.appendChild(linhaPreco("Total", BD.brl(quote.opcao ? quote.total : sub)));
    }
  }

  BD.frete = {
    mascarar: mascarar,
    consultar: consultar,
    ler: ler,
    salvar: salvar,
    opcoesDe: opcoesDe,
    opcaoAtual: opcaoAtual,
    precoProtegido: precoProtegido,
    cotacao: cotacao,
    protegidoLigado: protegidoLigado,
    montar: montar,
    aoMudar: function (fn) { ouvintes.push(fn); }
  };
})();
