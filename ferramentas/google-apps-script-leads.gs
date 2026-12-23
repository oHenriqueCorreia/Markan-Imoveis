/**
 * Recebe os leads do site e grava numa Planilha Google (CRM simples e gratuito).
 *
 * Como ativar (5 minutos):
 * 1. Crie uma planilha no Google Sheets. Menu Extensões > Apps Script.
 * 2. Apague o conteúdo e cole este arquivo inteiro. Salve.
 * 3. (Opcional) Em AVISAR_EMAIL coloque o e-mail que deve ser avisado a cada lead.
 * 4. Implantar > Nova implantação > Tipo "App da Web".
 *    Executar como: Eu. Quem pode acessar: Qualquer pessoa. Implantar e autorizar.
 * 5. Copie a URL que termina em /exec e cole em config/integracoes.js > LEAD_ENDPOINT.
 * 6. Rode  node ferramentas/build.mjs  e publique.
 */
var AVISAR_EMAIL = ''; // ex.: 'markanimoveis@gmail.com'
var COLUNAS = ['enviado_em', 'nome', 'whatsapp', 'tipo', 'cidade', 'faixa', 'posicao', 'pagina', 'entrada',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'referencia', 'consentimento_cookies'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    // Validação mínima no servidor
    var fone = String(d.whatsapp || '').replace(/\D/g, '');
    if (!d.nome || String(d.nome).length < 3 || fone.length < 12 || d.empresa) {
      return resposta({ ok: false, erro: 'dados inválidos' });
    }
    var aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Leads') || SpreadsheetApp.getActiveSpreadsheet().insertSheet('Leads');
    if (aba.getLastRow() === 0) aba.appendRow(COLUNAS);
    aba.appendRow(COLUNAS.map(function (c) { return String(d[c] == null ? '' : d[c]).slice(0, 500); }));
    if (AVISAR_EMAIL) {
      MailApp.sendEmail(AVISAR_EMAIL, 'Novo lead do site: ' + d.nome,
        'Nome: ' + d.nome + '\nWhatsApp: ' + d.whatsapp + '\nTipo: ' + d.tipo + '\nCidade: ' + d.cidade +
        '\nFaixa: ' + (d.faixa || '-') + '\nPágina: ' + d.pagina + '\nCampanha: ' + (d.utm_campaign || '-') +
        '\n\nResponder: https://wa.me/' + fone);
    }
    return resposta({ ok: true });
  } catch (err) {
    return resposta({ ok: false, erro: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
