# Landing page Markan Imóveis

Site estático (HTML/CSS/JS puros) gerado por um script Node sem dependências. Publica a pasta `site/`.

## Comandos (Node 18+ e ffmpeg no PATH)

| O que | Comando |
|---|---|
| Atualizar imóveis a partir do site oficial | `node ferramentas/importar-imoveis.mjs` |
| Gerar as fotos WebP | `node ferramentas/imagens.mjs` |
| Montar o vídeo do topo (computador e celular) | `node ferramentas/videos.mjs` |
| Gerar o site | `node ferramentas/build.mjs` |
| Ver no navegador | `node ferramentas/servidor.mjs` → http://localhost:8080 (`PORT=8093` muda a porta) |

Fluxo para atualizar os imóveis: importar → imagens → build → publicar. O importador percorre todas as páginas da lista do site oficial (/imoveis/2/, /imoveis/3/...).

## Página inicial (enxuta, foco em terrenos)

Visual: topo em vídeo, seções claras, fonte única (Manrope), azul-mar `#0B4A6F` e dourado da marca `#B38F15`. Variáveis no topo de `src/estilo.css`. Logo para fundo claro: `public/img/marca/logo-markan-escuro-*.webp`.

Ordem: topo em vídeo com título que troca de frase → 4 cards de chamadas → terrenos e casas em destaque (carrossel) → faixa dourada de contato → regiões (3 painéis) → sede com mapa → perguntas → formulário (só um, no fim) → rodapé.

Cores: azul-mar = navegar e ver; dourado (`--ouro`, `#B38F15`) = falar com a Markan (WhatsApp, visita, formulário).

- **Título do topo**: frases em `hero.titulos` de `config/conteudo.js`, trocam a cada 4,2 s. A 1ª é a que o Google lê. O botão de pausa do vídeo também para o título; com "reduzir movimento" fica só a 1ª.

- **Números das chamadas** (`{min}`, `{entrada}`, `{nTerrenos}`, `{nTerrenosMar}`, `{nParcelados}`, `{nCasas}`): calculados dos anúncios a cada build. Nada fixo: se o terreno mais barato for vendido, o valor do título muda sozinho. A entrada é lida do texto do anúncio ("Entrada: R$ ...").
- **Cabeçalho**: só o logotipo e o botão "Falar com corretor" (WhatsApp). Os links para as outras páginas ficam no rodapé e nos cards.
- **WhatsApp fixo**: ícone verde no canto, em todas as páginas. Sai da frente só enquanto a pessoa digita no celular.
- **Carrossel**: anda sozinho em loop infinito (o script põe uma cópia da fila antes e outra depois). Para com o mouse em cima, com a ficha aberta, com foco do teclado e no botão de pausa; no celular dá para arrastar e ele volta a andar.
- **Velocidade**: vídeo do topo começa depois da página carregada; mapa do Google só carrega ao se aproximar.
- **Destaques**: escolhidos a dedo em `destaques.ids` (as fotos mais bonitas, casas e terrenos alternados). Sem valor no card nem na ficha aberta pela página inicial; as páginas de lista continuam mostrando o valor. Se um for vendido, sai sozinho e o build avisa.
- **Medidas**: o site oficial perde a vírgula de alguns lotes (12,5 × 25 m chega como 3125 m²); `corrigirMedidas` em `ferramentas/build.mjs` conserta.
- **Regiões**: fotos e textos em `regioes` de `config/conteudo.js` (`painel` = foto só da página inicial, `foco` = parte da foto que aparece). No computador o painel abre ao passar o mouse.

## Onde editar

- **`config/empresa.js`**: WhatsApp (um número só para o site inteiro), mensagem inicial, telefone, e-mail, endereço, CRECI, redes, horário e link do Perfil da Empresa no Google. Campo vazio some do site.
- **`config/integracoes.js`**: endereço do site (`BASE_URL`), GTM, GA4, Google Ads e `LEAD_ENDPOINT` (CRM).
- **`config/conteudo.js`**: textos, títulos curtos, cards de chamada, regiões (`ativo: false` esconde) e páginas de campanha.
- **`dados/depoimentos.json`**: só avaliações reais/autorizadas. Lista vazia esconde a seção.
- **Visual**: `src/estilo.css`. **HTML**: `src/componentes.mjs`. **Comportamento**: `src/app.js`.

Imóveis: vêm de `dados/imoveis.json`, importado de markanimoveis.com.br (título, valor, quartos, banheiros, vagas, áreas, bairro, distância do mar quando o anúncio informa, fotos). Imóvel vendido some na próxima importação.

## Vídeos

O vídeo do topo (`public/video/orla-gaivota*.mp4`) é montado com imagens de drone da própria Markan, tiradas dos vídeos originais em `D:/MEU SERVIDOR/FERRAMENTAS IA/Tratamentos de Audio/01 - Originais`. Para trocar as cenas, ajuste a lista em `ferramentas/videos.mjs` e rode `videos`, `imagens` e `build`. Os vídeos antigos de banco (`topo-litoral*`, `estilo-de-vida*`, créditos em `fontes/videos/CREDITOS.md`) não são mais usados.

## Páginas

`/` · `/imoveis-no-litoral/` · `/casas/` · `/apartamentos/` · `/terrenos/` · `/terrenos-parcelados/` · `/imoveis-frente-mar/` · `/imoveis-alto-padrao/` · `/regioes/<cidade>/` · `/politica-de-privacidade/`

**Páginas tipo x cidade (geradas sozinhas):** `/casas-em-balneario-gaivota/`, `/terrenos-em-balneario-gaivota/`, `/casas-em-passo-de-torres/`, `/terrenos-em-passo-de-torres/`, `/casas-em-balneario-arroio-do-silva/`, `/terrenos-em-balneario-arroio-do-silva/`. Só existe página onde há imóvel anunciado; o texto (quantidade, faixa de valores, bairros, distância do mar, parcelamento) é calculado dos anúncios a cada build. Todas se ligam entre si (trilha de navegação, bloco de buscas por cidade, cards de região e rodapé).

### Qual página usar em cada grupo de anúncios

| Grupo de anúncios (Google Ads) | URL final |
|---|---|
| terreno balneário gaivota | /terrenos-em-balneario-gaivota/ |
| casa balneário gaivota / casa na praia gaivota | /casas-em-balneario-gaivota/ |
| imóveis passo de torres | /regioes/passo-de-torres/ |
| terreno na praia sc / lote litoral sul / terreno barato | /terrenos/ |
| terreno parcelado / sem banco / entrada baixa | /terrenos-parcelados/ |
| casa perto do mar / frente mar | /imoveis-frente-mar/ |
| casa alto padrão litoral sc | /imoveis-alto-padrao/ |
| imobiliária balneário gaivota (marca/institucional) | / |

Parâmetros `?tipo=` e `?cidade=` filtram a lista e já preenchem o formulário.

Links úteis para anúncios:
- Lista filtrada: `/imoveis-no-litoral/?tipo=Terrenos&cidade=Passo de Torres`
- Abrir um imóvel direto: `/casas/#imovel-762` (o número é o ID do anúncio)

## Leads (formulário)

1. Crie a planilha e o Apps Script com `ferramentas/google-apps-script-leads.gs` (instruções no topo do arquivo) ou use a URL de webhook do CRM.
2. Cole a URL em `LEAD_ENDPOINT` e rode o build.

O site envia um POST (`Content-Type: text/plain`, corpo JSON) com: nome, whatsapp (+55…), tipo, cidade, faixa, posicao, pagina, titulo_pagina, enviado_em, entrada, referencia, utm_*, gclid, gbraid, wbraid, consentimento_cookies. Resposta 2xx = recebido; `{"ok": false}` = recusado.

**Sem `LEAD_ENDPOINT`**, o formulário abre o WhatsApp com os dados preenchidos e **não dispara `generate_lead`** (não há confirmação de envio). Para medir conversão de formulário no Google Ads, configure o endpoint.

Antispam: campo-isca invisível, bloqueio de envio em menos de 2,5 s após abrir a página e intervalo mínimo de 20 s entre envios. O Apps Script valida de novo no servidor.

Teste local: aponte `LEAD_ENDPOINT` para `http://localhost:8080/__lead-teste`; o lead aparece no terminal do servidor.

## Rastreamento

Eventos enviados ao `dataLayer` (e ao GA4 direto, se não houver GTM):

| Evento | Quando |
|---|---|
| `whatsapp_click` | qualquer botão de WhatsApp (`posicao`: hero, cabecalho, barra_celular, card_imovel, ficha_imovel, ficha_agendar_visita, lista_imoveis, faq, contato, rodape…) |
| `phone_click` | clique no telefone |
| `form_start` | primeira interação com um formulário |
| `form_submit` | envio válido (`metodo`: formulario ou whatsapp) |
| `generate_lead` | **só depois** da resposta de sucesso do `LEAD_ENDPOINT` |
| `property_click` | clique em “Conhecer imóvel” |
| `property_view` | ficha do imóvel aberta |
| `cta_formulario` | botões “Receber opções” (barra do celular, cartão na lista) |
| `categoria_click`, `regiao_click`, `filtro_imoveis` | navegação |

Parâmetros: `posicao`, `pagina`, `imovel_id`, `imovel_nome`, `cidade`, `valor`, `tipo_imovel`, `faixa_valor`. Registre os que for usar como dimensões personalizadas no GA4.

Consent Mode v2: tudo começa negado; o aviso de cookies aparece quando a pessoa rola a página. UTMs, GCLID, GBRAID e WBRAID da URL sempre vão junto com o lead daquela visita; só ficam guardados no navegador (90 dias) se a pessoa aceitar.

**GTM**: com `GTM_ID` preenchido, o site não carrega o gtag; crie no GTM as tags de GA4 e de conversão do Ads usando os eventos acima como acionadores.

## Publicar (Vercel)

Projeto Vercel **markan-imoveis**, ligado ao GitHub **oHenriqueCorreia/Markan-Imoveis** (branch main). Cada `git push` publica sozinho: a Vercel roda `node ferramentas/build.mjs` e serve a pasta `site/`. No ar: https://markan-imoveis.vercel.app. Deploy manual, se precisar: `vercel deploy --prod` (o `.vercelignore` evita enviar os originais pesados). Para domínio próprio: adicione na Vercel e troque `BASE_URL`.

## Pendências de informação (não inventadas: confirmar com a Markan)

- Horário de atendimento, CEP e número da sede.
- Link do Perfil da Empresa no Google e avaliações autorizadas.
- Confirmar se a Markan atua em Araranguá, Sombrio e Torres (hoje `ativo: false`).
- GTM instalado (`GTM-WFGLF5W8`): criar nele as tags do GA4 (`G-TV3VL84P4D`) e do Google Ads. Falta também a URL do CRM.
- Revisar a política de privacidade (`src/politica.mjs`).
- Filmagem própria de drone de Balneário Gaivota / Passo de Torres (o Instagram da Markan não pôde ser acessado sem login).
- Domínio próprio (hoje no ar em https://markan-imoveis.vercel.app; ao trocar, ajuste BASE_URL).
