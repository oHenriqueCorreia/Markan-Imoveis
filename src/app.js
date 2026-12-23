/* Markan Imóveis: comportamento da página (sem dependências).
   Configuração vem de window.MARKAN (gerada a partir de config/). */
(function () {
  'use strict';
  var CFG = window.MARKAN || {};
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var inicioPagina = Date.now();

  function guardar(chave, valor) { try { valor == null ? localStorage.removeItem(chave) : localStorage.setItem(chave, valor); } catch (e) {} }
  function ler(chave) { try { return localStorage.getItem(chave); } catch (e) { return null; } }

  /* ================= animações de entrada ================= */
  // Sem JavaScript ou com "reduzir movimento", nada fica escondido: a classe .anima só entra aqui.
  if (!reduzido && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('anima');
    var dividir = function (el) {
      var palavras = el.textContent.trim().split(/\s+/);
      el.textContent = '';
      palavras.forEach(function (p, i) {
        var mascara = document.createElement('span'), palavra = document.createElement('span');
        mascara.className = 'pl';
        palavra.textContent = p;
        palavra.style.setProperty('--p', i);
        mascara.appendChild(palavra);
        el.appendChild(mascara);
        if (i < palavras.length - 1) el.appendChild(document.createTextNode(' '));
      });
      el.classList.add('tt');
    };
    var titulos = $$('.secao-cabeca h2, .dif-cabeca h2, .faq-cabeca h2, .sobre-texto h2, .estilo-texto h2, .contato-texto h2, .hero h1');
    titulos.forEach(dividir);
    var itens = $$('.secao-cabeca > p, .secao-cabeca-linha .btn, .migalhas, .filtros, .cat, .imovel, .imovel-lead, .regiao, .dif-lista li, .passos-lista li, .faq-lista details, .buscas-cidade, .destaques-apoio, .sobre-texto p, .sobre-acoes, .contato-texto > p, .contato-canais li, .contato-form, .estilo-texto p, .estilo-texto .btn, .confianca-lista li, .vazio, .faq-cabeca p, .faq-cabeca .btn, .dif-cabeca .btn');
    itens.forEach(function (el) {
      var irmaos = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.setAttribute('data-rv', '');
      el.style.setProperty('--i', irmaos % 4);
    });
    var fotos = $$('.sobre-foto, .regiao-foto');
    fotos.forEach(function (el) { el.classList.add('revela'); });
    var revelar = new IntersectionObserver(function (lista) {
      lista.forEach(function (it) {
        if (!it.isIntersecting) return;
        it.target.classList.add('visivel');
        revelar.unobserve(it.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    titulos.concat(itens, fotos).forEach(function (el) { if (!el.closest('.hero')) revelar.observe(el); });
    // Título do topo entra logo no carregamento
    var h1 = $('.hero h1');
    if (h1) requestAnimationFrame(function () { setTimeout(function () { h1.classList.add('visivel'); }, 60); });
    // Contador na faixa de confiança ("41 imóveis à venda")
    $$('.confianca-lista strong').forEach(function (s) {
      var m = s.textContent.match(/^(\d+)(.*)$/);
      if (!m) return;
      var alvo = +m[1], resto = m[2];
      s.textContent = '0' + resto;
      new IntersectionObserver(function (l, o) {
        if (!l[0].isIntersecting) return;
        o.disconnect();
        var t0 = performance.now();
        (function passo(t) {
          var p = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - p, 3);
          s.textContent = Math.round(alvo * e) + resto;
          if (p < 1) requestAnimationFrame(passo);
        })(t0);
      }).observe(s);
    });
  }

  /* ================= consentimento (Consent Mode v2) ================= */
  var consentimento = CFG.consentimento ? ler('mk_consentimento') : 'sim';
  var permitido = function () { return consentimento === 'sim'; };
  var banner = $('.consentimento');

  function aplicarConsentimento(valor) {
    consentimento = valor;
    guardar('mk_consentimento', valor);
    var g = valor === 'sim' ? 'granted' : 'denied';
    if (typeof gtag === 'function') gtag('consent', 'update', { ad_storage: g, analytics_storage: g, ad_user_data: g, ad_personalization: g });
    if (valor === 'sim') salvarOrigem(); else guardar('mk_origem', null);
    mostrarBanner(false);
  }
  function mostrarBanner(sim) {
    if (!banner) return;
    banner.hidden = !sim;
    atualizarFlutuante();
  }
  if (banner) {
    $$('[data-consentimento]', banner).forEach(function (b) {
      b.addEventListener('click', function () { aplicarConsentimento(b.getAttribute('data-consentimento')); });
    });
    // Aparece quando a pessoa começa a rolar (ou após 8 s), para não cobrir os botões do topo na chegada
    if (!consentimento) {
      var mostrou = false;
      var mostrar = function () {
        if (mostrou || consentimento) return;
        mostrou = true; mostrarBanner(true);
        window.removeEventListener('scroll', aoRolar);
      };
      var aoRolar = function () { if (window.scrollY > 240) mostrar(); };
      window.addEventListener('scroll', aoRolar, { passive: true });
      setTimeout(mostrar, 8000);
    }
  }
  $$('[data-consentimento-abrir]').forEach(function (b) {
    if (!CFG.consentimento) { b.hidden = true; return; }
    b.addEventListener('click', function () { mostrarBanner(true); var p = $('button', banner); if (p) p.focus(); });
  });

  /* ================= origem da visita: UTMs, GCLID, GBRAID, WBRAID ================= */
  var CHAVES = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid'];
  var params = new URLSearchParams(location.search);
  var daUrl = {};
  CHAVES.forEach(function (k) { var v = params.get(k); if (v) daUrl[k] = v.slice(0, 200); });
  var temNaUrl = Object.keys(daUrl).length > 0;
  var origem = { entrada: location.pathname, referencia: document.referrer ? document.referrer.slice(0, 300) : '' };
  // Só lê/grava no navegador com consentimento. Sem ele, usa apenas o que está na URL atual.
  if (permitido()) {
    try {
      var salvo = JSON.parse(ler('mk_origem') || 'null');
      if (salvo && salvo.expira > Date.now() && !temNaUrl) origem = salvo.dados;
    } catch (e) {}
  }
  if (temNaUrl) for (var k in daUrl) origem[k] = daUrl[k];
  function salvarOrigem() {
    if (!permitido()) return;
    if (temNaUrl || !ler('mk_origem')) guardar('mk_origem', JSON.stringify({ dados: origem, expira: Date.now() + 90 * 864e5 }));
  }
  salvarOrigem();

  /* ================= eventos ================= */
  function rastrear(evento, dados) {
    var p = Object.assign({ pagina: location.pathname }, dados || {});
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: evento }, p));
    // Sem GTM: envia direto ao GA4 pelo gtag
    if (!CFG.gtm && CFG.ga4 && typeof gtag === 'function') gtag('event', evento, p);
  }
  function conversaoAds(rotulo) {
    if (!CFG.gtm && CFG.ads && rotulo && typeof gtag === 'function') gtag('event', 'conversion', { send_to: CFG.ads + '/' + rotulo });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-evento]');
    if (!a) return;
    var ev = a.getAttribute('data-evento');
    var dados = { posicao: a.getAttribute('data-posicao') || '' };
    if (a.dataset.categoria) dados.categoria = a.dataset.categoria;
    if (a.dataset.regiao) dados.regiao = a.dataset.regiao;
    if (a.dataset.imovel) dados.imovel_id = a.dataset.imovel;
    rastrear(ev, dados);
    if (ev === 'whatsapp_click') conversaoAds(CFG.adsWhats);
  });

  /* ================= cabeçalho e menu ================= */
  var topo = $('[data-topo]');
  function rolar() { if (topo) topo.classList.toggle('solido', window.scrollY > 24); }
  rolar();
  window.addEventListener('scroll', rolar, { passive: true });

  var menu = $('[data-menu]'), botaoMenu = $('[data-menu-abrir]');
  function abrirMenu() {
    menu.hidden = false;
    menu.classList.add('abrindo');
    botaoMenu.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    atualizarFlutuante();
    var l = $('a', menu); if (l) l.focus();
  }
  function fecharMenu(devolverFoco) {
    if (menu.hidden) return;
    menu.hidden = true;
    menu.classList.remove('abrindo');
    botaoMenu.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    atualizarFlutuante();
    if (devolverFoco) botaoMenu.focus();
  }
  if (menu && botaoMenu) {
    botaoMenu.addEventListener('click', abrirMenu);
    $('[data-menu-fechar]', menu).addEventListener('click', function () { fecharMenu(true); });
    $$('[data-menu-link]', menu).forEach(function (a) { a.addEventListener('click', function () { fecharMenu(false); }); });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') fecharMenu(true);
      if (e.key !== 'Tab') return;
      var f = $$('a, button', menu).filter(function (x) { return x.offsetParent !== null; });
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (m) { if (m.matches) fecharMenu(false); });
  }

  /* ================= WhatsApp flutuante: some onde atrapalharia ================= */
  var flutuante = $('[data-whats-flutuante]');
  var areasVisiveis = new Set();
  var digitando = false;
  var barra = $('[data-barra-celular]');
  function atualizarFlutuante() {
    var menuAberto = menu && !menu.hidden;
    if (flutuante) {
      var ocultar = areasVisiveis.size > 0 || (banner && !banner.hidden) || menuAberto || (digitando && window.innerWidth < 1024);
      flutuante.classList.toggle('oculto', !!ocultar);
      if (ocultar) flutuante.setAttribute('tabindex', '-1'); else flutuante.removeAttribute('tabindex');
    }
    // Barra do celular: some só onde atrapalharia (formulário à vista, teclado aberto, menu aberto)
    if (barra) {
      var formVisivel = Array.from(areasVisiveis).some(function (el) { return el.id === 'contato' || el.classList.contains('hero-form'); });
      var esconder = formVisivel || menuAberto || digitando;
      barra.classList.toggle('oculto', !!esconder);
      $$('a', barra).forEach(function (a) { if (esconder) a.setAttribute('tabindex', '-1'); else a.removeAttribute('tabindex'); });
    }
  }
  if ((flutuante || barra) && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) { it.isIntersecting ? areasVisiveis.add(it.target) : areasVisiveis.delete(it.target); });
      atualizarFlutuante();
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('#contato, .rodape, .hero-form').forEach(function (el) { io.observe(el); });
  }
  document.addEventListener('focusin', function (e) { if (e.target.matches('input, select, textarea')) { digitando = true; atualizarFlutuante(); } });
  document.addEventListener('focusout', function (e) { if (e.target.matches('input, select, textarea')) { digitando = false; atualizarFlutuante(); } });

  /* ================= vídeos de fundo ================= */
  var economia = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  if (!reduzido && !economia && 'IntersectionObserver' in window) {
    $$('[data-video]').forEach(function (v) {
      var area = v.closest('[data-video-area]');
      var controle = area && $('[data-video-controle]', area);
      var pausadoPeloUsuario = false;
      v.addEventListener('playing', function () { v.classList.add('tocando'); if (controle) controle.hidden = false; });
      var obs = new IntersectionObserver(function (itens) {
        itens.forEach(function (it) {
          if (it.isIntersecting) {
            if (!v.src) { v.src = window.innerWidth < 768 && v.dataset.srcM ? v.dataset.srcM : v.dataset.src; }
            if (!pausadoPeloUsuario) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          } else if (!v.paused) v.pause();
        });
      }, { rootMargin: '200px 0px' });
      obs.observe(v);
      if (controle) controle.addEventListener('click', function () {
        pausadoPeloUsuario = !v.paused;
        if (v.paused) v.play(); else v.pause();
        controle.innerHTML = (v.paused ? '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M8 5.5v13l10-6.5-10-6.5Z"/></svg><span class="sr">Tocar vídeo</span>'
          : '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><span class="sr">Pausar vídeo</span>');
      });
    });
  }

  /* ================= carrossel de fotos ================= */
  $$('[data-carrossel]').forEach(function (k) {
    var trilho = $('[data-carrossel-trilho]', k);
    var slides = $$('.slide', trilho);
    var contador = $('[data-carrossel-contador]', k);
    var pausa = $('[data-carrossel-pausa]', k);
    if (!trilho || slides.length < 2) return;
    var atual = 0, timer = null, visivel = false, sobre = false, parado = reduzido;
    function indiceAtual() {
      var x = trilho.scrollLeft, melhor = 0, d = Infinity;
      if (x >= trilho.scrollWidth - trilho.clientWidth - 4) return slides.length - 1; // fim da faixa
      slides.forEach(function (s, i) { var dd = Math.abs(s.offsetLeft - slides[0].offsetLeft - x); if (dd < d) { d = dd; melhor = i; } });
      return melhor;
    }
    function ir(i) {
      atual = (i + slides.length) % slides.length;
      if (contador) contador.textContent = (atual + 1) + ' / ' + slides.length;
      trilho.scrollTo({ left: slides[atual].offsetLeft - slides[0].offsetLeft, behavior: reduzido ? 'auto' : 'smooth' });
    }
    function rotulo() {
      pausa.setAttribute('aria-pressed', parado ? 'true' : 'false');
      pausa.innerHTML = parado
        ? '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M8 5.5v13l10-6.5-10-6.5Z"/></svg><span class="sr">Retomar troca automática</span>'
        : '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><span class="sr">Pausar troca automática</span>';
    }
    function agendar() {
      clearInterval(timer); timer = null;
      if (!parado && visivel && !sobre && !document.hidden) timer = setInterval(function () { ir(atual + 1); }, 5000);
    }
    var t;
    trilho.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () { atual = indiceAtual(); if (contador) contador.textContent = (atual + 1) + ' / ' + slides.length; }, 80);
    }, { passive: true });
    $('[data-carrossel-ant]', k).addEventListener('click', function () { ir(atual - 1); agendar(); });
    $('[data-carrossel-prox]', k).addEventListener('click', function () { ir(atual + 1); agendar(); });
    trilho.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(atual + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(atual - 1); }
    });
    pausa.addEventListener('click', function () { parado = !parado; rotulo(); agendar(); });
    k.addEventListener('pointerenter', function () { sobre = true; agendar(); });
    k.addEventListener('pointerleave', function () { sobre = false; agendar(); });
    k.addEventListener('focusin', function () { sobre = true; agendar(); });
    k.addEventListener('focusout', function () { sobre = false; agendar(); });
    trilho.addEventListener('touchstart', function () { parado = true; rotulo(); agendar(); }, { passive: true });
    document.addEventListener('visibilitychange', agendar);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (it) { visivel = it[0].isIntersecting; agendar(); }, { threshold: .35 }).observe(k);
    rotulo();
  });

  /* ================= formulários de lead ================= */
  var ultimoEnvio = 0;
  function soDigitos(s) { return (s || '').replace(/\D/g, ''); }
  function normalizarFone(s) {
    var d = soDigitos(s);
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
    if (d.charAt(0) === '0') d = d.slice(1);
    return d;
  }
  function foneValido(d) { return /^[1-9]{2}9\d{8}$/.test(d) || /^[1-9]{2}[2-5]\d{7}$/.test(d); }
  function mascara(d) {
    d = d.slice(0, 11);
    if (d.length <= 2) return d ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }
  var MSG = {
    nome: 'Informe seu nome completo.',
    whatsapp: 'Informe um WhatsApp com DDD, por exemplo (48) 99999-9999.',
    tipo: 'Selecione o tipo de imóvel.',
    cidade: 'Selecione a cidade de interesse.'
  };
  function validarCampo(form, nome) {
    var el = form.elements[nome];
    if (!el) return true;
    var v = (el.value || '').trim(), ok = true;
    if (nome === 'nome') ok = v.length >= 3 && /[A-Za-zÀ-ÿ]/.test(v);
    else if (nome === 'whatsapp') ok = foneValido(normalizarFone(v));
    else if (el.required) ok = v !== '';
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    var erro = document.getElementById(el.id + '-erro');
    if (erro) erro.textContent = ok ? '' : MSG[nome] || 'Preencha este campo.';
    return ok;
  }
  function mensagemLead(d) {
    var partes = ['Olá! Sou ' + d.nome + '. Acessei o site da Markan Imóveis e gostaria de receber oportunidades.'];
    if (d.tipo) partes.push('Tipo de imóvel: ' + d.tipo + '.');
    if (d.cidade) partes.push('Cidade: ' + d.cidade + '.');
    if (d.faixa) partes.push('Faixa de valor: ' + d.faixa + '.');
    return partes.join('\n');
  }
  var linkWhats = function (msg) { return 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(msg || CFG.mensagem); };

  // Anúncio com ?tipo=Terrenos&cidade=Passo de Torres já chega com o formulário preenchido
  function preencherPelaUrl(form) {
    [['tipo', params.get('tipo')], ['cidade', params.get('cidade')]].forEach(function (par) {
      var sel = form.elements[par[0]], v = (par[1] || '').toLowerCase().replace(/s$/, '');
      if (!sel || !v || sel.value) return;
      Array.prototype.some.call(sel.options, function (o) {
        if (o.value && o.value.toLowerCase().indexOf(v) === 0) { sel.value = o.value; return true; }
        return false;
      });
    });
  }

  $$('[data-form-lead]').forEach(function (form) {
    preencherPelaUrl(form);
    var posicao = form.getAttribute('data-posicao');
    var iniciado = false, tentou = false;
    var tel = form.elements.whatsapp;
    var botao = $('[data-enviar]', form);
    var erroGeral = $('[data-form-erro]', form);

    form.addEventListener('input', function (e) {
      if (!iniciado) { iniciado = true; rastrear('form_start', { posicao: posicao }); }
      if (e.target === tel) {
        var d = soDigitos(tel.value);
        if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
        var fim = tel.selectionStart === tel.value.length;
        tel.value = mascara(d);
        if (fim) tel.setSelectionRange(tel.value.length, tel.value.length);
      }
      if (tentou && e.target.name) validarCampo(form, e.target.name);
    });
    form.addEventListener('change', function (e) {
      if (!iniciado) { iniciado = true; rastrear('form_start', { posicao: posicao }); }
      if (tentou && e.target.name) validarCampo(form, e.target.name);
    });
    $$('input, select', form).forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value && el.name !== 'empresa') validarCampo(form, el.name); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      tentou = true;
      erroGeral.textContent = '';
      var campos = ['nome', 'whatsapp', 'tipo', 'cidade'].filter(function (n) { return form.elements[n]; });
      var invalidos = campos.filter(function (n) { return !validarCampo(form, n); });
      if (invalidos.length) { form.elements[invalidos[0]].focus(); return; }

      var dados = {
        nome: form.elements.nome.value.trim().replace(/\s+/g, ' '),
        whatsapp: '+55' + normalizarFone(tel.value),
        tipo: form.elements.tipo.value,
        cidade: form.elements.cidade ? form.elements.cidade.value : '',
        faixa: form.elements.faixa ? form.elements.faixa.value : ''
      };

      // Proteção contra spam: campo-isca preenchido, envio instantâneo ou repetido = descarta em silêncio
      var robo = form.elements.empresa && form.elements.empresa.value;
      if (robo || Date.now() - inicioPagina < 2500 || Date.now() - ultimoEnvio < 20000) { mostrarSucesso(form, dados); return; }

      var lead = Object.assign({}, dados, {
        posicao: posicao,
        pagina: location.href.split('#')[0].split('?')[0],
        titulo_pagina: document.title,
        enviado_em: new Date().toISOString(),
        consentimento_cookies: consentimento || 'nao_respondido'
      }, origem);
      var info = { posicao: posicao, tipo_imovel: dados.tipo, cidade: dados.cidade, faixa_valor: dados.faixa };

      if (!CFG.endpoint) {
        // Sem CRM configurado: leva ao WhatsApp com os dados. Sem confirmação de recebimento, não há generate_lead.
        ultimoEnvio = Date.now();
        window.open(linkWhats(mensagemLead(dados)), '_blank', 'noopener');
        rastrear('form_submit', Object.assign({ metodo: 'whatsapp' }, info));
        mostrarSucesso(form, dados);
        return;
      }

      var rotulo = botao.querySelector('span'), textoBotao = rotulo.textContent;
      rotulo.textContent = 'Enviando…';
      botao.setAttribute('aria-busy', 'true');
      botao.disabled = true;
      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var tempo = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
      fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(lead), signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.text();
        })
        .then(function (t) {
          // O serviço pode responder {"ok": false} para recusar; qualquer outra resposta 2xx conta como recebido
          var j = null;
          try { j = JSON.parse(t); } catch (x) {}
          if (j && j.ok === false) throw new Error('recusado');
        })
        .then(function () {
          ultimoEnvio = Date.now();
          rastrear('form_submit', Object.assign({ metodo: 'formulario' }, info));
          rastrear('generate_lead', Object.assign({ currency: 'BRL', value: 1 }, info));
          conversaoAds(CFG.adsLead);
          mostrarSucesso(form, dados);
        })
        .catch(function () {
          erroGeral.innerHTML = 'Não foi possível enviar agora. Tente de novo ou <a href="' + linkWhats(mensagemLead(dados)).replace(/"/g, '&quot;') + '" target="_blank" rel="noopener" data-evento="whatsapp_click" data-posicao="' + posicao + '_erro">envie pelo WhatsApp</a>.';
        })
        .then(function () { clearTimeout(tempo); rotulo.textContent = textoBotao; botao.removeAttribute('aria-busy'); botao.disabled = false; });
    });
  });

  function mostrarSucesso(form, dados) {
    var campos = $('.form-campos', form), ok = $('[data-form-sucesso]', form);
    var w = $('[data-whats-lead]', ok);
    if (w) w.href = linkWhats(mensagemLead(dados));
    campos.hidden = true;
    ok.hidden = false;
    ok.focus();
  }

  /* ================= ficha do imóvel (dialog) ================= */
  var fonte = $('#dados-imoveis');
  var IMOVEIS = {};
  try { (JSON.parse(fonte ? fonte.textContent : '[]') || []).forEach(function (im) { IMOVEIS[im.id] = im; }); } catch (e) {}
  var ficha = $('[data-ficha]');
  var podeAbrir = ficha && typeof ficha.showModal === 'function';
  var fotos = ficha && $('[data-ficha-fotos]', ficha);
  var abertoPorHistorico = false;

  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function contador() {
    var n = fotos.children.length; if (!n) return;
    var i = Math.round(fotos.scrollLeft / fotos.clientWidth);
    $('[data-ficha-contador]', ficha).textContent = (i + 1) + ' de ' + n;
    $('[data-ficha-ant]', ficha).disabled = i <= 0;
    $('[data-ficha-prox]', ficha).disabled = i >= n - 1;
  }
  function abrirFicha(id, origemClique) {
    var im = IMOVEIS[id];
    if (!im || !podeAbrir) return false;
    $('[data-ficha-local]', ficha).textContent = im.local;
    $('[data-ficha-titulo]', ficha).textContent = im.titulo;
    $('[data-ficha-preco]', ficha).textContent = im.precoTxt;
    $('[data-ficha-dados]', ficha).innerHTML = im.ficha.concat(im.distancia ? [im.distancia + ' m do mar (conforme anúncio)'] : []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('[data-ficha-descricao]', ficha).textContent = im.descricao;
    $('[data-ficha-carac]', ficha).innerHTML = im.caracteristicas.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('[data-ficha-codigo]', ficha).textContent = im.codigo ? 'Código do imóvel: ' + im.codigo : '';
    $('[data-ficha-url]', ficha).href = im.url;
    var w = $('[data-ficha-whats]', ficha);
    w.href = linkWhats('Olá! Vi no site da Markan Imóveis o imóvel "' + im.titulo + '" (' + im.local + (im.codigo ? ', código ' + im.codigo : '') + ') e gostaria de mais informações.');
    w.setAttribute('data-imovel', im.id);
    var visita = $('[data-ficha-visita]', ficha);
    if (visita) {
      visita.href = linkWhats('Olá! Gostaria de agendar uma visita ao imóvel "' + im.titulo + '" (' + im.local + (im.codigo ? ', código ' + im.codigo : '') + '), que vi no site da Markan Imóveis.');
      visita.setAttribute('data-imovel', im.id);
    }
    fotos.innerHTML = im.fotos.map(function (f, i) {
      return '<img src="' + f.src + '" srcset="' + f.s + '" sizes="(min-width: 900px) 60vw, 100vw" width="' + f.w + '" height="' + f.h + '" alt="' + esc(im.titulo + ', foto ' + (i + 1) + ' de ' + im.fotos.length) + '"' + (i ? ' loading="lazy"' : '') + ' decoding="async">';
    }).join('');
    fotos.scrollLeft = 0;
    ficha.showModal();
    document.body.style.overflow = 'hidden';
    contador();
    $('[data-ficha-fechar]', ficha).focus();
    rastrear('property_view', { imovel_id: String(im.id), imovel_nome: im.titulo, imovel_tipo: im.tipo, cidade: im.cidade, valor: im.preco || 0, currency: 'BRL', origem_abertura: origemClique || 'link' });
    if (!abertoPorHistorico) history.pushState({ ficha: im.id }, '', '#imovel-' + im.id);
    abertoPorHistorico = false;
    return true;
  }
  if (ficha) {
    $('[data-ficha-fechar]', ficha).addEventListener('click', function () { ficha.close(); });
    ficha.addEventListener('click', function (e) { if (e.target === ficha) ficha.close(); });
    ficha.addEventListener('close', function () {
      document.body.style.overflow = '';
      if (history.state && history.state.ficha) history.back();
      else if (/^#imovel-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    });
    fotos.addEventListener('scroll', function () { window.requestAnimationFrame(contador); }, { passive: true });
    $('[data-ficha-ant]', ficha).addEventListener('click', function () { fotos.scrollBy({ left: -fotos.clientWidth, behavior: reduzido ? 'auto' : 'smooth' }); });
    $('[data-ficha-prox]', ficha).addEventListener('click', function () { fotos.scrollBy({ left: fotos.clientWidth, behavior: reduzido ? 'auto' : 'smooth' }); });
    fotos.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); $('[data-ficha-prox]', ficha).click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); $('[data-ficha-ant]', ficha).click(); }
    });
    // Botão "voltar" do celular fecha a ficha em vez de sair da página
    window.addEventListener('popstate', function () { if (ficha.open) ficha.close(); });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-abrir-imovel]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
    var id = a.getAttribute('data-abrir-imovel');
    var im = IMOVEIS[id];
    var secao = a.closest('section');
    rastrear('property_click', { imovel_id: String(id), imovel_nome: im ? im.titulo : '', cidade: im ? im.cidade : '', valor: im && im.preco || 0, secao: secao ? secao.id : '' });
    if (abrirFicha(id, 'card')) e.preventDefault();
  });
  // Link direto para um imóvel: /imoveis-no-litoral/#imovel-762 (útil em anúncios)
  var hashImovel = location.hash.match(/^#imovel-(\d+)$/);
  if (hashImovel && IMOVEIS[hashImovel[1]]) { abertoPorHistorico = true; abrirFicha(hashImovel[1], 'link_direto'); }

  /* ================= filtros das páginas de imóveis ================= */
  var filtros = $('[data-filtros]');
  if (filtros) {
    var total = $('[data-filtros-total]');
    // Filtro no endereço (?tipo=Terrenos&cidade=Passo de Torres): dá para linkar a lista já filtrada
    var aplicarDaUrl = function () {
      ['tipo', 'cidade'].forEach(function (n) {
        var v = params.get(n), grupo = filtros.elements[n];
        if (!v || !grupo) return;
        Array.prototype.forEach.call(grupo.length ? grupo : [grupo], function (r) { if (r.value === v) r.checked = true; });
      });
    };
    filtros.addEventListener('change', function () {
      var tipo = filtros.elements.tipo ? filtros.elements.tipo.value : '';
      var cidade = filtros.elements.cidade ? filtros.elements.cidade.value : '';
      var n = 0;
      $$('.listagem [data-imovel]').forEach(function (li) {
        var ok = (!tipo || li.dataset.tipo === tipo) && (!cidade || li.dataset.cidade === cidade);
        li.hidden = !ok; if (ok) n++;
      });
      total.textContent = n === 0 ? 'Nenhum imóvel com esses filtros. Fale com um corretor para ver opções sob consulta.' : n + (n === 1 ? ' imóvel encontrado' : ' imóveis encontrados');
      var q = new URLSearchParams(location.search);
      tipo ? q.set('tipo', tipo) : q.delete('tipo');
      cidade ? q.set('cidade', cidade) : q.delete('cidade');
      var qs = q.toString();
      history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
      if (!filtros.dataset.inicial) rastrear('filtro_imoveis', { tipo_imovel: tipo || 'todos', cidade: cidade || 'todas' });
    });
    if (params.get('tipo') || params.get('cidade')) {
      aplicarDaUrl();
      filtros.dataset.inicial = '1';
      filtros.dispatchEvent(new Event('change'));
      delete filtros.dataset.inicial;
    }
  }
})();
