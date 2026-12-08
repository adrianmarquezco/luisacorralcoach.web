(function () {
  function getStored() {
    try {
      return localStorage.getItem('lc-cookie-consent') || localStorage.getItem('cookieConsent');
    } catch (e) {
      return null;
    }
  }

  function setStored(value) {
    try { localStorage.setItem('lc-cookie-consent', value); } catch (e) {}
  }

  function clearStored() {
    try {
      localStorage.removeItem('lc-cookie-consent');
      localStorage.removeItem('cookieConsent');
    } catch (e) {}
  }

  function updateConsent(state) {
    if (typeof gtag === 'function') {
      gtag('consent', 'update', {
        'ad_storage': state,
        'analytics_storage': state,
        'ad_user_data': state,
        'ad_personalization': state
      });
    }
  }

  function deleteTrackingCookies() {
    try {
      var host = location.hostname.replace(/^www\./, '');
      var domains = ['', '.' + host, '.www.' + host];
      document.cookie.split(';').forEach(function (c) {
        var name = c.split('=')[0].trim();
        if (!/^(_ga|_gid|_gcl_)/.test(name)) return;
        domains.forEach(function (d) {
          document.cookie = name + '=;Max-Age=0;path=/' + (d ? ';domain=' + d : '');
        });
      });
    } catch (e) {}
  }

  var BTN = 'padding:.5rem 1.25rem;border-radius:9999px;cursor:pointer;font-size:.875rem;' +
    'font-family:inherit;font-weight:600;white-space:nowrap;min-width:7rem;';

  function showBanner() {
    if (document.getElementById('lc-cookie-banner')) return;
    var banner = document.createElement('div');
    banner.id = 'lc-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Aviso de cookies');
    banner.innerHTML = [
      '<div style="position:fixed;bottom:0;left:0;right:0;background:#2D1B3D;color:#fff;',
      'padding:1rem 1.5rem;z-index:48;display:flex;flex-wrap:wrap;align-items:center;',
      'justify-content:space-between;gap:1rem;font-family:Nunito Sans,sans-serif;',
      'box-shadow:0 -4px 20px rgba(0,0,0,.4);">',
      '<p style="margin:0;font-size:.9rem;flex:1;min-width:200px;line-height:1.5">',
      'Usamos cookies propias y de terceros para mejorar tu experiencia de navegación. ',
      '<a href="/politica-de-cookies" style="color:#C9B3E0;text-decoration:underline">',
      'Política de cookies</a>',
      '</p>',
      '<div style="display:flex;gap:.75rem;flex-shrink:0">',
      '<button type="button" id="lc-cookie-reject" style="background:transparent;border:2px solid #C9B3E0;',
      'color:#fff;' + BTN + '">Rechazar</button>',
      '<button type="button" id="lc-cookie-accept" style="background:#7A5FA0;border:2px solid #7A5FA0;',
      'color:#fff;' + BTN + '">Aceptar</button>',
      '</div>',
      '</div>'
    ].join('');

    document.body.appendChild(banner);

    document.getElementById('lc-cookie-accept').addEventListener('click', function () {
      setStored('accepted');
      updateConsent('granted');
      banner.remove();
    });

    document.getElementById('lc-cookie-reject').addEventListener('click', function () {
      setStored('rejected');
      updateConsent('denied');
      deleteTrackingCookies();
      banner.remove();
    });
  }

  window.lcOpenCookieBanner = function () {
    clearStored();
    showBanner();
  };

  if (!getStored()) {
    if (document.body) {
      showBanner();
    } else {
      document.addEventListener('DOMContentLoaded', showBanner);
    }
  }
})();
(function () {
  var WA_PREFIX = 'https://wa.me/';
  var WA_CONTACT = /^https:\/\/wa\.me\/\d/;
  // Google Ads (AW-18254510015): etiquetas de conversión
  var ADS_WA = 'AW-18254510015/NnuGCO7OhMocEL_vtoBE';
  // Etiqueta de la conversión «Formulario de contacto»: pendiente de crearla en Google Ads.
  // Cuando exista, poner aquí 'AW-18254510015/XXXXXXXX'. Vacía = no se envía a Ads.
  var ADS_FORM = '';

  function pageLabel() {
    if (location.pathname === '/' || location.pathname === '/index.html') return 'la página de inicio';
    var h1 = document.querySelector('h1');
    var t = h1 ? (h1.textContent || '').replace(/\s+/g, ' ').trim() : '';
    if (!t) t = (document.title || '').split('|')[0].trim();
    if (t.length > 60) t = t.slice(0, 60).replace(/\s+\S*$/, '') + '…';
    return t || 'tu web';
  }

  function addWhatsAppText(a) {
    var href = a.getAttribute('href') || '';
    if (!WA_CONTACT.test(href) || /[?&]text=/.test(href)) return;
    var msg = 'Hola Luisa, vengo de tu web (' + pageLabel() + ') y me gustaría información.';
    a.setAttribute('href', href + (href.indexOf('?') === -1 ? '?' : '&') + 'text=' + encodeURIComponent(msg));
  }

  function prefillAll() {
    var links = document.querySelectorAll('a[href^="' + WA_PREFIX + '"]');
    for (var i = 0; i < links.length; i++) addWhatsAppText(links[i]);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', prefillAll);
  } else {
    prefillAll();
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var method = null;
    if (WA_CONTACT.test(href)) {
      addWhatsAppText(a);
      method = 'whatsapp';
    } else if (href.indexOf('tel:') === 0) {
      method = 'phone';
    } else if (href.indexOf('mailto:') === 0) {
      method = 'email';
    }
    if (method && typeof gtag === 'function') {
      gtag('event', 'generate_lead', { send_to: 'G-F4LRB81MPV', method: method });
      // Google Ads: conversión de WhatsApp para enlaces que no la disparan ya en su onclick
      // (barra fija móvil, popup de salida y cualquier enlace creado por JS).
      var oc = a.getAttribute('onclick') || '';
      if (method === 'whatsapp' && oc.indexOf('gtag_report_conversion') === -1) {
        gtag('event', 'conversion', { send_to: ADS_WA });
      }
    }
  }, true);

  // ---- Formularios (Formspree): envío sin salir de la página y medición fiable ----
  // Con el plan gratuito de Formspree el campo _next no redirige a la web, así que la
  // conversión basada en ?enviado=1 no llegaba a dispararse. Enviamos por fetch y medimos aquí.
  var FORM_MSG = {
    form: '¡Gracias! He recibido tu mensaje y te responderé lo antes posible.',
    newsletter: '¡Gracias por suscribirte! Pronto recibirás contenido en tu correo.'
  };
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.action || form.action.indexOf('formspree.io') === -1 || !window.fetch) return;
    e.preventDefault();
    var next = form.querySelector('input[name="_next"]');
    var kind = next && /newsletter/.test(next.value) ? 'newsletter' : 'form';
    var btn = form.querySelector('[type="submit"]');
    if (btn) { btn.disabled = true; }
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('formspree ' + r.status);
        if (typeof gtag === 'function') {
          if (kind === 'newsletter') {
            gtag('event', 'sign_up', { send_to: 'G-F4LRB81MPV', method: 'newsletter' });
          } else {
            gtag('event', 'generate_lead', { send_to: 'G-F4LRB81MPV', method: 'form' });
            if (ADS_FORM) gtag('event', 'conversion', { send_to: ADS_FORM });
          }
        }
        var ok = document.createElement('div');
        ok.setAttribute('role', 'status');
        ok.setAttribute('tabindex', '-1');
        ok.style.cssText = 'background:#2D1B3D;color:#fff;padding:1.25rem 1.5rem;border-radius:1rem;text-align:center;font-weight:600';
        ok.textContent = FORM_MSG[kind];
        form.parentNode.replaceChild(ok, form);
        try { ok.focus(); } catch (err) {}
      })
      .catch(function () {
        // Si falla el envío por fetch, se envía de la forma tradicional.
        if (btn) { btn.disabled = false; }
        HTMLFormElement.prototype.submit.call(form);
      });
  });
})();
