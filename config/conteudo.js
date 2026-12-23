/* =====================================================================
   TEXTOS, CATEGORIAS, REGIÕES E IMÓVEIS EM DESTAQUE
   Regras: nada inventado (sem números, prêmios ou depoimentos que não existam),
   sem emojis, sem Lorem Ipsum. Depois de editar:  node ferramentas/build.mjs
   ===================================================================== */
export default {
  seo: {
    titulo: 'Markan Imóveis | Casas e terrenos no litoral sul de SC',
    descricao: 'Casas, terrenos e imóveis de alto padrão em Balneário Gaivota, Passo de Torres e Balneário Arroio do Silva. Fale com um corretor da Markan Imóveis.'
  },

  hero: {
    titulo: 'Seu próximo endereço está no litoral.',
    subtitulo: 'Encontre casas, apartamentos e terrenos selecionados para quem deseja morar, veranear ou investir no litoral de Santa Catarina.',
    botao: 'Encontrar meu imóvel',
    botaoSecundario: 'Falar com um especialista',
    formTitulo: 'Receba opções selecionadas',
    formTexto: 'Um corretor responde pelo WhatsApp.'
  },

  // Imóveis em destaque na página inicial: IDs do anúncio (número no começo do link do site oficial).
  destaques: [762, 760, 703, 753, 764, 222],

  // Títulos curtos para os cards (o resto usa o título do anúncio, ajustado automaticamente).
  titulos: {
    762: 'Casa de alto padrão de esquina',
    760: 'Cabana a 50 m do mar',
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

  categorias: {
    titulo: 'Encontre o imóvel que combina com você',
    texto: 'Escolha por onde começar. Onde ainda não há anúncio publicado, um corretor busca a opção para você.',
    itens: [
      // filtro: usado para contar e listar os imóveis. pagina: para onde o card leva.
      { chave: 'casas', nome: 'Casas', foto: 'imovel:721-3919', alt: 'Casa contemporânea com fachada em concreto e madeira', pagina: '/casas/' },
      { chave: 'apartamentos', nome: 'Apartamentos', foto: 'litoral:mar-e-casas-passo-de-torres', alt: 'Vista aérea do litoral sul catarinense com o mar ao fundo', pagina: '/apartamentos/' },
      { chave: 'terrenos', nome: 'Terrenos', foto: 'imovel:222-1107', alt: 'Vista aérea de terreno demarcado próximo ao mar', pagina: '/terrenos/' },
      { chave: 'altoPadrao', nome: 'Imóveis de alto padrão', foto: 'imovel:762-4151', alt: 'Cozinha planejada integrada à sala de jantar em casa de alto padrão', pagina: '/imoveis-alto-padrao/' },
      { chave: 'lancamentos', nome: 'Lançamentos imobiliários', foto: 'litoral:mar-e-dunas-passo-de-torres', alt: 'Mar e dunas vistos do alto no litoral sul catarinense', whatsapp: 'Olá! Acessei o site da Markan Imóveis e gostaria de saber sobre lançamentos imobiliários no litoral.' },
      { chave: 'pertoDoMar', nome: 'Imóveis próximos ao mar', foto: 'imovel:760-4118', alt: 'Cabana em estilo A com piscina, a 50 metros do mar', pagina: '/imoveis-frente-mar/' }
    ]
  },

  destaquesSecao: {
    titulo: 'Oportunidades selecionadas para você',
    texto: 'Imóveis publicados pela Markan, com valores e medidas do anúncio oficial.',
    botao: 'Ver todos os imóveis',
    apoio: 'Não encontrou o que procura? Conte o que precisa e um corretor busca opções para você.'
  },

  estilo: {
    titulo: 'Mais do que um imóvel. Um novo estilo de vida.',
    texto: 'Descubra a tranquilidade de viver perto do mar, encontrar novos caminhos e aproveitar tudo o que o litoral de Santa Catarina tem para oferecer.',
    botao: 'Descubra seu próximo endereço'
  },

  regioesSecao: {
    titulo: 'Onde a Markan atua',
    texto: 'Cidades vizinhas no extremo sul catarinense, na divisa com o Rio Grande do Sul.'
  },

  // ativo: false = ainda não confirmada pela empresa (não aparece no site).
  regioes: [
    { slug: 'balneario-gaivota', cidade: 'Balneário Gaivota', ativo: true, foto: 'litoral:beira-mar-balneario-gaivota', alt: 'Avenida Beira Mar, calçadão e dunas de Balneário Gaivota, com o mar ao fundo',
      texto: 'Onde fica a sede da Markan. Passarelas de madeira sobre as dunas, lagoas e uma beira-mar tranquila.' },
    { slug: 'passo-de-torres', cidade: 'Passo de Torres', ativo: true, foto: 'imovel:764-4184', alt: 'Vista aérea de casas novas no bairro Bella Torres, em Passo de Torres',
      texto: 'Na divisa com o Rio Grande do Sul, ao lado de Torres. Mar aberto e bairros como o Bella Torres e o Sumaré.' },
    { slug: 'balneario-arroio-do-silva', cidade: 'Balneário Arroio do Silva', ativo: true, foto: 'imovel:275-2320', alt: 'Vista aérea de terreno em Balneário Arroio do Silva com o mar ao fundo',
      texto: 'Praia vizinha de Balneário Gaivota, com terrenos e casas perto do mar.' },
    { slug: 'ararangua', cidade: 'Araranguá', ativo: false },
    { slug: 'sombrio', cidade: 'Sombrio', ativo: false },
    { slug: 'torres', cidade: 'Torres', ativo: false }
  ],

  diferenciais: {
    titulo: 'Uma imobiliária que entende o que você procura',
    itens: [
      ['mapa', 'Conhecimento do mercado regional', 'Sede na Av. Beira Mar e atuação diária em Balneário Gaivota, Passo de Torres e Arroio do Silva.'],
      ['conversa', 'Atendimento personalizado', 'Você conta o que procura e o corretor separa só as opções que fazem sentido para você.'],
      ['lupa', 'Curadoria de imóveis', 'Seleção feita por quem visita os imóveis e conhece cada bairro e cada rua.'],
      ['aperto', 'Acompanhamento da negociação', 'Corretor ao seu lado da primeira visita ao fechamento, também pelo WhatsApp.'],
      ['documento', 'Orientação na compra', 'Matrícula conferida e contrato por escrito antes de qualquer assinatura.'],
      ['balanca', 'Transparência no atendimento', 'Valor à vista e total a prazo lado a lado, para você comparar e escolher.']
    ]
  },

  // Etapas reais do atendimento (mesmo conteúdo da landing anterior, aprovada pela Markan)
  passos: {
    titulo: 'Do primeiro contato à assinatura',
    texto: 'Um atendimento simples, com cada etapa combinada por escrito.',
    itens: [
      ['Conte o que procura', 'Pelo formulário ou direto no WhatsApp: tipo de imóvel, cidade e quanto quer investir.'],
      ['Receba opções', 'Fotos, medidas e localização dos imóveis que combinam com o seu perfil.'],
      ['Visite com o corretor', 'Veja a rua, o imóvel e o caminho até o mar pessoalmente.'],
      ['Feche com segurança', 'Matrícula conferida e contrato claro antes de qualquer assinatura.']
    ],
    botao: 'Começar pelo WhatsApp'
  },

  // Perguntas frequentes (respostas vindas da landing anterior da Markan). Viram dados estruturados FAQPage.
  faq: {
    titulo: 'Perguntas frequentes',
    itens: [
      ['Dá para parcelar o terreno?', 'Sim, em parte dos lotes. Entrada, prazo e parcela mudam conforme o lote. Diga quanto quer investir e o corretor mostra as opções.'],
      ['Dá para financiar a casa?', 'Depende do imóvel e da análise do banco. Diga qual casa interessou e o corretor informa as condições.'],
      ['Por que o total a prazo é maior que o valor à vista?', 'Porque o parcelamento tem custo. Por isso mostramos os dois valores: você compara e escolhe.'],
      ['Moro em outra cidade. Como faço?', 'Você recebe fotos e localização pelo WhatsApp e agenda a visita para quando vier à praia.'],
      ['Os valores do site estão atualizados?', 'São os valores do anúncio oficial da Markan. Antes de qualquer proposta, o corretor confirma valor e disponibilidade.'],
      ['Quero vender meu imóvel. A Markan ajuda?', 'Sim. A Markan trabalha com compra e venda e também faz avaliação de imóveis. Chame no WhatsApp e conte o que você tem.']
    ]
  },

  sobre: {
    titulo: 'Conectamos pessoas aos lugares onde desejam viver.',
    paragrafos: [
      'A Markan Imóveis foi fundada por Samuel Possamai e Jedson Lúcio. Samuel traz mais de vinte anos de experiência em vendas; Jedson atua há mais de cinco anos exclusivamente no mercado imobiliário do litoral sul catarinense, especialmente em Balneário Gaivota e arredores.',
      'A ideia sempre foi oferecer mais do que a intermediação: fazer da compra, da venda e da locação uma experiência acolhedora, segura e transparente, construindo relações que continuam depois da assinatura.',
      'Transparência, integridade e dedicação guiam cada atendimento. A sede fica na Av. Beira Mar, em Balneário Gaivota: você pode passar, conversar com a equipe e sair com a visita marcada.'
    ],
    foto: 'litoral:sede-markan-imoveis',
    alt: 'Sede da Markan Imóveis, prédio com fachada de vidro na Av. Beira Mar',
    legenda: 'Sede da Markan, Av. Beira Mar, Balneário Gaivota',
    botao: 'Conversar com a equipe'
  },

  depoimentos: {
    titulo: 'Quem já encontrou seu endereço com a Markan'
  },

  formulario: {
    titulo: 'Vamos encontrar o imóvel ideal para você?',
    texto: 'Conte o que você procura e receba oportunidades selecionadas de acordo com o seu perfil.',
    botao: 'Quero receber oportunidades',
    tipos: ['Casa', 'Apartamento', 'Terreno', 'Imóvel de alto padrão', 'Lançamento', 'Ainda não sei'],
    cidades: ['Balneário Gaivota', 'Passo de Torres', 'Balneário Arroio do Silva', 'Outra cidade do litoral', 'Ainda não sei'],
    faixas: ['Até R$ 300 mil', 'De R$ 300 mil a R$ 600 mil', 'De R$ 600 mil a R$ 1 milhão', 'Acima de R$ 1 milhão'],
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
