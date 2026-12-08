/* 迷迷带路：只从星图留言主动进入，不读写 URL、配乐或存档。 */
(function () {
  'use strict';
  const entry = document.querySelector('.eternity-entry');
  const dialog = document.getElementById('mem-eternity');
  if (!entry || !dialog || typeof dialog.showModal !== 'function') return;
  const stops = Array.from(dialog.querySelectorAll('.eternity-stop'));
  const note = dialog.querySelector('[data-eternity-note]');
  const count = dialog.querySelector('[data-eternity-count]');
  const title = dialog.querySelector('h2');
  const exits = Array.from(dialog.querySelectorAll('[data-eternity-close]'));
  const panorama = dialog.querySelector('.eternity-panorama');
  const keepsake = dialog.querySelector('.eternity-keepsake');
  const reset = dialog.querySelector('.eternity-reset');
  if (stops.length !== 3 || !note || !count || !title || !exits.length || !keepsake || !reset) return;

  const initial = note.textContent;
  let openingY = 0;
  const visited = new Set();

  function update() {
    count.textContent = visited.size + ' / ' + stops.length;
    const done = visited.size === stops.length;
    keepsake.hidden = !done;
    reset.hidden = !done;
  }

  entry.addEventListener('click', () => {
    if (dialog.open) return;
    openingY = window.scrollY;
    dialog.showModal();
    dialog.scrollTop = 0;
    title.focus({ preventScroll: true });
  });
  exits.forEach((button) => button.addEventListener('click', () => dialog.close()));
  if (panorama) {
    const showArt = () => panorama.parentElement.toggleAttribute('data-illustrated', panorama.naturalWidth > 0);
    panorama.addEventListener('load', showArt);
    if (panorama.complete) showArt();
  }
  dialog.addEventListener('close', () => {
    if (entry.getClientRects().length) {
      entry.focus({ preventScroll: true });
      window.scrollTo({ top: openingY, behavior: 'instant' });
    }
  });
  stops.forEach((button) => button.addEventListener('click', () => {
    const place = button.querySelector('.eternity-stop-name').textContent;
    visited.add(button.dataset.stop);
    dialog.dataset.location = button.dataset.stop;
    stops.forEach((stop) => stop.removeAttribute('aria-current'));
    button.setAttribute('aria-current', 'location');
    button.setAttribute('aria-pressed', 'true');
    note.textContent = place + '：' + button.dataset.note +
      (visited.size === stops.length ? ' 三处都到过啦，旅笺已留下。' : '');
    update();
  }));
  reset.addEventListener('click', () => {
    visited.clear();
    delete dialog.dataset.location;
    stops.forEach((button) => {
      button.setAttribute('aria-pressed', 'false');
      button.removeAttribute('aria-current');
    });
    note.textContent = initial;
    update();
    stops[0].focus();
  });
  entry.hidden = false;
}());
