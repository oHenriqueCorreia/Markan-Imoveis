/* Política de privacidade da landing page. Descreve o que o site realmente faz.
   Revise com a Markan (e, se possível, com um advogado) antes de publicar. */
import { esc } from './componentes.mjs';

export function politica({ empresa: E }) {
  const atualizado = '23 de dezembro de 2026';
  return `<section class="secao texto-longo" aria-labelledby="politica-titulo">
  <div class="container estreito">
    <h1 id="politica-titulo">Política de privacidade</h1>
    <p class="texto-data">Atualizada em ${atualizado}</p>

    <p>Esta política explica como a ${esc(E.nome)} (${esc(E.creci)}, ${esc(E.endereco.rua)}, ${esc(E.endereco.cidade)}/${esc(E.endereco.uf)}) trata os dados pessoais enviados por este site, de acordo com a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>

    <h2>Quais dados coletamos</h2>
    <ul>
      <li><strong>Formulário:</strong> nome, número de WhatsApp, tipo de imóvel, cidade de interesse e, se você informar, a faixa de valor.</li>
      <li><strong>Origem da visita:</strong> a página onde você enviou o formulário e, quando existirem no endereço da página, os parâmetros de campanha (utm_source, utm_medium, utm_campaign, utm_term, utm_content) e os identificadores de clique do Google Ads (gclid, gbraid, wbraid).</li>
      <li><strong>Navegação:</strong> se você aceitar os cookies, dados de uso do site (páginas vistas, cliques em botões, imóveis abertos) pelo Google Analytics e pelo Google Ads.</li>
    </ul>

    <h2>Para que usamos</h2>
    <ul>
      <li>Responder ao seu pedido e enviar pelo WhatsApp opções de imóveis de acordo com o seu perfil.</li>
      <li>Saber quais anúncios e páginas trouxeram o contato, para melhorar as campanhas.</li>
    </ul>
    <p>A base legal é o seu consentimento ao enviar o formulário e o procedimento preliminar a um possível contrato, a seu pedido. Não vendemos nem cedemos seus dados para outras empresas oferecerem produtos.</p>

    <h2>Com quem compartilhamos</h2>
    <p>Com os serviços que usamos para operar o site e o atendimento: a ferramenta onde os contatos ficam guardados (CRM ou planilha), o WhatsApp e, se você aceitar os cookies, o Google (Analytics e Ads). O mapa da sede, na página inicial, é carregado do Google Maps quando você chega até ele.</p>

    <h2 id="cookies">Cookies</h2>
    <p>Na primeira visita, perguntamos se você aceita cookies de medição e de anúncios. Se recusar, o site continua funcionando normalmente e os parâmetros de campanha não ficam gravados no seu navegador. Você pode mudar a escolha a qualquer momento em “Preferências de cookies”, no rodapé.</p>

    <h2>Por quanto tempo guardamos</h2>
    <p>Pelo tempo necessário para o atendimento e a negociação, ou até você pedir a exclusão. Os dados de origem da campanha ficam no seu navegador por até 90 dias, apenas se você aceitar os cookies.</p>

    <h2>Seus direitos</h2>
    <p>Você pode pedir a qualquer momento acesso, correção, exclusão dos seus dados ou revogar o consentimento. Basta escrever para <a href="mailto:${esc(E.email)}">${esc(E.email)}</a> ou chamar no WhatsApp ${esc(E.whatsappTexto)}.</p>
  </div>
</section>`;
}
