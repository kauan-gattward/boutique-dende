# Projeto teste — loja Boutique Dendê

Protótipo navegável da loja, para a Tay, a Dulce e o Kauan alinharem o e-commerce antes de montar a versão final na conta Nuvemshop da própria loja. Não substitui a landing que já está no ar e não processa pagamento.

Identidade reaproveitada da landing: slogan **Vista-se de Dendê**, paleta dourado dendê `#E8A317`, terracota `#B5512B` e vinho `#8E2F2A`, fotos do Instagram já usadas no site, entrega em Ilhéus, Vintage Mall loja 22 no Centro, WhatsApp (73) 98106-3659 e Instagram [@boutique_dende](https://www.instagram.com/boutique_dende/).

## Escopo

Entra neste protótipo:

- Home no espírito da landing, já com cara de loja.
- Listagem com categoria, marca citada na landing, destaque, tamanho, cor, faixa de preço e ordenação.
- Página de produto com cor, tamanho, estoque de exemplo, quantidade, galeria e guia de tamanhos provisório.
- Carrinho em gaveta e em página, guardado no navegador.
- Checkout em quatro passos, só simulado.
- Sobre, Trocas e devoluções, Contato e botão flutuante de WhatsApp.

Fica de fora, de propósito:

- Conta de cliente, pedido real, nota fiscal, estoque sincronizado e painel.
- Qualquer dado saindo do navegador. O carrinho fica no `localStorage`. O checkout fica no `sessionStorage` da aba.
- Fatos que a landing não publica: horário exato, e-mail da loja, CEP da loja, CNPJ, política de troca já aprovada, preço real.

## Mapa de páginas

| Página | Arquivo | Papel, no jeito da Nuvemshop |
| --- | --- | --- |
| Home | `index.html` | Vitrine: hero, coleções, destaques, novidades, entrega, Instagram, visita |
| Coleção / listagem | `produtos.html` | Categorias, destaques e busca. O filtro vai na query (`?cat=verao`, `?marca=Feline`, `?colecao=desfile`) |
| Produto | `produto.html?id=` | Ficha com variações |
| Carrinho | `carrinho.html` e gaveta | Sacola |
| Checkout | `checkout.html#dados` `#entrega` `#pagamento` `#confirmacao` | Fechar pedido |
| Sobre | `sobre.html` | Institucional |
| Trocas e devoluções | `trocas.html` | Política, ainda provisória |
| Contato | `contato.html` | Instagram, mapa e o botão de dúvidas |
| Não encontrada | `404.html` | Página simples, sem depender de CSS externo |

## Fluxo de compra

A venda fecha no site, no mesmo desenho do checkout da Nuvemshop. O WhatsApp não entra no pedido.

1. A pessoa entra na home ou numa coleção e abre uma peça.
2. Escolhe cor e tamanho. O botão respeita o estoque de exemplo daquela variação.
3. **Adicionar ao carrinho** abre a gaveta. Dá para mudar a quantidade, tirar a peça ou ir para a página do carrinho.
4. No carrinho, o CEP consulta o ViaCEP e mostra as opções de frete de exemplo. **Fechar pedido** segue no checkout da própria loja:
   - **Identificação** — e-mail, nome, CPF e telefone. Ficam só na aba. Nada é enviado.
   - **Entrega** — CEP com ViaCEP. Ilhéus tem entrega local grátis. O restante do Brasil vê Econômico e Expresso, por região, com valores de exemplo. Dá para somar o envio protegido.
   - **Pagamento** — no molde do Nuvem Pago: Pix (QR e código fictícios), cartão de crédito com seletor de parcelas (sem juros até o limite do `config.js`, depois juros de exemplo) e boleto (linha digitável fictícia). Nenhum número de cartão é pedido. Cada meio liga e desliga no `config.js`.
   - **Confirmação** — número sequencial a partir de `#1001`, status (aguardando Pix, pagamento simulado ou aguardando compensação do boleto), resumo e o aviso de que nada foi cobrado.
5. O carrinho é esvaziado na confirmação. Atualizar a página de confirmação ainda mostra o pedido desta aba.
6. O botão verde **Dúvidas? Fale com a gente** abre o WhatsApp só com a frase de atendimento. A mensagem não leva itens, valor nem número de pedido.

## Funcionalidades

- Textos da interface em pt-BR.
- Aviso discreto no topo: produtos, preços, estoques e prazos são exemplos.
- 24 peças num único catálogo, `data/catalogo.json`. A loja lê o wrapper `data/catalogo.js`, gerado desse arquivo.
- Filtros combináveis e ordenação: relevância, novidades, menor preço, maior preço, nome.
- Busca pelo nome, descrição, marca e SKU.
- Variação de cor e tamanho, com estoque por combinação. Peça esgotada aparece na grade e não entra no carrinho.
- Guia de tamanhos com as células “a confirmar”.
- Frete de exemplo na ficha, no carrinho e no checkout, com PAC e SEDEX separados.
- Pix, cartão com parcelamento e boleto, cada um desligável. Sem WhatsApp no pagamento.
- Botão flutuante só de atendimento, com o número da landing e a frase “Dúvidas? Fale com a gente”.
- Contato sem formulário que monte pedido. Não há servidor.
- Site estático, sem build e sem serviço pago. Links relativos, para funcionar em `/boutique-dende-loja/`.
- Carrinho persiste se a pessoa fechar e abrir o navegador. O checkout some quando a aba fecha.

## O que é exemplo e precisa de confirmação

| Item | Situação |
| --- | --- |
| Nome, slogan, Tay & Dulce, texto de apresentação, “quando acaba, acaba” | Da landing. Pode ir para a loja. |
| Vintage Mall, loja 22, Centro, Ilhéus – BA | Da landing. |
| Horário | A landing manda consultar pelo WhatsApp. Não inventar grade. |
| WhatsApp (73) 98106-3659 | Da landing. No protótipo aparece só no botão de atendimento. |
| “Mais de 6 mil seguidoras” | Da landing. Conferir o número na hora de publicar. |
| Fotos | As 12 do Instagram já usadas na landing. Várias peças de exemplo compartilham a mesma foto, e o texto da ficha diz isso. |
| Nomes, preços, SKUs `EX-001`…, estoques e descrições de produto | Exemplo. Não importar isso para a Nuvemshop como catálogo real. |
| Marca Feline no body e no kimono, Dress To no vestido listrado | A marca aparece na própria foto. O restante das peças está sem marca. |
| Shoulder, Animale Jeans e Cantão | Citadas na landing. O filtro existe e a listagem explica que o exemplo ainda não tem peça dessas grifes. |
| Desfile e Dia das Mães | Destaques citados na landing. A escolha de quais peças entram é exemplo. |
| Entrega em Ilhéus grátis; Econômico e Expresso por região; envio protegido R$ 6,90 + 1,5% do subtotal | Exemplo, em `freteTabela` no `config.js`. |
| Pix, cartão (até 6×, sem juros até 3×, depois 1,99% ao mês de exemplo) e boleto | Demonstração no molde do Nuvem Pago. Códigos fictícios. O cartão não pede número. |
| Trocas e devoluções | Estrutura provisória. O direito de arrependimento de 7 dias é a regra geral do Código de Defesa do Consumidor para compra fora da loja, não uma política redigida pela boutique. Prazo de troca por tamanho, estado da peça e quem paga o envio estão em branco. |
| Guia de medidas | Sem números. A tabela oficial ainda não foi passada. |
| Composição e cuidados | “A confirmar” em cada ficha. |
| Bairros atendidos no delivery | A landing pede para consultar. O protótipo não bloqueia CEP. |

## Decisões em aberto

Estão concentradas no `config.js`, com `ativo: true/false`.

1. **Pagamento.** O caminho é o checkout nativo. O protótipo liga Pix, cartão e boleto. Na loja real isso é Nuvem Pago (Mercado Pago só se a loja preferir outro intermediador). O WhatsApp não fecha venda.
2. **Entrega.** Padrão de exemplo: entrega em Ilhéus, retirada no Vintage Mall, PAC e SEDEX. Falta a taxa real, os bairros, o prazo de retirada e se haverá envio nacional. O parcelamento (máximo de parcelas, até onde é sem juros, taxa) também é exemplo no `config.js`.
3. **Número de produtos.** O protótipo usa 24 peças para a vitrine, o filtro e a variação fazerem sentido. O catálogo real é o que Tay e Dulce venderem. A Nuvemshop não cobra por produto.

## Como isso fica na Nuvemshop

A loja final entra na conta da Boutique Dendê. Este repositório não vira o checkout definitivo: a Nuvemshop cuida de pedido, estoque, pagamento e frete.

### Tema e personalização

Sugestão: **Tulum**, gratuito, feito para o editor novo de seções e para loja de roupa com foto grande e catálogo enxuto. Combina com o lookbook da Dendê.

Alternativa no editor clássico: **Morelia**, também gratuito, com banners de categoria, produtos em destaque e bloco de Instagram. Se o catálogo crescer muito, **Ipanema** aguenta mais categorias. Trocar de tema depois não apaga produto.

No painel, em personalizar a loja, sem código:

- Logo e favicon a partir do arquivo da landing.
- Cores: dendê `#E8A317`, terracota `#B5512B`, vinho `#8E2F2A`, creme `#FBF4E8`, areia `#F3E3C7`, tinta `#3A2118`.
- Uma fonte serifada nos títulos e uma sem serifa leve no texto. O protótipo usa Cormorant Garamond, Great Vibes no slogan e Jost. Na Nuvemshop dá para chegar perto com as fontes do tema; Great Vibes, se não estiver na lista, fica só no slogan em imagem.
- Barra de anúncio: “Vista-se de Dendê · Delivery em Ilhéus · Vintage Mall, loja 22”.
- Banner hero com a foto do look branco, coleções em cards, faixa de delivery, bloco Tay & Dulce e Instagram.

A lista de temas foi conferida na loja de temas da Nuvemshop e no material de atendimento do Morelia.

### Categorias

Criar, na ordem da home:

- Verão — moda praia, kimonos e tecidos leves.
- Resort — saídas, cangas e saias.
- Festa & Ocasiões — vestidos e conjuntos.
- Acessórios.

Marcas (Feline, Shoulder, Dress To, Animale Jeans, Cantão) podem ser categorias, subcategorias ou o campo de marca, desde que o tema filtre por elas. Desfile e Dia das Mães funcionam melhor como categoria sazonal ou como banner, não como departamento fixo.

### Produtos com variações

Cada peça real entra com nome, preço, fotos próprias (de preferência fundo limpo, além do look do Instagram), peso e medidas. Variações do protótipo, e as que a Nuvemshop espera:

- Variação 1: Cor.
- Variação 2: Tamanho (PP, P, M, G, GG ou Único).
- Estoque em cada combinação, não só no produto pai.

A ajuda da Nuvemshop permite até 3 tipos de variação. Muita combinação na mesma peça deixa a ficha lenta; se uma peça explodir em opções, vale dividir em dois produtos.

O guia de tamanhos pode ser uma página institucional ou um bloco na ficha, quando a loja passar a tabela.

### Carrinho e checkout nativo

O carrinho da Nuvemshop guarda a peça, a variação e a quantidade. O checkout é o da própria plataforma, na ordem que o protótipo mostra: identificação (e-mail, nome, CPF, telefone), entrega com CEP, pagamento e confirmação com número de pedido. O pedido cai em **Vendas** no painel, com status (aguardando pagamento, pago, etc.). Pagamento e pedido ficam 100% na Nuvemshop. Este protótipo não envia nada para lugar nenhum: o número `#1001` só existe no navegador para a demonstração.

### Meios de pagamento

- **Nuvem Pago** como caminho: Pix, cartão de crédito (com as parcelas que a conta permitir) e boleto, dentro do checkout. O protótipo imita essa tela sem cobrar e sem pedir número de cartão.
- **Mercado Pago** só se a loja preferir outro intermediador. Não instalar vários ao mesmo tempo.
- Não há “finalizar pelo WhatsApp”. Venda por mensagem ficaria fora do pedido, do estoque e do pagamento.

Nada de pedir número de cartão fora do checkout do intermediador.

### Frete

A simulação está em `config.js`, no objeto `freteTabela`. É a única tabela de preço e prazo. `js/frete.js` só lê esse objeto. A origem é Ilhéus-BA e o destino pode ser qualquer CEP do Brasil.

Como editar:

- Entrega local: `freteTabela.local` (nome, `preco`, `prazoMin`, `prazoMax`). Hoje o preço de exemplo é R$ 0 e o prazo é 1 dia útil.
- Faixa tratada como Ilhéus quando o ViaCEP não responde: `freteTabela.ilheus.min` e `.max` (45650000 a 45664999). Se o ViaCEP responder, a cidade precisa ser Ilhéus/BA.
- Demais regiões: `freteTabela.regioes.nordeste`, `sudeste`, `sul`, `centro-oeste` e `norte`. Cada uma tem `economico` e `expresso`, com `preco`, `prazoMin` e `prazoMax`.
- Envio protegido: `freteTabela.protegido`. O valor é `fixo + subtotal × percentual / 100` (exemplo: R$ 6,90 + 1,5% do subtotal). `disponivelEmIlheus: true` inclui a entrega local, porque a embalagem e o seguro também valem dentro da cidade.
- Textos da interface: `freteTabela.textos`.

Valores de exemplo desta versão:

| Destino | Econômico | Expresso |
| --- | --- | --- |
| Ilhéus | grátis, 1 dia útil (só esta opção) | — |
| Nordeste | R$ 22,90, 5 a 9 dias úteis | R$ 36,90, 2 a 4 dias úteis |
| Sudeste | R$ 29,90, 6 a 10 dias úteis | R$ 44,90, 3 a 5 dias úteis |
| Sul | R$ 34,90, 7 a 12 dias úteis | R$ 52,90, 4 a 6 dias úteis |
| Centro-Oeste | R$ 32,90, 6 a 11 dias úteis | R$ 49,90, 3 a 6 dias úteis |
| Norte | R$ 39,90, 8 a 14 dias úteis | R$ 59,90, 4 a 7 dias úteis |

Na Nuvemshop o frete deixa de ser esta tabela:

1. Cadastrar o centro de distribuição em Ilhéus (o endereço completo a loja confirma; a landing só traz Vintage Mall, loja 22, Centro).
2. **Nuvem Envio** calcula PAC, SEDEX ou outras modalidades pelo peso e pelas medidas do produto. O nome que aparece para a cliente pode ser “Econômico” e “Expresso”, sem precisar citar a transportadora na vitrine.
3. **Entrega em Ilhéus:** frete personalizado, grátis ou com taxa fechada pela loja, limitado à cidade ou à faixa de CEP. A ajuda da Nuvemshop indica esse recurso a partir do plano Essencial.
4. **Retirada no Vintage Mall:** opção de retirar na loja, apontando para a loja 22.
5. O adicional “envio protegido” vira um frete personalizado, um seguro da transportadora ou um produto de embalagem. O protótipo só mostra a conta de exemplo.

O CEP no protótipo chama o ViaCEP para mostrar cidade e UF e preencher a rua. Se a consulta falhar, a UF é estimada pela faixa numérica e o cálculo continua. CEP inexistente não gera frete.

### Área da loja (demonstração)

O link discreto **Área da loja**, no rodapé, abre `admin/`. É uma vitrine do painel para a conversa com Tay e Dulce. Não há senha, não há gravação e não há pedido real.

- A entrada é o botão **Entrar como demonstração**. Uma flag em `sessionStorage` libera `admin/painel.html`. Sem essa flag, o painel volta para a tela de entrada.
- Os cards de resumo leem o catálogo: peças somadas, alertas de estoque baixo (1 até `adminDemo.estoqueBaixoAte`, hoje 2) e as variações esgotadas. Vendas e pedidos da lista continuam números de exemplo, com nomes “Cliente exemplo”.
- As abas seguem o desenho do painel da Nuvemshop: **Produtos** (variações expansíveis, com SKU, preço e estoque), **Estoque** (uma linha por SKU, busca, filtro por categoria e por status, alerta quando o estoque é 2 ou menos), **Categorias** (contagem de produtos, inclusive subcategorias) e **Pedidos**.
- **Adicionar peça** e **Editar** só abrem um aviso: “Demonstração: nada é salvo”.

Na loja de verdade isso deixa de ser uma página à parte. Tay e Dulce cuidam de produto, estoque, categoria e pedido no admin da própria Nuvemshop. Esta área não substitui esse painel e não deve ser indexada.

### Catálogo no formato da Nuvemshop

A fonte da verdade é `data/catalogo.json`. `data/catalogo.js` só embute esse JSON para o navegador (o `file://` e o GitHub Pages não dependem de um fetch). Não há um segundo cadastro editável.

Cada produto traz identificador de URL, nome, descrição, categoria e subcategoria, tags, marca, SEO, imagens, “exibir na loja” e frete grátis. Os atributos de variação vêm na ordem Tamanho e depois Cor. Peça de tamanho único (acessório) tem só Cor. Cada variação tem SKU `DND-<TIPO>-<MODELO>-<COR>-<TAM>`, preço, estoque, peso e medidas de exemplo. O peso aparece na simulação de frete só como texto. O preço da tabela por região não muda.

Para regenerar o wrapper e a planilha: `node scripts/gerar-csv-nuvemshop.mjs`. O passo a passo da importação está em `nuvemshop/LEIAME.md`.

### WhatsApp — só atendimento

- Um botão flutuante, pelo aplicativo da Loja de Aplicativos (buscar “WhatsApp”). Número `5573981063659`. Texto de abertura: “Olá! Tenho uma dúvida sobre a Boutique Dendê.” Sem resumo de carrinho e sem número de pedido.
- O tema Tulum / Morelia já cobre Instagram, banners e newsletter. Não empilhar app de feed, de avaliações ou de popup antes da loja ter movimento.
- Não usar aplicativo de “compra pelo WhatsApp”. O pedido tem de nascer no checkout para existir no painel.

### Domínio

Quando a loja na Nuvemshop estiver aceita, em Configurações → Domínios, apontar o domínio que a boutique escolher. A Nuvemshop emite o HTTPS. Este protótipo não define domínio: a landing não publica um. Até lá, a loja pode ficar no endereço `*.lojavirtualnuvem.com.br` e a landing no GitHub Pages continua como está. Redirecionar uma para a outra é decisão de lançamento, não deste protótipo.

### Migração dos produtos por CSV

Não subir o catálogo de exemplo como se fosse o estoque da loja. O arquivo pronto para a conversa é `nuvemshop/produtos-importacao.csv`, gerado de `data/catalogo.json`.

Quando o catálogo real existir, trocar fotos, preços, estoque, pesos, medidas, SEO e marcas antes de importar. O caminho no painel e o que a central de ajuda confirma estão em `nuvemshop/LEIAME.md`. A importação em massa não está em todos os planos. Categorias precisam existir antes. A planilha não envia foto.

Ajuda oficial usada como base:

- [Planilha de carga em massa](https://atendimento.nuvemshop.com.br/pt_BR/importar-e-exportar-produtos/como-preencher-os-campos-da-planilha-de-carga-em-massa)
- [Entrega personalizada](https://atendimento.nuvemshop.com.br/pt_BR/frete-e-loja-fisica/como-configurar-um-frete-personalizado)
- [Loja de temas](https://www.nuvemshop.com.br/loja-layouts-nuvem)

## Publicar este protótipo

O branch `loja-prototipo` guarda o site inteiro. O passo a passo para o repositório `boutique-dende-loja` e para o GitHub Pages está no `README.md`.
