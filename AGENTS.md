# Checklist de blindagem — protótipo Boutique Dendê

A branch `main` é a landing no ar. Não altere `main`. O protótipo fica em `loja-prototipo`.

- Não inventar CNPJ, e-mail, telefone, horário ou endereço além do que a landing já publica (Vintage Mall, loja 22, Centro, Ilhéus – BA; Instagram @boutique_dende). O WhatsApp (73) 98106-3659 só no botão de atendimento, com texto de dúvida, sem itens do carrinho.
- Não colocar segredo, token ou chave em arquivo, HTML ou commit.
- Dados do ViaCEP (cidade, UF, rua, bairro) só entram na tela por `textContent` ou `.value`. Não usar `innerHTML` com resposta externa.
- CSP das páginas da loja: `connect-src` inclui `https://viacep.com.br`. Sem script inline nas páginas da loja.
- Preços, prazos, estoque, políticas e parcelamento são exemplo. Páginas jurídicas levam o aviso "Modelo / exemplo, não é documento jurídico final".
- Frete simulado não usa a marca de uma transportadora nem preço real de tabela. A tabela editável está em `config.js` (`freteTabela`).
- Carrinho e frete escolhido ficam no `localStorage` deste navegador. Nada é enviado a um backend da loja.
- A área `admin/` é só demonstração: sem senha, sem gravação, `noindex`, dados lidos de `data/catalogo.json` e desenhados com `textContent`.
- `data/catalogo.json` é a única fonte do catálogo de exemplo. `data/catalogo.js` e `nuvemshop/produtos-importacao.csv` são gerados por `node scripts/gerar-csv-nuvemshop.mjs`.
