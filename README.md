# Boutique Dendê — protótipo da loja

Protótipo estático da loja da Boutique Dendê (Tay & Dulce, Vintage Mall, loja 22, Ilhéus). Serve para validar páginas, carrinho e checkout antes da loja definitiva na Nuvemshop.

A landing que está no ar continua em [kauan-gattward/boutique-dende](https://github.com/kauan-gattward/boutique-dende) (`main`). **Este branch não deve ser mesclado nela.**

O texto da marca, o WhatsApp, o Instagram, o endereço e as fotos vêm da landing. Produtos, preços, estoques e prazos são exemplos. O detalhe do que falta confirmar está em [PROJETO.md](PROJETO.md).

## Abrir no computador

Na pasta do protótipo:

```bash
python3 -m http.server 8080
```

Abra `http://127.0.0.1:8080/`. Os links são relativos, então o mesmo pacote funciona na raiz e em `/boutique-dende-loja/`.

## O que mexer primeiro

- `config.js` — ligar ou desligar Pix, cartão e boleto, o parcelamento de exemplo e as formas de entrega (Ilhéus, retirada, PAC, SEDEX). O WhatsApp desse arquivo é só a frase de atendimento.
- `data/catalogo.json` — catálogo de exemplo, no formato da Nuvemshop. É a fonte da verdade. `data/catalogo.js` e `nuvemshop/produtos-importacao.csv` saem dele com `node scripts/gerar-csv-nuvemshop.mjs`.

## Publicar em kauan-gattward/boutique-dende-loja

O ambiente que gerou este branch não tinha permissão para criar o repositório novo nem para ligar o GitHub Pages. O código está no branch `loja-prototipo` deste repositório, sem pull request.

No seu computador, com a conta `kauan-gattward`:

```bash
gh repo create kauan-gattward/boutique-dende-loja --public --description "Protótipo de loja da Boutique Dendê"
git clone git@github.com:kauan-gattward/boutique-dende.git
cd boutique-dende
git checkout loja-prototipo
git push git@github.com:kauan-gattward/boutique-dende-loja.git loja-prototipo:main
gh api -X POST repos/kauan-gattward/boutique-dende-loja/pages \
  -f "build_type=legacy" \
  -f "source[branch]=main" \
  -f "source[path]=/"
```

O Pages também pode ser ligado em Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

URL esperada: https://kauan-gattward.github.io/boutique-dende-loja/
