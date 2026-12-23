/* Componentes reutilizáveis da landing page. Cada função devolve HTML (string).
   Os dados vêm de config/ e dados/; nada de texto fixo de empresa aqui. */
import { icone } from './icones.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const preco = (v) => (v ? moeda.format(v).replace(/\u00a0/g, ' ') : 'Valor sob consulta');
const n2 = (v) => String(v).replace('.', ',');
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export function criarComponentes({ empresa: E, integracoes: I, conteudo: T, imagens: IMG }) {
  /* ---------- utilidades ---------- */
  const linkWhats = (msg = E.mensagemWhatsapp) => `https://wa.me/${E.whatsapp}?text=${encodeURIComponent(msg)}`;
  const attrWhats = (posicao, msg) => `href="${esc(linkWhats(msg))}" target="_blank" rel="noopener" data-evento="whatsapp_click" data-posicao="${posicao}"`;

  function fontes(ref) {
    const [tipo, nome] = ref.split(':');
    const lista = tipo === 'imovel' ? IMG.imoveis[nome] : IMG.litoral[nome];
    if (!lista) throw new Error(`Imagem não encontrada: ${ref}`);
    return [...lista].sort((a, b) => a.w - b.w);
  }
  function img(ref, { alt, sizes = '100vw', prioridade = false, classe = '' }) {
    const t = fontes(ref);
    const base = t[Math.min(1, t.length - 1)];
    const carga = prioridade ? 'fetchpriority="high"' : 'loading="lazy"';
    return `<img${classe ? ` class="${classe}"` : ''} src="/${base.arquivo}" srcset="${t.map((s) => `/${s.arquivo} ${s.w}w`).join(', ')}" sizes="${sizes}" width="${base.w}" height="${base.h}" alt="${esc(alt)}" ${carga} decoding="async">`;
  }
  const maior = (ref) => fontes(ref).at(-1);

  /* ---------- mapa de buscas (tipo x cidade), definido pelo build com dados reais ---------- */
  let BUSCAS = [];
  const definirBuscas = (b) => { BUSCAS = b; };

  // Trilha de navegação visível (o JSON-LD equivalente sai no build)
  const migalhas = (itens) => `<nav class="migalhas" aria-label="Você está em"><ol>${itens.map(([t, u], i) =>
    i === itens.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ol></nav>`;

  // Links internos: buscas por tipo e cidade (SEO + atalho para quem chega de anúncio)
  function buscasRelacionadas({ atual = '', titulo = 'Buscas por cidade' } = {}) {
    const cidades = [...new Set(BUSCAS.map((b) => b.cidade))];
    if (!BUSCAS.length) return '';
    return `<section class="secao buscas" aria-labelledby="buscas-titulo">
  <div class="container">
    <div class="secao-cabeca"><h2 id="buscas-titulo">${esc(titulo)}</h2></div>
    <div class="buscas-grade">${cidades.map((c) => {
      const regiao = T.regioes.find((x) => x.cidade === c);
      return `<div class="buscas-cidade">
        <h3><a href="/regioes/${regiao.slug}/">${esc(c)}</a></h3>
        <ul role="list">${BUSCAS.filter((b) => b.cidade === c).map((b) => `<li><a href="${b.url}"${b.url === atual ? ' aria-current="page"' : ''}>${esc(b.rotulo)}<span>${b.n}</span></a></li>`).join('')}</ul>
      </div>`;
    }).join('')}</div>
  </div>
</section>`;
  }

  // Como funciona: é uma sequência real, por isso numerada
  function passos() {
    const P = T.passos;
    return `<section class="secao passos" id="como-funciona" aria-labelledby="passos-titulo">
  <div class="container">
    <div class="secao-cabeca secao-cabeca-linha"><div><h2 id="passos-titulo">${esc(P.titulo)}</h2><p>${esc(P.texto)}</p></div>
      <a class="btn btn-escuro" ${attrWhats('como_funciona')}>${icone('whatsapp')}${esc(P.botao)}</a></div>
    <ol class="passos-lista">${P.itens.map(([t, x], i) => `<li><span class="passo-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></li>`).join('')}</ol>
  </div>
</section>`;
  }

  // Perguntas frequentes (<details>, sem JavaScript)
  function faq() {
    const F = T.faq;
    return `<section class="secao faq" id="perguntas" aria-labelledby="faq-titulo">
  <div class="container faq-grade">
    <div class="faq-cabeca">
      <h2 id="faq-titulo">${esc(F.titulo)}</h2>
      <p>Não achou sua dúvida? Um corretor responde pelo WhatsApp.</p>
      <a class="btn btn-contorno" ${attrWhats('faq')}>${icone('whatsapp')}Perguntar no WhatsApp</a>
    </div>
    <div class="faq-lista">${F.itens.map(([p, r]) => `<details><summary>${esc(p)}</summary><p>${esc(r)}</p></details>`).join('')}</div>
  </div>
</section>`;
  }
  const faqLD = () => ({ '@type': 'FAQPage', mainEntity: T.faq.itens.map(([p, r]) => ({ '@type': 'Question', name: p, acceptedAnswer: { '@type': 'Answer', text: r } })) });

  // Barra fixa no celular: os dois caminhos de conversão sempre à mão
  const barraCelular = () => `<div class="barra-celular" data-barra-celular>
  <a class="btn btn-ouro" ${attrWhats('barra_celular')}>${icone('whatsapp')}WhatsApp</a>
  <a class="btn btn-claro" href="#contato" data-evento="cta_formulario" data-posicao="barra_celular">Receber opções</a>
</div>`;

  // Cartão de captação no meio da lista de imóveis
  const cartaoLead = (contexto = '') => `<li class="imovel-lead" aria-label="Atendimento personalizado">
  <div>
    <p class="imovel-lead-titulo">Não achou o imóvel ideal${contexto ? ` ${esc(contexto)}` : ''}?</p>
    <p>Conte o que você procura. Um corretor da Markan busca opções e responde pelo WhatsApp.</p>
    <a class="btn btn-ouro btn-largo" href="#contato" data-evento="cta_formulario" data-posicao="lista_imoveis">Receber opções</a>
    <a class="btn btn-claro btn-largo" ${attrWhats('lista_imoveis')}>${icone('whatsapp')}Chamar no WhatsApp</a>
  </div>
</li>`;

  /* ---------- cabeçalho ---------- */
  function cabecalho({ inicio = false } = {}) {
    const h = inicio ? '' : '/';
    const itens = [['Terrenos', inicio ? '#terrenos' : '/terrenos/'], ['Casas', inicio ? '#casas' : '/casas/'], ['O litoral', `${h}#litoral`], ['Sobre nós', `${h}#sobre`], ['Contato', '#contato']];
    return `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo" data-topo>
  <div class="topo-barra">
    <a class="topo-logo" href="/" aria-label="Markan Imóveis, página inicial"><img src="/img/marca/logo-markan-240.webp" width="240" height="127" alt="Markan Imóveis" translate="no"></a>
    <nav class="topo-nav" aria-label="Principal"><ul>${itens.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></nav>
    <a class="btn btn-ouro btn-pequeno topo-cta" ${attrWhats('cabecalho')}>Falar com especialista</a>
    <button class="topo-menu" type="button" aria-expanded="false" aria-controls="menu-movel" data-menu-abrir>${icone('menu')}<span class="sr">Abrir menu</span></button>
  </div>
  <div class="menu-movel" id="menu-movel" hidden data-menu>
    <div class="menu-movel-topo">
      <img src="/img/marca/logo-markan-240.webp" width="120" height="64" alt="">
      <button class="menu-fechar" type="button" data-menu-fechar>${icone('fechar')}<span class="sr">Fechar menu</span></button>
    </div>
    <nav aria-label="Menu do celular"><ul>${itens.map(([t, u]) => `<li><a href="${u}" data-menu-link>${t}</a></li>`).join('')}</ul></nav>
    <div class="menu-movel-acoes">
      <a class="btn btn-ouro" ${attrWhats('menu_celular')}>${icone('whatsapp')}Falar com especialista</a>
      <a class="menu-movel-tel" href="tel:${E.telefone}" data-evento="phone_click" data-posicao="menu_celular">${icone('telefone')}${E.telefoneTexto}</a>
    </div>
  </div>
</header>`;
  }

  /* ---------- formulário de lead (hero e seção final) ---------- */
  function formulario({ id, compacto = false, posicao, tipo = '', cidade = '' }) {
    const F = T.formulario;
    const opcoes = (lista, sel, vazio) => `<option value="">${vazio}</option>${lista.map((o) => `<option${o === sel ? ' selected' : ''}>${esc(o)}</option>`).join('')}`;
    const campo = (nome, rotulo, controle, opcional = false) => `<div class="campo">
      <label for="${id}-${nome}">${rotulo}${opcional ? ' <span class="opcional">(opcional)</span>' : ''}</label>
      ${controle}
      <p class="campo-erro" id="${id}-${nome}-erro"></p>
    </div>`;
    const aria = (nome) => `id="${id}-${nome}" name="${nome}" aria-describedby="${id}-${nome}-erro"`;
    return `<form class="form-lead${compacto ? ' form-compacto' : ''}" data-form-lead data-posicao="${posicao}" novalidate>
    <div class="form-campos">
    ${campo('nome', 'Nome completo', `<input ${aria('nome')} type="text" autocomplete="name" required minlength="3" maxlength="80" placeholder="Seu nome completo…">`)}
    ${campo('whatsapp', 'WhatsApp', `<input ${aria('whatsapp')} type="tel" inputmode="tel" autocomplete="tel-national" required maxlength="16" placeholder="(48) 99999-9999">`)}
    ${campo('tipo', 'Tipo de imóvel', `<select ${aria('tipo')} required>${opcoes(F.tipos, tipo, 'Selecione')}</select>`)}
    ${compacto ? '' : campo('cidade', 'Cidade de interesse', `<select ${aria('cidade')} required>${opcoes(F.cidades, cidade, 'Selecione')}</select>`)}
    ${compacto ? '' : campo('faixa', 'Faixa de valor', `<select ${aria('faixa')}>${opcoes(F.faixas, '', 'Prefiro não informar')}</select>`, true)}
    <div class="hp" aria-hidden="true"><label for="${id}-empresa">Deixe este campo em branco</label><input id="${id}-empresa" name="empresa" type="text" tabindex="-1" autocomplete="off"></div>
    <p class="form-erro" role="alert" data-form-erro></p>
    <button class="btn btn-ouro btn-largo" type="submit" data-enviar><span>${F.botao}</span></button>
    <p class="form-aviso">Usamos seus dados só para responder ao seu pedido. <a href="/politica-de-privacidade/">Política de privacidade</a></p>
    </div>
    <div class="form-sucesso" hidden tabindex="-1" data-form-sucesso>
      <span class="form-sucesso-ico">${icone('check')}</span>
      <p class="form-sucesso-titulo">${F.sucessoTitulo}</p>
      <p>${F.sucessoTexto}</p>
      <a class="btn btn-ouro btn-largo" href="${esc(linkWhats())}" target="_blank" rel="noopener" data-evento="whatsapp_click" data-posicao="${posicao}_sucesso" data-whats-lead>${icone('whatsapp')}Continuar no WhatsApp</a>
    </div>
  </form>`;
  }

  /* ---------- hero ---------- */
  function hero({ h1, sub, fotoRef, alt, video = false, legenda = '', botao = T.hero.botao, destino = T.hero.destino ?? '#imoveis', formTipo = '', formCidade = '', curto = false }) {
    const midia = video
      ? `${img(fotoRef, { alt, sizes: '100vw', prioridade: true, classe: 'hero-img' })}
      <video class="hero-video" muted loop playsinline preload="none" aria-hidden="true" data-video data-src="/video/topo-litoral.mp4" data-src-m="/video/topo-litoral-m.mp4"></video>`
      : img(fotoRef, { alt, sizes: '100vw', prioridade: true, classe: 'hero-img' });
    return `<section class="hero${curto ? ' hero-curto' : ''}" id="inicio" aria-labelledby="hero-titulo">
  <div class="hero-palco" data-video-area>
    <div class="hero-midia">${midia}</div>
    <div class="hero-texto">
      <h1 id="hero-titulo">${esc(h1)}</h1>
      <p class="hero-sub">${esc(sub)}</p>
      <div class="hero-acoes">
        <a class="btn btn-ouro" href="${destino}">${esc(botao)}</a>
        <a class="btn btn-claro" ${attrWhats('hero')}>${icone('whatsapp')}${esc(T.hero.botaoSecundario)}</a>
      </div>
    </div>
    ${legenda ? `<p class="hero-legenda">${icone('pin')}${esc(legenda)}</p>` : ''}
    ${video ? `<button class="video-controle" type="button" data-video-controle hidden>${icone('pausar')}<span class="sr">Pausar vídeo</span></button>` : ''}
  </div>
  <div class="hero-form" id="receber-opcoes">
    <div class="hero-form-cabeca">
      <h2 class="hero-form-titulo">${esc(T.hero.formTitulo)}</h2>
      <p class="hero-form-texto">${esc(T.hero.formTexto)}</p>
    </div>
    ${formulario({ id: 'hero', compacto: true, posicao: 'hero', tipo: formTipo, cidade: formCidade })}
  </div>
</section>`;
  }

  /* ---------- faixa de confiança (só fatos confirmados) ---------- */
  function confianca() {
    const itens = [
      ['pin', `Sede na ${E.endereco.rua}`, E.endereco.cidade, E.endereco.mapa],
      ['documento', E.creci, 'Imobiliária registrada'],
      ['area', 'Diversos imóveis à venda', 'Com fotos, medidas e valores', '/imoveis-no-litoral/'],
      ['whatsapp', 'Atendimento pelo WhatsApp', E.whatsappTexto, linkWhats()]
    ];
    return `<section class="confianca" aria-label="Sobre o atendimento da Markan">
  <ul class="container confianca-lista" role="list">${itens.map(([ic, t, s, u]) => {
    const dentro = `${icone(ic)}<span><strong>${esc(t)}</strong><small>${esc(s)}</small></span>`;
    if (!u) return `<li>${dentro}</li>`;
    const ext = u.startsWith('http');
    const ev = ic === 'whatsapp' ? ' data-evento="whatsapp_click" data-posicao="faixa_confianca"' : '';
    return `<li><a href="${esc(u)}"${ext ? ' target="_blank" rel="noopener"' : ''}${ev}>${dentro}</a></li>`;
  }).join('')}</ul>
</section>`;
  }

  /* ---------- cabeçalho de seção ---------- */
  const titulo = (id, h2, texto = '', classe = '') => `<div class="secao-cabeca ${classe}">
    <h2 id="${id}-titulo">${esc(h2)}</h2>${texto ? `<p>${esc(texto)}</p>` : ''}</div>`;

  /* ---------- categorias ---------- */
  function categorias(contagem) {
    const C = T.categorias;
    return `<section class="secao categorias" id="categorias" aria-labelledby="categorias-titulo">
  <div class="container">
    ${titulo('categorias', C.titulo, C.texto)}
    <ul class="cat-grade" role="list">
    ${C.itens.map((c, i) => {
      const n = contagem[c.chave] ?? 0;
      const meta = c.whatsapp ? 'Atendimento sob consulta' : n ? plural(n, 'imóvel anunciado', 'imóveis anunciados') : 'Busca sob consulta';
      const href = c.whatsapp ? attrWhats(`categoria_${c.chave}`, c.whatsapp) : `href="${c.pagina}" data-evento="categoria_click" data-categoria="${c.chave}"`;
      return `<li class="cat cat-${i + 1}">
        <a ${href}>
          ${img(c.foto, { alt: '', sizes: '(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 80vw' })}
          <span class="cat-texto"><span class="cat-nome">${esc(c.nome)}</span><span class="cat-meta">${c.whatsapp ? icone('whatsapp') : ''}${meta}</span></span>
        </a>
      </li>`;
    }).join('')}
    </ul>
  </div>
</section>`;
  }

  /* ---------- imóveis ---------- */
  function ficha(im) {
    const f = [];
    if (im.tipo === 'Terreno') {
      if (im.areaTerreno) f.push(['area', `${n2(im.areaTerreno)} m²`, 'de terreno']);
      if (im.frente && im.fundos) f.push(['medida', `${n2(im.frente)} × ${n2(im.fundos)} m`, 'frente e fundos']);
    } else {
      if (im.quartos) f.push(['cama', im.quartos, im.quartos === 1 ? 'quarto' : 'quartos']);
      if (im.banheiros) f.push(['banho', im.banheiros, im.banheiros === 1 ? 'banheiro' : 'banheiros']);
      if (im.areaConstruida) f.push(['area', `${n2(im.areaConstruida)} m²`, 'construídos']);
      else if (im.areaTerreno) f.push(['area', `${n2(im.areaTerreno)} m²`, 'de terreno']);
      if (im.vagas) f.push(['carro', im.vagas, im.vagas === 1 ? 'vaga' : 'vagas']);
    }
    return f;
  }
  const local = (im) => [im.bairro, im.cidade].filter(Boolean).join(', ');

  function cardImovel(im, { prioridade = false } = {}) {
    const capa = `imovel:${im.fotos[0]}`;
    const selos = [im.tipo, im.distanciaMar ? `${im.distanciaMar} m do mar` : ''].filter(Boolean);
    return `<li class="imovel" data-imovel="${im.id}" data-cidade="${esc(im.cidade)}" data-tipo="${esc(im.grupo)}">
  <article>
    <a class="imovel-foto" href="${esc(im.url)}" data-abrir-imovel="${im.id}" tabindex="-1" aria-hidden="true">
      ${img(capa, { alt: `${im.titulo}, ${local(im)}`, sizes: '(min-width: 1100px) 400px, (min-width: 700px) 50vw, 100vw', prioridade })}
      <span class="imovel-selos">${selos.map((s) => `<span>${esc(s)}</span>`).join('')}</span>
    </a>
    <div class="imovel-corpo">
      <p class="imovel-local">${icone('pin')}${esc(local(im))}</p>
      <h3 class="imovel-nome">${esc(im.titulo)}</h3>
      <ul class="imovel-ficha" role="list">${ficha(im).map(([ic, v, r]) => `<li>${icone(ic)}<span><strong>${v}</strong> ${r}</span></li>`).join('')}</ul>
      <div class="imovel-rodape">
        <p class="imovel-preco">${preco(im.preco)}</p>
        <div class="imovel-botoes">
          <a class="btn-icone" ${attrWhats('card_imovel', `Olá! Vi no site da Markan Imóveis o imóvel "${im.titulo}" (${local(im)}${im.codigo ? `, código ${im.codigo}` : ''}) e gostaria de mais informações.`)} data-imovel="${im.id}">${icone('whatsapp')}<span class="sr">Chamar no WhatsApp sobre ${esc(im.titulo)}</span></a>
          <a class="btn btn-contorno btn-pequeno" href="${esc(im.url)}" data-abrir-imovel="${im.id}">Conhecer imóvel<span class="sr">: ${esc(im.titulo)}</span></a>
        </div>
      </div>
    </div>
  </article>
</li>`;
  }

  // Dados que o JavaScript usa para abrir o imóvel sem sair da página
  function dadosImoveis(lista) {
    const d = lista.map((im) => ({
      id: im.id, codigo: im.codigo, titulo: im.titulo, local: local(im), tipo: im.tipo, cidade: im.cidade, preco: im.preco, precoTxt: preco(im.preco),
      distancia: im.distanciaMar, url: im.url,
      ficha: ficha(im).map(([, v, r]) => `${v} ${r}`).concat(im.tipo !== 'Terreno' && im.areaTerreno && im.areaConstruida ? [`${n2(im.areaTerreno)} m² de terreno`] : []),
      caracteristicas: im.caracteristicas.slice(0, 12),
      descricao: im.descricao.slice(0, 1400),
      fotos: im.fotos.filter((f) => IMG.imoveis[f]).slice(0, 8).map((f) => {
        const t = fontes(`imovel:${f}`);
        return { s: t.map((x) => `/${x.arquivo} ${x.w}w`).join(', '), src: `/${t.at(-1).arquivo}`, w: t.at(-1).w, h: t.at(-1).h };
      })
    }));
    return `<script type="application/json" id="dados-imoveis">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`;
  }

  function dialogoImovel() {
    return `<dialog class="ficha" id="ficha-imovel" aria-labelledby="ficha-titulo" data-ficha>
  <div class="ficha-caixa">
    <button class="ficha-fechar" type="button" data-ficha-fechar>${icone('fechar')}<span class="sr">Fechar</span></button>
    <div class="ficha-galeria">
      <div class="ficha-fotos" data-ficha-fotos tabindex="0" aria-label="Fotos do imóvel"></div>
      <button class="ficha-nav ficha-ant" type="button" data-ficha-ant>${icone('anterior')}<span class="sr">Foto anterior</span></button>
      <button class="ficha-nav ficha-prox" type="button" data-ficha-prox>${icone('proximo')}<span class="sr">Próxima foto</span></button>
      <p class="ficha-contador" data-ficha-contador aria-live="polite"></p>
    </div>
    <div class="ficha-info">
      <p class="imovel-local" data-ficha-local></p>
      <h2 id="ficha-titulo" data-ficha-titulo></h2>
      <p class="ficha-preco" data-ficha-preco></p>
      <ul class="ficha-dados" role="list" data-ficha-dados></ul>
      <div class="ficha-acoes">
        <a class="btn btn-ouro btn-largo" href="#" target="_blank" rel="noopener" data-evento="whatsapp_click" data-posicao="ficha_imovel" data-ficha-whats>${icone('whatsapp')}Quero saber mais deste imóvel</a>
        <a class="btn btn-contorno btn-largo" href="#" target="_blank" rel="noopener" data-evento="whatsapp_click" data-posicao="ficha_agendar_visita" data-ficha-visita>Agendar uma visita</a>
        <a class="link-sutil" href="#" target="_blank" rel="noopener" data-ficha-url>Ver o anúncio completo no site da Markan</a>
      </div>
      <div class="ficha-descricao" data-ficha-descricao></div>
      <ul class="ficha-carac" role="list" data-ficha-carac></ul>
      <p class="ficha-codigo" data-ficha-codigo></p>
    </div>
  </div>
</dialog>`;
  }

  function destaques(lista) {
    const D = T.destaquesSecao;
    return `<section class="secao destaques" id="imoveis" aria-labelledby="imoveis-titulo">
  <div class="container">
    <div class="secao-cabeca secao-cabeca-linha">
      <div><h2 id="imoveis-titulo">${esc(D.titulo)}</h2><p>${esc(D.texto)}</p></div>
      <a class="btn btn-contorno" href="/imoveis-no-litoral/">${esc(D.botao)}</a>
    </div>
    <ul class="imoveis-grade" role="list">${lista.map((im) => cardImovel(im)).join('')}</ul>
    <div class="destaques-apoio">
      <p>${esc(D.apoio)}</p>
      <a class="btn btn-escuro" ${attrWhats('destaques', 'Olá! Acessei o site da Markan Imóveis e gostaria de consultar outras oportunidades.')}>${icone('whatsapp')}Consultar outras oportunidades</a>
    </div>
  </div>
</section>`;
  }

  function listagem({ lista, cabeca, vazio, filtrosCidade = true, filtrosTipo = false, trilha = null, intro = '', contextoLead = '' }) {
    const cidades = [...new Set(lista.map((i) => i.cidade))];
    const tipos = [...new Set(lista.map((i) => i.grupo))];
    const chips = (nome, rotulo, valores) => valores.length > 1 ? `<fieldset class="filtro"><legend>${rotulo}</legend>
      <label class="chip"><input type="radio" name="${nome}" value="" checked><span>Todos</span></label>
      ${valores.map((v) => `<label class="chip"><input type="radio" name="${nome}" value="${esc(v)}"><span>${esc(v)}</span></label>`).join('')}</fieldset>` : '';
    const filtros = (filtrosTipo ? chips('tipo', 'Tipo', tipos) : '') + (filtrosCidade ? chips('cidade', 'Cidade', cidades) : '');
    return `<section class="secao listagem" id="imoveis" aria-labelledby="imoveis-titulo">
  <div class="container">
    ${trilha ? migalhas(trilha) : ''}
    <div class="secao-cabeca"><h2 id="imoveis-titulo">${esc(cabeca)}</h2>${intro ? `<p>${esc(intro)}</p>` : ''}</div>
    ${lista.length ? `${filtros ? `<form class="filtros" data-filtros aria-label="Filtrar imóveis">${filtros}</form><p class="filtros-total" aria-live="polite" data-filtros-total>${plural(lista.length, 'imóvel encontrado', 'imóveis encontrados')}</p>` : ''}
    <ul class="imoveis-grade" role="list">${lista.map((im, i) => cardImovel(im) + (i === Math.min(5, lista.length - 1) ? cartaoLead(contextoLead) : '')).join('')}</ul>` : `<div class="vazio">
      <p>${esc(vazio)}</p>
      <div class="vazio-acoes"><a class="btn btn-ouro" href="#contato">Deixar meus dados</a><a class="btn btn-contorno" ${attrWhats('listagem_vazia')}>${icone('whatsapp')}Chamar no WhatsApp</a></div>
    </div>`}
  </div>
</section>`;
  }

  /* ---------- estilo de vida ---------- */
  function estiloDeVida() {
    const S = T.estilo;
    // Faixa de vídeo de ponta a ponta, com o texto no centro
    return `<section class="estilo" id="estilo-de-vida" aria-labelledby="estilo-titulo">
  <div class="estilo-palco" data-video-area>
    <div class="estilo-midia">
      ${img('litoral:estilo-de-vida-poster', { alt: '', sizes: '100vw' })}
      <video class="estilo-video" muted loop playsinline preload="none" aria-hidden="true" data-video data-src="/video/estilo-de-vida.mp4" data-src-m="/video/estilo-de-vida-m.mp4"></video>
    </div>
    <div class="estilo-texto">
      <h2 id="estilo-titulo">${esc(S.titulo)}</h2>
      <p>${esc(S.texto)}</p>
      <a class="btn btn-ouro" href="#contato">${esc(S.botao)}</a>
    </div>
    <button class="video-controle" type="button" data-video-controle hidden>${icone('pausar')}<span class="sr">Pausar vídeo</span></button>
  </div>
</section>`;
  }

  /* ---------- regiões ---------- */
  function regioes(contagemCidade, { excluir = '' } = {}) {
    const R = T.regioesSecao;
    const ativas = T.regioes.filter((r) => r.ativo && r.slug !== excluir);
    return `<section class="secao regioes" id="regioes" aria-labelledby="regioes-titulo">
  <div class="container">
    ${titulo('regioes', excluir ? 'Outras praias onde a Markan atua' : R.titulo, R.texto, 'secao-cabeca-clara')}
    <ul class="regioes-grade" role="list">
    ${ativas.map((r) => {
      const n = contagemCidade[r.cidade] || 0;
      const sub = BUSCAS.filter((b) => b.cidade === r.cidade);
      return `<li class="regiao"><a class="regiao-principal" href="/regioes/${r.slug}/" data-evento="regiao_click" data-regiao="${r.slug}">
        <span class="regiao-foto">${img(r.foto, { alt: '', sizes: '(min-width: 900px) 33vw, 100vw' })}</span>
        <span class="regiao-nome">${esc(r.cidade)}</span>
        <span class="regiao-texto">${esc(r.texto)}</span>
        <span class="regiao-link">${n ? `Ver ${plural(n, 'imóvel', 'imóveis')}` : 'Consultar imóveis'}</span>
      </a>${sub.length ? `<ul class="regiao-sub" role="list">${sub.map((b) => `<li><a href="${b.url}">${esc(b.curto)} <span>(${b.n})</span></a></li>`).join('')}</ul>` : ''}</li>`;
    }).join('')}
    </ul>
  </div>
</section>`;
  }

  /* ---------- diferenciais ---------- */
  function diferenciais() {
    const D = T.diferenciais;
    return `<section class="secao diferenciais" id="diferenciais" aria-labelledby="diferenciais-titulo">
  <div class="container dif-grade">
    <div class="dif-cabeca">
      <h2 id="diferenciais-titulo">${esc(D.titulo)}</h2>
      <a class="btn btn-escuro" ${attrWhats('diferenciais')}>${icone('whatsapp')}Falar com um corretor</a>
    </div>
    <ul class="dif-lista" role="list">${D.itens.map(([ic, t, x]) => `<li>${icone(ic, 'ico dif-ico')}<h3>${esc(t)}</h3><p>${esc(x)}</p></li>`).join('')}</ul>
  </div>
</section>`;
  }

  /* ---------- sobre ---------- */
  function sobre() {
    const S = T.sobre;
    const { lat, lng } = E.endereco;
    return `<section class="secao sobre" id="sobre" aria-labelledby="sobre-titulo">
  <div class="container sobre-grade">
    <div class="sobre-texto">
      <h2 id="sobre-titulo">${esc(S.titulo)}</h2>
      ${S.paragrafos.map((p) => `<p>${esc(p)}</p>`).join('')}
      <p class="sobre-endereco">${icone('pin')}<span><strong>${esc(E.endereco.rua)}</strong>${esc(E.endereco.cidade)}/${esc(E.endereco.uf)}</span></p>
      <div class="sobre-acoes">
        <a class="btn btn-ouro" ${attrWhats('sobre')}>${icone('whatsapp')}${esc(S.botao)}</a>
        <a class="btn btn-contorno" href="${E.endereco.mapa}" target="_blank" rel="noopener" data-evento="mapa_click" data-posicao="sobre">${icone('pin')}Como chegar</a>
      </div>
    </div>
    <div class="sobre-mapa">
      <iframe src="https://maps.google.com/maps?q=${lat},${lng}&amp;z=16&amp;hl=pt-BR&amp;output=embed" title="Mapa da sede da Markan Imóveis, ${esc(E.endereco.rua)}, ${esc(E.endereco.cidade)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </div>
  </div>
</section>`;
  }

  /* ---------- chamadas de venda (iscas) ---------- */
  function ofertas(O) {
    return `<section class="secao ofertas" id="oportunidades" aria-labelledby="ofertas-titulo">
  <div class="container">
    <h2 class="sr" id="ofertas-titulo">${esc(O.titulo)}</h2>
    <ul class="ofertas-lista" role="list">${O.itens.map((o, i) => {
      const acao = o.whatsapp ? attrWhats(`oferta_${i + 1}`, o.whatsapp) : `href="${o.link}" data-evento="oferta_click" data-posicao="oferta_${i + 1}"`;
      return `<li>
        <h3>${esc(o.titulo)}</h3>
        <p>${esc(o.texto)}</p>
        <a class="btn ${i === 0 ? 'btn-ouro' : 'btn-contorno'} btn-pequeno" ${acao}>${o.whatsapp ? icone('whatsapp') : ''}${esc(o.botao)}</a>
      </li>`;
    }).join('')}</ul>
  </div>
</section>`;
  }

  /* ---------- vitrine: grupo curto de cards na página inicial ---------- */
  function vitrine({ id, titulo: h2, texto, lista, botao, link, claro = false }) {
    return `<section class="secao vitrine${claro ? ' vitrine-areia' : ''}" id="${id}" aria-labelledby="${id}-titulo">
  <div class="container">
    <div class="secao-cabeca secao-cabeca-linha">
      <div><h2 id="${id}-titulo">${esc(h2)}</h2>${texto ? `<p>${esc(texto)}</p>` : ''}</div>
      <a class="btn btn-contorno" href="${link}">${esc(botao)}</a>
    </div>
    <ul class="imoveis-grade" role="list">${lista.map((im) => cardImovel(im)).join('')}</ul>
  </div>
</section>`;
  }

  /* ---------- carrossel de fotos ---------- */
  function carrossel(K, porId = {}) {
    const slides = K.slides.filter((s) => { try { fontes(s.foto); return true; } catch { return false; } });
    return `<section class="carrossel" id="litoral" aria-labelledby="litoral-titulo" aria-roledescription="carrossel" data-carrossel>
  <div class="container carrossel-cabeca">
    <div><h2 id="litoral-titulo">${esc(K.titulo)}</h2><p>${esc(K.texto)}</p></div>
    <div class="carrossel-controles">
      <button class="carrossel-btn" type="button" data-carrossel-pausa aria-pressed="false">${icone('pausar')}<span class="sr">Pausar troca automática</span></button>
      <button class="carrossel-btn" type="button" data-carrossel-ant>${icone('anterior')}<span class="sr">Foto anterior</span></button>
      <button class="carrossel-btn" type="button" data-carrossel-prox>${icone('proximo')}<span class="sr">Próxima foto</span></button>
    </div>
  </div>
  <ul class="carrossel-trilho" role="list" tabindex="0" aria-label="Fotos do litoral e dos imóveis" data-carrossel-trilho>${slides.map((s, i) => {
    const im = s.imovel && porId[s.imovel];
    const href = im ? im.url : s.link;
    const extra = im ? ` data-abrir-imovel="${im.id}"` : '';
    const dentro = `${img(s.foto, { alt: s.alt, sizes: '(min-width: 900px) 64vw, 86vw' })}<span class="slide-legenda">${icone('pin')}${esc(s.legenda)}</span>`;
    return `<li class="slide" aria-roledescription="slide" aria-label="${i + 1} de ${slides.length}">${href ? `<a href="${esc(href)}"${extra}>${dentro}</a>` : `<div>${dentro}</div>`}</li>`;
  }).join('')}</ul>
  <p class="container carrossel-contador" aria-live="polite" data-carrossel-contador>1 / ${slides.length}</p>
</section>`;
  }

  /* ---------- depoimentos (só aparece com avaliações reais) ---------- */
  function depoimentos(lista) {
    if (!lista.length) return '';
    const estrelas = (n) => `<span class="estrelas" role="img" aria-label="${n} de 5 estrelas">${Array.from({ length: 5 }, (_, i) => `<span class="${i < n ? 'cheia' : ''}">${icone('estrela')}</span>`).join('')}</span>`;
    return `<section class="secao depoimentos" id="depoimentos" aria-labelledby="depoimentos-titulo">
  <div class="container">
    ${titulo('depoimentos', T.depoimentos.titulo)}
    <ul class="dep-grade" role="list">${lista.map((d) => `<li><figure>${estrelas(d.nota)}<blockquote><p>${esc(d.texto)}</p></blockquote><figcaption>${esc(d.nome)}${d.fonte ? `<span>${esc(d.fonte)}</span>` : ''}</figcaption></figure></li>`).join('')}</ul>
    ${E.perfilGoogle ? `<p class="dep-link"><a class="btn btn-contorno" href="${esc(E.perfilGoogle)}" target="_blank" rel="noopener">Ver todas as avaliações no Google</a></p>` : ''}
  </div>
</section>`;
  }

  /* ---------- contato / formulário final ---------- */
  function contato({ tipo = '', cidade = '' } = {}) {
    const F = T.formulario;
    return `<section class="secao contato" id="contato" aria-labelledby="contato-titulo">
  <div class="container contato-grade">
    <div class="contato-texto">
      <h2 id="contato-titulo">${esc(F.titulo)}</h2>
      <p>${esc(F.texto)}</p>
      <ul class="contato-canais" role="list">
        <li><a ${attrWhats('contato')}>${icone('whatsapp')}<span><small>WhatsApp</small>${E.whatsappTexto}</span></a></li>
        <li><a href="tel:${E.telefone}" data-evento="phone_click" data-posicao="contato">${icone('telefone')}<span><small>Telefone</small>${E.telefoneTexto}</span></a></li>
        <li><a href="${E.endereco.mapa}" target="_blank" rel="noopener">${icone('pin')}<span><small>Sede</small>${E.endereco.rua}, ${E.endereco.cidade}</span></a></li>
      </ul>
    </div>
    <div class="contato-form">${formulario({ id: 'contato', posicao: 'contato', tipo, cidade })}</div>
  </div>
</section>`;
  }

  /* ---------- rodapé ---------- */
  function rodape() {
    const ano = new Date().getFullYear();
    const paginas = [['Imóveis no litoral', '/imoveis-no-litoral/'], ['Casas', '/casas/'], ['Apartamentos', '/apartamentos/'], ['Terrenos', '/terrenos/'], ['Imóveis perto do mar', '/imoveis-frente-mar/'], ['Alto padrão', '/imoveis-alto-padrao/']];
    const regs = T.regioes.filter((r) => r.ativo).map((r) => [r.cidade, `/regioes/${r.slug}/`]);
    const lista = (itens) => `<ul role="list">${itens.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul>`;
    return `<footer class="rodape">
  <div class="container rodape-grade">
    <div class="rodape-marca">
      <img src="/img/marca/logo-markan-400.webp" width="200" height="106" alt="Markan Imóveis" loading="lazy">
      <p>Casas, terrenos e imóveis de alto padrão no litoral sul de Santa Catarina.</p>
      <p class="rodape-creci">${esc(E.creci)}</p>
    </div>
    <div>
      <h2 class="rodape-titulo">Contato</h2>
      <ul class="rodape-contato" role="list">
        <li>${icone('pin')}<a href="${E.endereco.mapa}" target="_blank" rel="noopener">${E.endereco.rua}<br>${E.endereco.cidade}/${E.endereco.uf}${E.endereco.cep ? `, ${E.endereco.cep}` : ''}</a></li>
        <li>${icone('telefone')}<a href="tel:${E.telefone}" data-evento="phone_click" data-posicao="rodape">${E.telefoneTexto}</a></li>
        <li>${icone('whatsapp')}<a ${attrWhats('rodape')}>WhatsApp ${E.whatsappTexto}</a></li>
        <li>${icone('email')}<a href="mailto:${E.email}">${E.email}</a></li>
        ${E.horario.length ? `<li>${icone('relogio')}<span>${E.horario.map(esc).join('<br>')}</span></li>` : ''}
      </ul>
    </div>
    <div><h2 class="rodape-titulo">Imóveis</h2>${lista(paginas)}</div>
    <div><h2 class="rodape-titulo">Buscas</h2>${lista(BUSCAS.map((b) => [b.rotulo, b.url]))}</div>
    <div><h2 class="rodape-titulo">Regiões</h2>${lista(regs)}
      <div class="rodape-redes">
        ${E.redes.instagram ? `<a href="${E.redes.instagram}" target="_blank" rel="noopener">${icone('instagram')}<span class="sr">Instagram da Markan Imóveis</span></a>` : ''}
        ${E.redes.facebook ? `<a href="${E.redes.facebook}" target="_blank" rel="noopener">${icone('facebook')}<span class="sr">Facebook da Markan Imóveis</span></a>` : ''}
      </div>
    </div>
  </div>
  <div class="container rodape-base">
    <p>© ${ano} ${esc(E.nome)}. Todos os direitos reservados.</p>
    <p><a href="/politica-de-privacidade/">Política de privacidade</a><button class="link-botao" type="button" data-consentimento-abrir>Preferências de cookies</button></p>
  </div>
</footer>`;
  }

  /* ---------- flutuantes ---------- */
  const whatsFlutuante = () => `<a class="whats-flutuante" ${attrWhats('botao_flutuante')} data-whats-flutuante>${icone('whatsapp')}<span>Fale no WhatsApp</span></a>`;
  const consentimento = () => I.PEDIR_CONSENTIMENTO ? `<div class="consentimento" role="region" aria-label="Preferências de cookies" hidden data-consentimento>
  <p>Usamos cookies para medir visitas e anúncios. Você escolhe se aceita. <a href="/politica-de-privacidade/#cookies">Saiba mais</a></p>
  <div class="consentimento-acoes"><button class="btn btn-claro btn-pequeno" type="button" data-consentimento="nao">Recusar</button><button class="btn btn-ouro btn-pequeno" type="button" data-consentimento="sim">Aceitar</button></div>
</div>` : '';

  return { ofertas, vitrine, carrossel, definirBuscas, migalhas, buscasRelacionadas, passos, faq, faqLD, barraCelular, img, maior, fontes, linkWhats, cabecalho, hero, confianca, formulario, categorias, cardImovel, dadosImoveis, dialogoImovel, destaques, listagem, estiloDeVida, regioes, diferenciais, sobre, depoimentos, contato, rodape, whatsFlutuante, consentimento, local };
}
