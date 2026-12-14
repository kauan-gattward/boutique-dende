/**
 * Lê data/catalogo.json (fonte da verdade) e grava:
 * - nuvemshop/produtos-importacao.csv
 * - data/catalogo.js (wrapper para o navegador, file:// e GitHub Pages)
 *
 * Uso: node scripts/gerar-csv-nuvemshop.mjs
 * Sem dependências.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const origem = path.join(raiz, "data", "catalogo.json");
const csvPath = path.join(raiz, "nuvemshop", "produtos-importacao.csv");
const jsPath = path.join(raiz, "data", "catalogo.js");

export const COLUNAS = [
  "Identificador URL",
  "Nome",
  "Categorias",
  "Nome da variação 1",
  "Valor da variação 1",
  "Nome da variação 2",
  "Valor da variação 2",
  "Nome da variação 3",
  "Valor da variação 3",
  "Preço",
  "Preço promocional",
  "Peso (kg)",
  "Altura (cm)",
  "Largura (cm)",
  "Comprimento (cm)",
  "Estoque",
  "SKU",
  "Código de barras",
  "Exibir na loja",
  "Frete grátis",
  "Descrição",
  "Tags",
  "Título para SEO",
  "Descrição para SEO",
  "Marca",
  "Produto Físico",
  "MPN (Cód. Exclusivo, Modelo Fabricante)",
  "Sexo",
  "Faixa etária"
];

export function campo(valor) {
  const s = valor == null ? "" : String(valor);
  if (/[;"\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

function dec(n) {
  return Number(n).toFixed(2);
}

function caminhoCategoria(catalogo, produto) {
  const cat = catalogo.categorias.find((c) => c.id === produto.categorias[0]);
  const sub = cat && cat.subcategorias.find((s) => s.id === produto.subcategoria);
  if (!cat || !sub) throw new Error("categoria de " + produto.id);
  return cat.nome + " > " + sub.nome;
}

function linhaVariacao(produto, variacao, primeira, categorias) {
  const attrs = produto.atributos;
  const nome1 = attrs[0] || "";
  const valor1 = nome1 ? variacao.atributos[nome1] : "";
  const nome2 = attrs[1] || "";
  const valor2 = nome2 ? variacao.atributos[nome2] : "";
  const produtoCheio = primeira
    ? {
        nome: produto.nome,
        categorias,
        exibir: produto.exibirNaLoja ? "SIM" : "NÃO",
        frete: produto.freteGratis ? "SIM" : "NÃO",
        descricao: produto.descricao,
        tags: (produto.tags || []).join(", "),
        seoT: produto.seo.titulo,
        seoD: produto.seo.descricao,
        marca: produto.marca || "",
        fisico: produto.produtoFisico ? "SIM" : "NAO",
        sexo: produto.sexo || "",
        faixa: produto.faixaEtaria || ""
      }
    : {
        nome: "", categorias: "", exibir: "", frete: "", descricao: "", tags: "",
        seoT: "", seoD: "", marca: "", fisico: "", sexo: "", faixa: ""
      };
  const valores = [
    produto.url,
    produtoCheio.nome,
    produtoCheio.categorias,
    nome1,
    valor1,
    nome2,
    valor2,
    "",
    "",
    dec(variacao.preco),
    variacao.precoPromocional == null || variacao.precoPromocional === "" ? "" : dec(variacao.precoPromocional),
    dec(variacao.pesoKg),
    dec(variacao.alturaCm),
    dec(variacao.larguraCm),
    dec(variacao.comprimentoCm),
    String(variacao.estoque),
    variacao.sku,
    variacao.codigoBarras || "",
    produtoCheio.exibir,
    produtoCheio.frete,
    produtoCheio.descricao,
    produtoCheio.tags,
    produtoCheio.seoT,
    produtoCheio.seoD,
    produtoCheio.marca,
    produtoCheio.fisico,
    "",
    produtoCheio.sexo,
    produtoCheio.faixa
  ];
  if (valores.length !== COLUNAS.length) throw new Error("colunas " + valores.length);
  return valores.map(campo).join(";");
}

export function gerarCsv(catalogo) {
  const linhas = [COLUNAS.join(";")];
  catalogo.produtos.forEach((produto) => {
    const categorias = caminhoCategoria(catalogo, produto);
    produto.variacoes.forEach((variacao, indice) => {
      linhas.push(linhaVariacao(produto, variacao, indice === 0, categorias));
    });
  });
  return "\uFEFF" + linhas.join("\r\n") + "\r\n";
}

function wrapper(catalogo) {
  return `/* Gerado por scripts/gerar-csv-nuvemshop.mjs. Não edite à mão.
   Fonte da verdade: data/catalogo.json
   Este wrapper existe para o navegador abrir a loja em file:// e no GitHub Pages,
   onde um fetch do JSON pode falhar. */
globalThis.CATALOGO = ${JSON.stringify(catalogo)};
(function () {
  var catalogo = globalThis.CATALOGO;
  globalThis.PRODUTOS_EXEMPLO = catalogo.produtos.map(function (p, indice) {
    var porCor = [];
    var indiceCor = {};
    var skus = [];
    p.variacoes.forEach(function (v) {
      var cor = v.cor;
      var tam = v.tamanho || "Único";
      if (indiceCor[cor] === undefined) {
        indiceCor[cor] = porCor.length;
        porCor.push({ cor: cor, hex: v.hex, tamanhos: {}, skus: {}, medidas: {} });
      }
      var grupo = porCor[indiceCor[cor]];
      grupo.tamanhos[tam] = v.estoque;
      grupo.skus[tam] = v.sku;
      grupo.medidas[tam] = {
        pesoKg: v.pesoKg,
        alturaCm: v.alturaCm,
        larguraCm: v.larguraCm,
        comprimentoCm: v.comprimentoCm
      };
      skus.push(v.sku);
    });
    var tags = p.tags || [];
    return {
      id: p.id,
      nome: p.nome,
      preco: p.variacoes[0].preco,
      categoria: p.categorias[0],
      marca: p.marca || null,
      marcaNaFoto: p.marcaNaFoto === true,
      novidade: tags.indexOf("novidade") !== -1,
      destaque: tags.indexOf("destaque") !== -1,
      imagens: p.imagens,
      descricao: p.descricao,
      variacoes: porCor,
      colecoes: p.colecoes || [],
      exemplo: true,
      ordem: indice + 1,
      sku: skus[0] || "",
      buscaSku: skus.join(" "),
      url: p.url,
      freteGratis: p.freteGratis === true,
      exibirNaLoja: p.exibirNaLoja !== false
    };
  });
})();
`;
}

const ehPrincipal = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (ehPrincipal) {
  const catalogo = JSON.parse(fs.readFileSync(origem, "utf8"));
  fs.mkdirSync(path.dirname(csvPath), { recursive: true });
  fs.writeFileSync(csvPath, gerarCsv(catalogo));
  fs.writeFileSync(jsPath, wrapper(catalogo));
  console.log("csv", csvPath);
  console.log("js", jsPath);
}
