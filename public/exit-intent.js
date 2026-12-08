(function () {
  'use strict';

  // No se muestra en la página de conversión ni en páginas legales/técnicas sin intención comercial.
  // Se normaliza la ruta por si se sirve sin pasar por las reglas de nginx (ej. en pruebas locales).
  var path = location.pathname.replace(/\/index\.html?$/, '').replace(/\/$/, '') || '/';
  var EXCLUDED_PATHS = ['/contacto', '/aviso-legal', '/politica-de-privacidad', '/politica-de-cookies', '/llms'];
  if (EXCLUDED_PATHS.indexOf(path) !== -1) return;

  var STORAGE_KEY = 'exitPopupShownAt';
  var COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 días

  function cooldownActive() {
    try {
      var shownAt = localStorage.getItem(STORAGE_KEY);
      return shownAt && (Date.now() - Number(shownAt)) < COOLDOWN_MS;
    } catch (e) {
      return false; // navegación privada u otro fallo: no bloquea el popup
    }
  }

  if (cooldownActive()) return;

  // En la sección de lecturas de oráculo el aviso ayuda a elegir lectura, en lugar de ofrecer la consulta gratuita.
  var IS_ORACULO = path === '/lectura-de-oraculo' || path.indexOf('/lectura-de-oraculo/') === 0;
  var COPY = IS_ORACULO ? {
    msg: 'Hola Luisa, vengo del aviso de tu web y quiero que me ayudes a elegir una lectura de oráculo.',
    badge: 'Lecturas de oráculo',
    title: '¿Te ayudo a elegir tu lectura?',
    text: 'Cuéntame qué estás viviendo y te recomiendo la lectura que mejor encaja. 15 €, en imágenes y audios en 24-48 h.',
    cta: 'Ayúdame a elegir',
    trust: 'Te respondo yo misma, Luisa',
    popup: 'exit_oraculo'
  } : {
    msg: 'Hola Luisa, vengo del aviso de tu web y quiero reservar la consulta gratuita de 30 minutos.',
    badge: 'Consulta gratuita',
    title: '¿Hablamos 30 minutos, sin coste?',
    text: 'Reserva aquí tu consulta gratuita de 30 minutos por videollamada. Me cuentas qué te trae por aquí y te digo con sinceridad si puedo ayudarte. Sin compromiso.',
    cta: 'Quiero mi consulta gratuita',
    trust: 'Te respondo yo misma, Luisa · Sin compromiso',
    popup: 'exit_consulta_gratuita'
  };

  var CTA_HREF = 'https://wa.me/34616054001?text=' + encodeURIComponent(COPY.msg);

  function track(name) {
    try { if (typeof gtag === 'function') gtag('event', name, { send_to: 'G-F4LRB81MPV', popup: COPY.popup }); } catch (e) {}
  }

  var startTime = Date.now();
  var armed = false;
  var shown = false;
  var lastFocusedEl = null;
  var lastScrollY = window.scrollY;

  function checkArmed() {
    if (armed) return;
    var elapsed = Date.now() - startTime;
    if (elapsed > 8000) {
      armed = true;
    }
  }

  function buildPopup() {
    var overlay = document.createElement('div');
    overlay.className = 'exit-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'exit-popup-title');
    overlay.innerHTML =
      '<div class="exit-card">' +
        '<button type="button" class="exit-close" aria-label="Cerrar"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>' +
        '<div class="exit-icon">' +
          '<img src="/assets/images/luisa-corral-retrato-sobre-mi-640w.webp" alt="Luisa Corral" width="72" height="72" loading="eager" decoding="async">' +
          '<span class="exit-icon-badge"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i></span>' +
        '</div>' +
        '<span class="exit-badge">' + COPY.badge + '</span>' +
        '<h2 class="exit-title" id="exit-popup-title">' + COPY.title + '</h2>' +
        '<p class="exit-subtitle">' + COPY.text + '</p>' +
        '<a href="' + CTA_HREF + '" target="_blank" rel="noopener noreferrer nofollow" class="exit-cta" id="exit-popup-cta">' +
          '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> ' + COPY.cta +
        '</a>' +
        '<button type="button" class="exit-secondary">No, gracias, seguir navegando</button>' +
        '<div class="exit-trust"><i class="fa-solid fa-star" aria-hidden="true"></i><span>' + COPY.trust + '</span></div>' +
      '</div>';
    document.body.appendChild(overlay);
    return overlay;
  }

  var overlay;

  function trapFocus(e) {
    if (e.key !== 'Tab' || !overlay) return;
    var focusable = overlay.querySelectorAll('button, a[href]');
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function closePopup() {
    if (!overlay) return;
    try { localStorage.setItem(STORAGE_KEY, String(Date.now())); } catch (e) {}
    overlay.remove();
    document.body.classList.remove('lc-exit-open');
    document.removeEventListener('keydown', onKeydown);
    overlay = null;
    if (lastFocusedEl && lastFocusedEl.focus) lastFocusedEl.focus();
  }

  function onKeydown(e) {
    if (e.key === 'Escape') closePopup();
    else trapFocus(e);
  }

  function showPopup() {
    if (shown || overlay) return;
    shown = true;
    lastFocusedEl = document.activeElement;
    overlay = buildPopup();
    overlay.classList.add('is-visible');
    track('popup_view');
    document.body.classList.add('lc-exit-open');

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closePopup();
    });
    overlay.querySelector('.exit-close').addEventListener('click', closePopup);
    overlay.querySelector('.exit-secondary').addEventListener('click', closePopup);
    overlay.querySelector('#exit-popup-cta').addEventListener('click', function () {
      track('popup_click');
      // La conversión de Google Ads la dispara el listener común de js/cookie-consent.js.
      closePopup();
    });
    document.addEventListener('keydown', onKeydown);
    // El overlay ya es display:flex (is-visible) en este punto, así que el foco sí se aplica.
    overlay.querySelector('.exit-close').focus();
  }

  // --- Disparador desktop: el ratón sale por arriba del viewport ---
  document.addEventListener('mouseout', function (e) {
    checkArmed();
    if (armed && !shown && e.clientY <= 0 && !e.relatedTarget) showPopup();
  });

  // --- Disparadores móvil: scroll rápido hacia arriba cerca del principio, o inactividad ---
  var idleTimer = null;

  function resetIdleTimer() {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      checkArmed();
      if (armed && !shown) showPopup();
    }, 45000);
  }

  window.addEventListener('scroll', function () {
    checkArmed();
    var current = window.scrollY;
    var delta = lastScrollY - current;
    if (armed && !shown && delta > 50 && current < 600) showPopup();
    lastScrollY = current;
    resetIdleTimer();
  }, { passive: true });

  window.addEventListener('touchstart', resetIdleTimer, { passive: true });
  resetIdleTimer();
})();
