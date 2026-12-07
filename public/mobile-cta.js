(function () {
  'use strict';

  var path = location.pathname.replace(/\/index\.html?$/, '').replace(/\/$/, '') || '/';
  var EXCLUDED_PATHS = ['/contacto', '/aviso-legal', '/politica-de-privacidad', '/politica-de-cookies', '/llms'];
  if (EXCLUDED_PATHS.indexOf(path) !== -1) return;

  // En la sección de lecturas de oráculo la barra habla de las lecturas, no de la consulta gratuita.
  var IS_ORACULO = path === '/lectura-de-oraculo' || path.indexOf('/lectura-de-oraculo/') === 0;
  var COPY = IS_ORACULO ? {
    msg: 'Hola Luisa, vengo de tu web y quiero una lectura de oráculo.',
    title: 'Lecturas de oráculo · 15 €',
    sub: 'En imágenes y audios · 24‑48 h',
    label: 'Pedir una lectura de oráculo',
    cta: 'barra_movil_oraculo'
  } : {
    msg: 'Hola Luisa, vengo de tu web y quiero reservar la primera consulta gratuita de 30 minutos.',
    title: 'Primera consulta gratuita',
    sub: '30 min online · Sin compromiso',
    label: 'Reservar consulta gratuita',
    cta: 'barra_movil_consulta_gratuita'
  };

  var HREF = 'https://wa.me/34616054001?text=' + encodeURIComponent(COPY.msg);

  var css =
    '#lc-mcta{display:none}' +
    '@media (max-width:767px){' +
      '#lc-mcta{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:2147483646;align-items:center;gap:12px;' +
        'padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:#2D1B3D;color:#fff;' +
        'box-shadow:0 -4px 16px rgba(0,0,0,.18);transform:translateY(110%);transition:transform .25s ease;font-family:inherit}' +
      '#lc-mcta.is-on{transform:translateY(0)}' +
      '#lc-mcta .lc-mcta-text{flex:1;min-width:0;font-size:14px;line-height:1.25}' +
      '#lc-mcta .lc-mcta-text strong{display:block;font-size:15px}' +
      '#lc-mcta .lc-mcta-text span{color:#E5D9F2}' +
      '#lc-mcta a{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;background:#25D366;color:#0B2E1A;' +
        'font-weight:700;font-size:15px;padding:10px 16px;border-radius:9999px;text-decoration:none}' +
      '#lc-mcta a:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '#lc-mcta svg{width:18px;height:18px;fill:currentColor}' +
      'body.lc-mcta-on:not(.lc-mcta-hold){padding-bottom:72px}' +
      'body.lc-mcta-on:not(.lc-mcta-hold) a.fixed[href^="https://wa.me/"]{display:none !important}' +
      'body.lc-exit-open #lc-mcta,body.lc-mcta-hold #lc-mcta{display:none}' +
    '}';

  function track(name) {
    try { if (typeof gtag === 'function') gtag('event', name, { send_to: 'G-F4LRB81MPV', cta: COPY.cta }); } catch (e) {}
  }

  function init() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var bar = document.createElement('div');
    bar.id = 'lc-mcta';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', COPY.label);
    bar.innerHTML =
      '<div class="lc-mcta-text"><strong>' + COPY.title + '</strong><span>' + COPY.sub + '</span></div>' +
      '<a href="' + HREF + '" target="_blank" rel="noopener noreferrer nofollow">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.6-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>' +
        'WhatsApp' +
      '</a>';
    document.body.appendChild(bar);
    bar.querySelector('a').addEventListener('click', function () { track('mobile_bar_click'); });

    function syncCookieBanner() {
      document.body.classList.toggle('lc-mcta-hold', !!document.getElementById('lc-cookie-banner'));
    }
    syncCookieBanner();
    try { new MutationObserver(syncCookieBanner).observe(document.body, { childList: true }); } catch (e) {}

    var shown = false;
    function maybeShow() {
      if (shown) return;
      if (window.scrollY > 250) {
        shown = true;
        bar.classList.add('is-on');
        document.body.classList.add('lc-mcta-on');
        window.removeEventListener('scroll', maybeShow);
      }
    }
    window.addEventListener('scroll', maybeShow, { passive: true });
    maybeShow();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
