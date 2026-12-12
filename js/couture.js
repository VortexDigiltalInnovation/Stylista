/* Effetti del tema couture. Solo estetica: se questo file manca, l'app funziona uguale. */
(function () {
  'use strict';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };

  // Sipario, una volta per sessione
  try {
    if (!still && !sessionStorage.getItem('stylista_intro')) {
      sessionStorage.setItem('stylista_intro', '1');
      const intro = make('div', 'co-intro', '<i></i><i></i><b>Stylista</b>'); intro.setAttribute('aria-hidden', 'true');
      document.body.appendChild(intro); setTimeout(() => intro.remove(), 2300);
    }
  } catch (e) { }

  function cover() {
    const home = document.getElementById('panel-home');
    if (!home || home.querySelector('.co-cover')) return;
    const today = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
    home.prepend(make('div', 'co-cover', '<div class="co-date">' + today + '</div><p class="co-title">Il look<em>di oggi</em></p><div class="co-rule"></div>'));
  }

  // Le schede del pannello appena aperto entrano una dopo l'altra
  function cascade(panel) {
    if (still || !panel) return;
    [...panel.querySelectorAll('.co-cover, .card, .ui-stats, details')].filter(e => e.offsetParent).slice(0, 7).forEach((el, i) => {
      el.classList.remove('co-in'); void el.offsetWidth;
      el.style.animationDelay = (i * 90) + 'ms'; el.classList.add('co-in');
      el.addEventListener('animationend', ev => { if (ev.animationName === 'co-in') el.classList.remove('co-in'); }, { once: true });
    });
  }

  // Prima/dopo: la vecchia immagine si ritira da sinistra mentre sotto compare la nuova
  addEventListener('stylista:reveal', () => {
    const cv = document.getElementById('mkCanvas'); if (still || !cv || !cv.offsetWidth) return;
    const old = make('canvas', 'co-reveal'); old.width = cv.width; old.height = cv.height; old.getContext('2d').drawImage(cv, 0, 0);
    const box = cv.getBoundingClientRect(), par = cv.offsetParent.getBoundingClientRect();
    const pos = { left: (box.left - par.left) + 'px', top: (box.top - par.top) + 'px', height: box.height + 'px' };
    Object.assign(old.style, pos, { width: box.width + 'px' });
    const blade = make('div', 'co-blade'); Object.assign(blade.style, pos); blade.style.setProperty('--w', box.width + 'px');
    cv.parentNode.append(old, blade); setTimeout(() => { old.remove(); blade.remove(); }, 1600);
  });

  function init() {
    cover();
    document.querySelectorAll('.tabs [data-tab]').forEach(t => t.addEventListener('click', () => setTimeout(() => cascade(document.getElementById('panel-' + t.dataset.tab)), 30)));
    setTimeout(() => cascade(document.querySelector('[id^="panel-"].active')), still ? 0 : 1200);
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', init); else init();
})();
