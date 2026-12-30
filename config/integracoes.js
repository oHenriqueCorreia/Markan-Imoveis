/* =====================================================================
   RASTREAMENTO E RECEBIMENTO DE LEADS
   Nenhum ID fictício: deixe "" até ter o identificador real.
   Depois de editar:  node ferramentas/build.mjs
   ===================================================================== */
export default {
  // Endereço público do site, terminando sem barra. Usado em canonical, sitemap e Open Graph.
  BASE_URL: 'https://markan-imoveis.vercel.app',

  // Google Tag Manager (ex.: "GTM-XXXXXXX"). Se preenchido, o GTM assume o GA4 e o Google Ads
  // e o site só envia eventos para o dataLayer. Configure as tags no próprio GTM.
  GTM_ID: 'GTM-WFGLF5W8',

  // GA4 direto (usado só quando GTM_ID está vazio). ID real da propriedade da Markan.
  GA4_ID: 'G-TV3VL84P4D',

  // Google Ads direto (usado só quando GTM_ID está vazio). Ex.: "AW-123456789" e os rótulos das conversões.
  ADS_ID: '',
  ADS_LABEL_LEAD: '',      // conversão "Formulário enviado" (disparada só após envio confirmado)
  ADS_LABEL_WHATSAPP: '',  // conversão "Clique no WhatsApp" (opcional)

  // Recebimento do formulário (CRM, planilha, Make/Zapier, n8n...).
  // Recebe um POST com JSON (Content-Type: text/plain, sem preflight de CORS).
  // Pronto para usar: ferramentas/google-apps-script-leads.gs (grava numa planilha Google).
  // Vazio = o formulário leva o visitante ao WhatsApp com os dados preenchidos
  // (nesse caso o evento generate_lead NÃO é disparado, porque não há confirmação de envio).
  LEAD_ENDPOINT: '',

  // Pede consentimento antes de cookies de análise/anúncios (Consent Mode v2).
  PEDIR_CONSENTIMENTO: true
};
