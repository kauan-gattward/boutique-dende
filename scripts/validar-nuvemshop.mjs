/**
 * Confere o catálogo-mestre e o CSV de importação.
 * Uso: node scripts/validar-nuvemshop.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { COLUNAS, campo } from "./gerar-csv-nuvemshop.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const falhas = [];
function ok(cond, msg) {
  if (!cond) falhas.push(msg);
}

const catalogo = JSON.parse(fs.readFileSync(path.join(raiz, "data", "catalogo.json"), "utf8"));
const skus = [];
let pecas = 0;
let baixos = 0;
let esgotados = 0;
catalogo.produtos.forEach((p) => {
  ok(Array.isArray(p.atributos) && p.atributos.length >= 1, "atributos " + p.id);
  if (p.atributos.length === 2) ok(p.atributos[0] === "Tamanho" && p.atributos[1] === "Cor", "ordem tamanho/cor " + p.id);
  p.variacoes.forEach((v) => {
    skus.push(v.sku);
    pecas += v.estoque;
    if (v.estoque === 0) esgotados += 1;
    else if (v.estoque <= 2) baixos += 1;
    ok(/^DND-[A-Z]{3}-[A-Z0-9]+-[A-Z]{2}-(PP|P|M|G|GG|UN)$/.test(v.sku), "sku " + v.sku);
    ok(Number.isFinite(v.preco) && v.preco > 0, "preco " + v.sku);
    ok(Number.isInteger(v.estoque) && v.estoque >= 0, "estoque " + v.sku);
    ok(v.pesoKg > 0 && v.alturaCm > 0 && v.larguraCm > 0 && v.comprimentoCm > 0, "medidas " + v.sku);
  });
});
ok(new Set(skus).size === skus.length, "SKU repetido");
ok(catalogo.produtos.length === 24, "produtos " + catalogo.produtos.length);
ok(skus.length === 103, "variacoes " + skus.length);
ok(pecas === 461 && baixos === 8 && esgotados === 2, "estoque " + pecas + "/" + baixos + "/" + esgotados);

const bruto = fs.readFileSync(path.join(raiz, "nuvemshop", "produtos-importacao.csv"));
ok(bruto[0] === 0xEF && bruto[1] === 0xBB && bruto[2] === 0xBF, "BOM UTF-8");
const texto = bruto.toString("utf8");
ok(texto.includes("Verão") && texto.includes("Sobreposições") && texto.includes("NÃO"), "acentos");
ok(!texto.includes("Ã£") && !texto.includes("Ã©") && !texto.includes("Ã§"), "acento quebrado");

function parse(csv) {
  let corpo = csv.charCodeAt(0) === 0xFEFF ? csv.slice(1) : csv;
  const rows = [];
  let row = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < corpo.length; i += 1) {
    const c = corpo[i];
    if (quoted) {
      if (c === '"') {
        if (corpo[i + 1] === '"') { cur += '"'; i += 1; }
        else quoted = false;
      } else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ";") { row.push(cur); cur = ""; }
    else if (c === "\n") {
      row.push(cur);
      if (row.some((celula) => celula !== "")) rows.push(row);
      row = [];
      cur = "";
    } else if (c !== "\r") cur += c;
  }
  if (cur.length || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

const rows = parse(texto);
ok(rows[0].join("|") === COLUNAS.join("|"), "cabeçalho\n" + rows[0].join(" | "));
ok(rows.every((r) => r.length === COLUNAS.length), "largura das linhas");
ok(rows.length - 1 === skus.length, "linhas " + (rows.length - 1));

const iSku = COLUNAS.indexOf("SKU");
const iPreco = COLUNAS.indexOf("Preço");
const iEst = COLUNAS.indexOf("Estoque");
const iUrl = COLUNAS.indexOf("Identificador URL");
const iNome = COLUNAS.indexOf("Nome");
const csvSkus = rows.slice(1).map((r) => r[iSku]);
ok(new Set(csvSkus).size === csvSkus.length, "sku csv repetido");
rows.slice(1).forEach((r) => {
  ok(/^\d+\.\d{2}$/.test(r[iPreco]), "preco csv " + r[iPreco]);
  ok(/^\d+$/.test(r[iEst]), "estoque csv " + r[iEst]);
  ok(r[iUrl].length > 0, "url vazia");
});

const porUrl = {};
rows.slice(1).forEach((r) => {
  porUrl[r[iUrl]] = porUrl[r[iUrl]] || [];
  porUrl[r[iUrl]].push(r);
});
Object.keys(porUrl).forEach((url) => {
  const grupo = porUrl[url];
  ok(grupo[0][iNome] !== "", "primeira linha sem nome " + url);
  grupo.slice(1).forEach((r) => ok(r[iNome] === "" && r[COLUNAS.indexOf("Descrição")] === "", "continuação com dado de produto " + url));
});

const cru = texto.split(/\r\n/).filter(Boolean);
const comPontoVirgula = cru.filter((linha, i) => i > 0 && linha.includes(';"'));
ok(comPontoVirgula.length >= 1, "nenhum campo com ponto e vírgula foi citado");
ok(campo("leve; solto") === '"leve; solto"', "aspas do ponto e vírgula");
ok(campo('linha\n2') === '"linha\n2"', "aspas da quebra");
ok(texto.includes('"Kimono aberto e leve;'), "descrição com ; citada");

if (falhas.length) {
  console.error("FALHOU\n" + falhas.join("\n"));
  process.exit(1);
}
console.log("OK", catalogo.produtos.length, "produtos", skus.length, "variações", pecas, "peças", catalogo.categorias.length, "categorias");
