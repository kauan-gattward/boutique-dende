# Planilha de exemplo para a Nuvemshop

Este arquivo explica, em linguagem simples, o `produtos-importacao.csv` que está nesta pasta.

Ele **não é o estoque da Boutique Dendê**. Preço, quantidade, peso, medida, marca e texto de busca são de demonstração. Serve para mostrar à loja como o catálogo pode entrar na Nuvemshop de uma vez.

## De onde veio o formato

Consulta feita em **14/12/2026** na central de ajuda da Nuvemshop:

- [Como preencher os campos da planilha de carga em massa?](https://atendimento.nuvemshop.com.br/pt_BR/importar-e-exportar-produtos/como-preencher-os-campos-da-planilha-de-carga-em-massa) — o artigo diz “Última atualização: 23/11/2026”. As duas imagens da planilha nessa página foram a fonte dos **nomes e da ordem das colunas**.
- [Como importar a planilha de produtos para loja Nuvemshop?](https://atendimento.nuvemshop.com.br/pt_BR/importar-e-exportar-produtos/como-importar-a-planilha-de-produtos-para-loja-nuvemshop)

O botão **Baixar template** fica dentro do painel de uma loja já logada (Produtos → Lista de produtos → Exportar e Importar). Não deu para baixar esse arquivo daqui. O que está confirmado são as colunas das imagens oficiais ainda publicadas no artigo.

O que **não** foi confirmado no arquivo oficial, e por isso está dito aqui:

- O artigo manda salvar como “CSV (separado por vírgulas)”. No Excel em português do Brasil esse tipo de arquivo muitas vezes sai com **ponto e vírgula**. Esta planilha usa ponto e vírgula, porque Categorias e Tags levam vírgula no meio do texto.
- As imagens da planilha não mostram a coluna **Custo**, embora o texto do mesmo artigo fale nela. Esta planilha não tem essa coluna.
- O texto do artigo diz para duplicar a linha da variação **mantendo os campos anteriores iguais**. Nesta planilha, a primeira linha de cada peça traz nome, categoria, descrição e o resto; as linhas seguintes **repetem só o Identificador URL** e deixam os campos da peça vazios, preenchendo tamanho, cor, preço, peso, estoque e SKU. É o jeito pedido para este protótipo.
- O arquivo está em UTF-8 **com BOM** (uma marca no início que ajuda o Excel a não quebrar acentos como Verão e NÃO). O modelo baixado do painel não foi aberto para conferir se ele também tem essa marca.

## Como importar, quando a loja já tiver Nuvemshop

1. No painel, criar antes as categorias e subcategorias (a planilha não cria categoria nova). Os nomes desta demonstração são, por exemplo, `Verão > Moda praia` e `Festa & Ocasiões > Vestidos`.
2. Ir em **Produtos → Lista de produtos → Exportar e Importar**.
3. Em Importar, clicar em **Carregar arquivo .csv** e escolher `produtos-importacao.csv`.
4. Conferir se a Nuvemshop reconheceu cada coluna. Não ignorar a primeira, **Identificador URL**.
5. Importar e esperar o e-mail de resultado.

A importação em massa não existe em todos os planos. A foto **não vai** nesta planilha: a própria ajuda diz para enviar imagem pelo painel, produto por produto.

Para uma peça nova de verdade, a ajuda pede o Identificador URL **vazio**. Nesta demonstração ele está preenchido (é o mesmo texto do link da peça no protótipo) para as variações ficarem juntas.

Preço, peso e medida usam **ponto** nos decimais (`298.00`, `0.18`), como o artigo pede. Estoque zero é a peça esgotada.

## Como gerar a planilha de novo

A fonte é `data/catalogo.json`. Na pasta do protótipo:

```bash
node scripts/gerar-csv-nuvemshop.mjs
```

Isso reescreve este CSV e também `data/catalogo.js`, que é o que o site abre no navegador. Não edite o `.js` nem o CSV à mão: mude o JSON e rode o comando.

Para conferir SKU único, estoque e o cabeçalho:

```bash
node scripts/validar-nuvemshop.mjs
```

## O que trocar antes de importar de verdade

- Fotos reais da peça, enviadas no painel (as deste protótipo são as fotos do Instagram, só de referência).
- Preços reais.
- Estoque real de cada tamanho e cor.
- Peso em quilos e altura, largura e comprimento em centímetros, medidos na embalagem. Sem isso o frete da Nuvemshop não calcula. Aqui os números são plausíveis de exemplo e **não** mudam a tabela de frete do protótipo.
- Título e descrição para o Google (SEO).
- Marca. Só Feline e Dress To estão preenchidas, porque aparecem na foto publicada. As outras marcas da landing não foram inventadas numa peça.

Não importe este arquivo na loja no ar sem essa troca. São 24 peças de exemplo, com 8 variações em estoque baixo e 2 esgotadas, só para a demonstração.
