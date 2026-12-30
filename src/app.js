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

  /* ================= entrada ao rolar ================= */
  // Sem JavaScript ou com "reduzir movimento", nada fica escondido: a classe .anima só entra aqui.
  if (!reduzido && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('anima');
    var revelar = new IntersectionObserver(function (lista) {
      lista.forEach(function (it) {
        if (!it.isIntersecting) return;
        it.target.classList.add('visivel');
        revelar.unobserve(it.target);
      });
    }, { threshold: 0.12 });
    $$('.oferta, .faixa-linha > *, .secao-cabeca, .carrossel-cabeca, .carrossel-trilho, .carrossel-base, .painel, .sobre-texto, .faq-cabeca, .faq-lista details, .contato-texto, .contato-form form, .rodape-topo, .rodape-links nav').forEach(function (el) {
      el.setAttribute('data-rv', '');
      el.style.setProperty('--i', Math.min(3, Array.prototype.indexOf.call(el.parentNode.children, el)));
      revelar.observe(el);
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

  /* ================= cabeçalho ================= */
  var topo = $('[data-topo]');
  function rolar() { if (topo) topo.classList.toggle('solido', window.scrollY > 24); }
  rolar();
  window.addEventListener('scroll', rolar, { passive: true });

  /* ================= WhatsApp fixo ================= */
  // Fica em todas as páginas; só sai da frente enquanto a pessoa digita no celular
  // e sobe quando o aviso de cookies está aberto.
  var flutuante = $('[data-whats-flutuante]');
  var digitando = false;
  function atualizarFlutuante() {
    if (!flutuante) return;
    flutuante.classList.toggle('oculto', digitando && window.innerWidth < 1024);
    var aviso = banner && !banner.hidden && window.innerWidth < 1024 ? banner.offsetHeight + 12 : 0;
    flutuante.style.setProperty('--sobe', aviso + 'px');
  }
  var CAMPOS = 'input:not([type="radio"]):not([type="checkbox"]), select, textarea';
  document.addEventListener('focusin', function (e) { if (e.target.matches(CAMPOS)) { digitando = true; atualizarFlutuante(); } });
  document.addEventListener('focusout', function (e) { if (e.target.matches(CAMPOS)) { digitando = false; atualizarFlutuante(); } });
  window.addEventListener('resize', atualizarFlutuante, { passive: true });
  atualizarFlutuante();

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
      // Só depois da página pronta, para não disputar a internet com o texto e as fotos
      function comecar() { setTimeout(function () { obs.observe(v); }, 600); }
      if (document.readyState === 'complete') comecar(); else window.addEventListener('load', comecar);
      if (controle) controle.addEventListener('click', function () {
        pausadoPeloUsuario = !v.paused;
        if (v.paused) v.play(); else v.pause();
        controle.innerHTML = (v.paused ? '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M8 5.5v13l10-6.5-10-6.5Z"/></svg><span class="sr">Tocar vídeo e textos</span>'
          : '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><span class="sr">Pausar vídeo e textos</span>');
      });
    });
  }

  /* ================= mapa: carrega ao se aproximar ================= */
  $$('iframe[data-mapa]').forEach(function (f) {
    function por() { f.src = f.getAttribute('data-mapa'); }
    if (!('IntersectionObserver' in window)) { por(); return; }
    var o = new IntersectionObserver(function (it) { if (it[0].isIntersecting) { o.disconnect(); por(); } }, { rootMargin: '500px 0px' });
    o.observe(f);
  });

  /* ================= título que troca de frase ================= */
  // O HTML já traz a 1ª frase; as outras entram aqui, escondidas do leitor de tela.
  var titulo = $('[data-frases]');
  if (titulo && !reduzido) {
    var frases = JSON.parse(titulo.getAttribute('data-frases'));
    titulo.classList.add('troca');
    titulo.innerHTML = frases.map(function (f, i) {
      return '<span class="frase' + (i ? '' : ' ativa primeira') + '"' + (i ? ' aria-hidden="true"' : '') + '>' + f.split(' ').map(function (p, n) {
        return '<span class="palavra" style="--n:' + n + '">' + esc(p) + '</span>';
      }).join(' ') + '</span>';
    }).join('');
    var itens = $$('.frase', titulo), vez = 0, heroVisivel = true, tituloParado = false;
    var pausaHero = $('[data-video-controle]');
    setInterval(function () {
      if (tituloParado || !heroVisivel || document.hidden) return;
      itens.forEach(function (x) { x.classList.remove('saindo', 'primeira'); });
      itens[vez].classList.remove('ativa');
      itens[vez].classList.add('saindo');
      vez = (vez + 1) % itens.length;
      itens[vez].classList.add('ativa');
    }, 4200);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { heroVisivel = e[0].isIntersecting; }).observe(titulo);
    if (pausaHero) {
      pausaHero.hidden = false;
      pausaHero.addEventListener('click', function () {
        var v = $('[data-video]');
        tituloParado = v && v.src ? v.paused : !tituloParado;
      });
    }
  }

  /* ================= carrossel em loop infinito ================= */
  // Três cópias da fila: [cópia][original][cópia]. A posição anda sem parar e, ao passar de uma
  // volta completa, volta uma fila inteira para trás; como as cópias são iguais, ninguém percebe.
  $$('[data-carrossel]').forEach(function (k) {
    var trilho = $('[data-carrossel-trilho]', k), fila = $('.carrossel-fila', trilho), pausa = $('[data-carrossel-pausa]', k);
    var originais = Array.prototype.slice.call(fila.children);
    if (originais.length < 2) return;
    function copia(li) {
      var c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      $$('a', c).forEach(function (x) { x.setAttribute('tabindex', '-1'); });
      return c;
    }
    var antes = document.createDocumentFragment(), depois = document.createDocumentFragment();
    originais.forEach(function (li) { antes.appendChild(copia(li)); depois.appendChild(copia(li)); });
    fila.insertBefore(antes, originais[0]);
    fila.appendChild(depois);
    k.classList.add('em-loop');

    var volta = 0, passo = 0, pos = 0, falta = 0, livreAte = 0, tocando = false, antesDe = 0, quadro = 0;
    var visivel = false, mouse = false, foco = false, parado = reduzido;
    function margem() { return $('.carrossel-cabeca', k).getBoundingClientRect().left; }
    function medir() {
      var nova = originais[0].offsetLeft - fila.children[0].offsetLeft;
      if (!nova || nova === volta) return;
      pos = volta ? pos / volta * nova : nova - margem();
      volta = nova;
      passo = originais[1].offsetLeft - originais[0].offsetLeft;
      pintar();
    }
    function ajustar() { while (pos >= volta * 1.5) pos -= volta; while (pos < volta * .5) pos += volta; }
    // Parte inteira no scroll nativo, fração no transform: movimento liso em qualquer tela
    function pintar() {
      var i = Math.floor(pos);
      trilho.scrollLeft = i;
      fila.style.transform = 'translate3d(' + (i - pos).toFixed(2) + 'px,0,0)';
    }
    function andar(t) {
      quadro = requestAnimationFrame(andar);
      var dt = Math.min(50, t - (antesDe || t)); antesDe = t;
      if (tocando || t < livreAte) { pos = trilho.scrollLeft; return; }
      if (Math.abs(falta) > .5) {
        var d = falta * (1 - Math.exp(-dt / 110)); falta -= d; pos += d;
      } else {
        if (falta) { pos += falta; falta = 0; }
        if (parado || mouse || foco || (ficha && ficha.open)) {
          var ant = pos; ajustar(); pos = Math.round(pos); if (ant !== pos) pintar();
          return;
        }
        pos += dt * .042;
      }
      ajustar(); pintar();
    }
    function ligar() {
      var deve = visivel && !document.hidden;
      if (deve && !quadro) { antesDe = 0; quadro = requestAnimationFrame(andar); }
      if (!deve && quadro) { cancelAnimationFrame(quadro); quadro = 0; }
    }
    function mover(n) {
      livreAte = 0;
      if (Math.abs(falta) < .5) pos = Math.max(pos, trilho.scrollLeft);
      var alvo = volta - margem();
      // encaixa o próximo card na margem esquerda da página
      var rel = (pos + falta - alvo) / passo;
      var destino = n > 0 ? Math.floor(rel + .02) + 1 : Math.ceil(rel - .02) - 1;
      falta = alvo + destino * passo - pos;
      if (reduzido) { pos += falta; falta = 0; ajustar(); pintar(); }
    }
    function rotulo() {
      pausa.innerHTML = parado
        ? '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M8 5.5v13l10-6.5-10-6.5Z"/></svg><span class="sr">Retomar movimento</span>'
        : '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><span class="sr">Pausar movimento</span>';
    }
    function mao(ms) { falta = 0; fila.style.transform = ''; livreAte = performance.now() + ms; }
    trilho.addEventListener('touchstart', function () { pos = trilho.scrollLeft; ajustar(); trilho.scrollLeft = pos; tocando = true; mao(0); }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (ev) { trilho.addEventListener(ev, function () { tocando = false; mao(1400); }, { passive: true }); });
    trilho.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) mao(900); }, { passive: true });
    // Enquanto a inércia do dedo ainda corre, espera ela acabar
    trilho.addEventListener('scroll', function () { var agora = performance.now(); if (agora < livreAte) livreAte = Math.max(livreAte, agora + 700); }, { passive: true });
    trilho.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') mouse = true; });
    trilho.addEventListener('pointerleave', function () { mouse = false; });
    trilho.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) { foco = true; falta = 0; requestAnimationFrame(function () { pos = trilho.scrollLeft; }); } });
    trilho.addEventListener('focusout', function () { foco = false; });
    trilho.addEventListener('keydown', function (e) {
      if (e.target !== trilho) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); }
    });
    $('[data-carrossel-ant]', k).addEventListener('click', function () { mover(-1); });
    $('[data-carrossel-prox]', k).addEventListener('click', function () { mover(1); });
    pausa.addEventListener('click', function () { parado = !parado; rotulo(); });
    document.addEventListener('visibilitychange', ligar);
    window.addEventListener('resize', medir, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (it) { visivel = it[0].isIntersecting; ligar(); }).observe(trilho);
      // Carrega as fotos da fila inteira um pouco antes, para nenhum card entrar em branco
      var perto = new IntersectionObserver(function (it) {
        if (!it[0].isIntersecting) return;
        perto.disconnect();
        $$('img', fila).forEach(function (i) { i.loading = 'eager'; });
      }, { rootMargin: '700px 0px' });
      perto.observe(trilho);
    }
    rotulo(); medir();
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
        rastrear('form_submit', Object.assign({ metodo: 'whatsapp' }, info));
        mostrarSucesso(form, dados);
        // Celular: vai direto para o aplicativo na mesma tela (aba nova pode ser bloqueada). Computador: aba nova.
        var destino = linkWhats(mensagemLead(dados));
        if (window.matchMedia('(pointer: coarse)').matches) location.href = destino;
        else window.open(destino, '_blank', 'noopener');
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
    $('[data-ficha-url]', ficha).hidden = !!im.semValor;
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
      $$('.listagem li[data-imovel]').forEach(function (li) {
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
