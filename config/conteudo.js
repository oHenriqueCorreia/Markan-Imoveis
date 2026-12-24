/* =====================================================================
   TEXTOS, CATEGORIAS, REGIÕES E IMÓVEIS EM DESTAQUE
   Regras: nada inventado (sem números, prêmios ou depoimentos que não existam),
   sem emojis, sem Lorem Ipsum. Depois de editar:  node ferramentas/build.mjs
   ===================================================================== */
export default {
  // {min} = menor valor de terreno anunciado; {entrada} = menor entrada citada nos anúncios (calculados no build)
  seo: {
    titulo: 'Terrenos em Balneário Gaivota a partir de {min} | Markan Imóveis',
    descricao: 'Terrenos no litoral sul de SC a partir de {min}, com parcelamento direto e entrada baixa. Casas e apartamentos perto do mar em Balneário Gaivota.'
  },

  hero: {
    // O título troca sozinho entre estas frases. A 1ª é a que o Google lê.
    titulos: [
      'Terrenos no litoral a partir de {min}',
      'Parcelamento direto, sem precisar de banco',
      'Entrada baixa, a partir de {entrada}',
      'Terrenos perto do mar em Balneário Gaivota',
      'Oportunidades abaixo do valor de mercado',
      'Casas e apartamentos para desfrutar o litoral'
    ],
    subtitulo: 'Terrenos, casas e apartamentos em Balneário Gaivota e região. Converse com um corretor e agende sua visita.',
    video: 'orla-gaivota', // public/video/ (feito por ferramentas/videos.mjs)
    alt: 'Orla de Balneário Gaivota vista do alto, com o mar, as dunas e a avenida Beira Mar',
    botao: 'Ver imóveis em destaque',
    destino: '#destaques',
    botaoSecundario: 'Falar no WhatsApp'
  },

  // Títulos curtos para os cards (o resto usa o título do anúncio, ajustado automaticamente).
  titulos: {
    762: 'Casa de alto padrão de esquina',
    760: 'Duas cabanas com piscina a 50 m do mar',
    127: 'Casa com 3 suítes a 400 m do mar',
    716: 'Geminado novo na Village Dunas Norte',
    742: 'Casa no Turimar, perto da Beira Mar',
    149: 'Terreno na beira-mar',
    376: 'Terreno de esquina a 50 m do mar',
    745: 'Terrenos a 150 m do mar',
    275: 'Terreno a 50 m do mar',
    703: 'Casa clássica na região central',
    753: 'Casa de alto padrão na Praia do Pescador',
    764: 'Casa nova no Bella Torres',
    222: 'Terrenos na Av. Beira Mar',
    765: 'Sobrado de alto padrão no Turimar',
    766: 'Sobrado de alto padrão no Turimar',
    744: 'Casa seminova mobiliada no centro',
    748: 'Terreno no Sumaré 2, a 350 m do mar',
    747: 'Dois terrenos de esquina na Av. Interpraias',
    721: 'Casa em construção na Village Dunas',
    564: 'Casa com 110 m² na Lagoa de Fora',
    459: 'Casa a 130 m da praia',
    406: 'Casa a 500 m do mar no Areias Claras',
    757: 'Casa a 100 m do mar no Jardim Ultramar',
    534: 'Casa a 300 m do mar em Lagoinhas',
    756: 'Casa nova no Jardim Ultramar',
    758: 'Casa no Jardim Ultramar',
    761: 'Geminado na Village Dunas',
    763: 'Casa de 3 quartos no Turimar',
    144: 'Casa no Turimar',
    754: 'Casa no centro',
    767: 'Terreno na praia Sulmar',
    771: 'Terreno perto da Av. Interpraias',
    369: 'Terreno no Areias Claras',
    370: 'Terreno no Areias Claras'
  },

  // Chamadas de venda (pedido da Markan). {n} e {entrada} vêm dos anúncios no build.
  ofertas: {
    titulo: 'Oportunidades no litoral sul de SC',
    itens: [
      { icone: 'ondas', titulo: 'Perto do mar', texto: '{nTerrenosMar} terrenos a até 500 m da praia, segundo o anúncio.', link: '/terrenos/', botao: 'Ver terrenos' },
      { icone: 'calendario', titulo: 'Parcelamento direto', texto: 'Sem financiamento bancário e com entrada baixa, em {nParcelados} terrenos.', link: '/terrenos-parcelados/', botao: 'Ver parcelados' },
      { icone: 'etiqueta', titulo: 'Abaixo do mercado', texto: 'Pergunte ao corretor quais são as oportunidades do momento.', whatsapp: 'Olá! Acessei o site da Markan Imóveis e quero conhecer as oportunidades abaixo do valor de mercado.', botao: 'Perguntar no WhatsApp' },
      { icone: 'casa', titulo: 'Casas e apartamentos', texto: 'Para quem quer desfrutar o melhor do litoral.', link: '/casas/', botao: 'Ver casas' }
    ]
  },

  // Vitrine da página inicial: escolhidos a dedo pela foto, sem valor (o valor fica para a conversa).
  // Imóvel vendido sai sozinho; o build avisa para escolher outro.
  destaques: {
    titulo: 'Terrenos e casas em destaque',
    texto: 'Gostou de algum? Chame a gente e receba o valor, mais fotos e as condições.',
    ids: [760, 222, 127, 149, 762, 376, 716, 745, 742, 275],
    botoes: [['Ver os {nTerrenos} terrenos', '/terrenos/'], ['Ver as {nCasas} casas', '/casas/']]
  },
  // Faixa dourada depois dos destaques
  faixa: {
    titulo: 'Conte o que você procura e a gente encontra',
    texto: 'Terreno, casa ou apartamento: fale direto com um corretor da Markan.',
    botao: 'Falar no WhatsApp',
    mensagem: 'Olá! Acessei o site da Markan Imóveis e quero ajuda para encontrar um imóvel no litoral.'
  },

  regioesSecao: {
    titulo: 'Conheça as regiões',
    texto: 'Três praias vizinhas no extremo sul de Santa Catarina.'
  },

  // ativo: false = ainda não confirmada pela empresa (não aparece no site).
  regioes: [
    { slug: 'balneario-gaivota', cidade: 'Balneário Gaivota', ativo: true, foto: 'litoral:beira-mar-balneario-gaivota', alt: 'Avenida Beira Mar, calçadão e dunas de Balneário Gaivota, com o mar ao fundo',
      texto: 'Onde fica a sede da Markan. Passarelas de madeira sobre as dunas, lagoas e uma beira-mar tranquila.' },
    { slug: 'passo-de-torres', cidade: 'Passo de Torres', ativo: true, painel: 'litoral:mar-e-casas-passo-de-torres', foco: '90% 50%', foto: 'imovel:764-4184', alt: 'Vista aérea de casas novas no bairro Bella Torres, em Passo de Torres',
      texto: 'Na divisa com o Rio Grande do Sul, ao lado de Torres. Mar aberto e bairros como o Bella Torres e o Sumaré.' },
    { slug: 'balneario-arroio-do-silva', cidade: 'Balneário Arroio do Silva', ativo: true, foto: 'imovel:275-2320', alt: 'Vista aérea de terreno em Balneário Arroio do Silva com o mar ao fundo',
      texto: 'Praia vizinha de Balneário Gaivota, com terrenos e casas perto do mar.' },
    { slug: 'ararangua', cidade: 'Araranguá', ativo: false },
    { slug: 'sombrio', cidade: 'Sombrio', ativo: false },
    { slug: 'torres', cidade: 'Torres', ativo: false }
  ],

  // Perguntas frequentes (respostas vindas da landing anterior da Markan). Viram dados estruturados FAQPage.
  faq: {
    titulo: 'Perguntas frequentes',
    itens: [
      ['Dá para parcelar o terreno sem banco?', 'Sim, em parte dos lotes o parcelamento é direto, sem financiamento bancário. Entrada, prazo e parcela mudam conforme o lote. Diga quanto quer investir e o corretor mostra as opções.'],
      ['Dá para financiar a casa?', 'Depende do imóvel e da análise do banco. Diga qual casa interessou e o corretor informa as condições.'],
      ['Moro em outra cidade. Como faço?', 'A Markan é especialista em negociação imobiliária online. Muitas pessoas, do Brasil e de fora do país, compram seu imóvel na praia sem precisar vir até aqui. Você recebe fotos e localização pelo WhatsApp e, se preferir conhecer antes, agenda uma visita.'],
      ['Quero vender meu imóvel. A Markan ajuda?', 'Sim. A Markan trabalha com compra e venda e também faz avaliação de imóveis. Chame no WhatsApp e conte o que você tem.']
    ]
  },

  sobre: {
    titulo: 'Sobre a Markan',
    paragrafos: [
      'Fundada por Samuel Possamai e Jedson Lúcio, a Markan atua no litoral sul catarinense, especialmente em Balneário Gaivota. Compra, venda e avaliação de imóveis com atendimento próximo e transparente, da primeira visita à escritura.',
      'A sede fica na Av. Beira Mar, em Balneário Gaivota: passe para conversar com a equipe e saia com a visita marcada.'
    ],
    botao: 'Conversar com a equipe'
  },

  depoimentos: {
    titulo: 'Quem já encontrou seu endereço com a Markan'
  },

  formulario: {
    titulo: 'Receba opções no seu WhatsApp',
    texto: 'Conte o que procura. Um corretor da Markan responde com as opções que combinam com você.',
    botao: 'Receber opções',
    foto: 'litoral:mar-e-dunas-passo-de-torres',
    tipos: ['Casa', 'Apartamento', 'Terreno', 'Imóvel de alto padrão', 'Lançamento', 'Ainda não sei'],
    cidades: ['Balneário Gaivota', 'Passo de Torres', 'Balneário Arroio do Silva', 'Outra cidade do litoral', 'Ainda não sei'],
    faixas: ['Até R$ 300 mil', 'De R$ 300 mil a R$ 600 mil', 'De R$ 600 mil a R$ 1 milhão', 'Acima de R$ 1 milhão'],
    // Sem LEAD_ENDPOINT, o pedido só chega quando a pessoa toca em enviar no WhatsApp
    whatsTitulo: 'Falta só enviar no WhatsApp.',
    whatsTexto: 'Seu pedido já está escrito na conversa com a Markan. Toque em enviar e o atendimento continua por lá. Se o WhatsApp não abriu, use o botão abaixo.',
    sucessoTitulo: 'Recebemos seu pedido.',
    sucessoTexto: 'Um corretor da Markan vai chamar você no WhatsApp com as opções que combinam com o seu perfil. Se preferir, comece a conversa agora.'
  },

  // Páginas para campanhas segmentadas no Google Ads
  paginas: {
    'imoveis-no-litoral': {
      filtro: 'todos',
      titulo: 'Imóveis no litoral sul de Santa Catarina',
      seoTitulo: 'Imóveis no litoral sul de SC | Markan Imóveis',
      descricao: 'Casas, sobrados e terrenos à venda em Balneário Gaivota, Passo de Torres e Balneário Arroio do Silva, com valores do anúncio oficial.',
      sub: 'Casas, sobrados e terrenos à venda em Balneário Gaivota, Passo de Torres e Balneário Arroio do Silva.',
      foto: 'litoral:mar-e-dunas-passo-de-torres', tipoForm: ''
    },
    casas: {
      filtro: 'casas',
      titulo: 'Casas à venda no litoral sul de SC',
      seoTitulo: 'Casas à venda no litoral sul de SC | Markan Imóveis',
      descricao: 'Casas, sobrados e geminados à venda em Balneário Gaivota, Passo de Torres e Balneário Arroio do Silva. Fotos, medidas e valores reais.',
      sub: 'Casas, sobrados e geminados para morar, veranear ou investir, perto do mar e no centro das praias.',
      foto: 'imovel:721-3919', tipoForm: 'Casa'
    },
    apartamentos: {
      filtro: 'apartamentos',
      titulo: 'Apartamentos no litoral sul de SC',
      seoTitulo: 'Apartamentos no litoral sul de SC | Markan Imóveis',
      descricao: 'Procura apartamento em Balneário Gaivota, Passo de Torres ou região? Conte o que precisa e um corretor da Markan busca as opções para você.',
      sub: 'Conte quantos quartos, a cidade e quanto quer investir. Um corretor da Markan busca as opções para você.',
      vazio: 'No momento não há apartamentos anunciados no site. A Markan busca opções sob consulta: deixe seus dados ou chame no WhatsApp.',
      foto: 'litoral:mar-e-casas-passo-de-torres', tipoForm: 'Apartamento'
    },
    terrenos: {
      filtro: 'terrenos',
      titulo: 'Terrenos à venda no litoral sul de SC',
      seoTitulo: 'Terrenos à venda no litoral sul de SC | Markan Imóveis',
      descricao: 'Terrenos em Balneário Gaivota, Passo de Torres e Balneário Arroio do Silva, alguns com parcelamento. Medidas, distância do mar e valores do anúncio.',
      sub: 'Para construir do seu jeito e no seu tempo. Parte dos lotes aceita parcelamento.',
      foto: 'imovel:222-1107', tipoForm: 'Terreno'
    },
    'terrenos-parcelados': {
      filtro: 'parcelados',
      titulo: 'Terrenos parcelados no litoral sul de SC',
      seoTitulo: 'Terrenos parcelados em Balneário Gaivota, sem banco | Markan Imóveis',
      descricao: 'Terrenos com parcelamento direto e entrada baixa em Balneário Gaivota e região, sem financiamento bancário. Valores e condições do anúncio.',
      sub: 'Parcelamento direto, sem banco, com entrada baixa. Condições de cada lote conforme o anúncio.',
      foto: 'imovel:222-1107', tipoForm: 'Terreno'
    },
    'imoveis-frente-mar': {
      filtro: 'pertoDoMar',
      titulo: 'Imóveis perto do mar',
      seoTitulo: 'Imóveis perto do mar no litoral sul de SC | Markan Imóveis',
      descricao: 'Casas e terrenos a poucos metros da praia em Balneário Gaivota e Balneário Arroio do Silva. Distância do mar conforme o anúncio.',
      sub: 'Casas e terrenos a até 300 metros da praia ou na Av. Beira Mar. A distância exibida é a informada em cada anúncio.',
      foto: 'imovel:760-4118', tipoForm: ''
    },
    'imoveis-alto-padrao': {
      filtro: 'altoPadrao',
      titulo: 'Imóveis de alto padrão no litoral sul de SC',
      seoTitulo: 'Imóveis de alto padrão no litoral sul de SC | Markan Imóveis',
      descricao: 'Casas e sobrados de alto padrão em Balneário Gaivota, Passo de Torres e Balneário Arroio do Silva.',
      sub: 'Casas e sobrados com acabamento superior, perto do mar e nas regiões centrais das praias.',
      foto: 'imovel:762-4151', tipoForm: 'Imóvel de alto padrão'
    }
  }
};
