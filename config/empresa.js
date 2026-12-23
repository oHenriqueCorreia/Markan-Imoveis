/* =====================================================================
   DADOS DA EMPRESA: um lugar só para tudo o que aparece no site.
   Regra: só informação confirmada. Campo vazio ("") some do site sozinho.
   Depois de editar:  node ferramentas/build.mjs
   ===================================================================== */
export default {
  nome: 'Markan Imóveis',
  creci: 'CRECI-SC 9968J',

  // WhatsApp oficial: só números, com 55 + DDD. Usado em TODOS os botões de WhatsApp.
  whatsapp: '5548996930117',
  whatsappTexto: '(48) 99693-0117',
  mensagemWhatsapp: 'Olá! Acessei o site da Markan Imóveis e gostaria de receber mais informações sobre os imóveis disponíveis.',

  // Telefone para ligação (hoje é o mesmo número do WhatsApp)
  telefone: '+5548996930117',
  telefoneTexto: '(48) 99693-0117',

  email: 'markanimoveis@gmail.com',

  endereco: {
    rua: 'Av. Beira Mar',
    cidade: 'Balneário Gaivota',
    uf: 'SC',
    cep: '', // ainda não confirmado
    mapa: 'https://www.google.com/maps/search/?api=1&query=-29.163833%2C-49.580833',
    lat: -29.163833,
    lng: -49.580833
  },

  // Horário de atendimento: preencha quando a empresa confirmar.
  // Ex.: ['Segunda a sexta, 8h às 18h', 'Sábado, 9h às 12h']. Vazio = não aparece.
  horario: [],

  redes: {
    instagram: 'https://www.instagram.com/markanimoveis/',
    facebook: 'https://www.facebook.com/markanimoveis'
  },

  // Link do Perfil da Empresa no Google (avaliações). Vazio = não aparece.
  perfilGoogle: '',

  // Site oficial com todos os anúncios (os cards levam até lá quando o JavaScript não carrega)
  siteOficial: 'https://markanimoveis.com.br/'
};
