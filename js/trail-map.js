/* 逐火星图：切换导读和两个只由读者主动触发的彩蛋。 */
(function () {
  'use strict';
  const map = document.getElementById('fire-map');
  if (!map) return;
  const controls = map.querySelector('[data-trail-controls]');
  const shell = map.querySelector('.trail-shell');
  const stories = map.querySelector('[data-trail-stories]');
  if (!controls || !shell || !stories) return;
  const buttons = Array.from(controls.querySelectorAll('.trail-node[aria-controls]'));
  const panels = buttons.map((button) => document.getElementById(button.getAttribute('aria-controls')));
  if (!buttons.length || panels.some((panel) => !panel || !stories.contains(panel))) return;

  const narrow = window.matchMedia('(max-width: 760px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dawnIndex = panels.findIndex((panel) => panel.id === 'fire-dawn');
  const dawnNote = stories.querySelector('.trail-dawn-note');
  const secret = controls.querySelector('.trail-secret-star');
  const dawnClue = dawnNote && dawnNote.querySelector('.trail-dawn-clue');
  const returnLine = controls.querySelector('#trail-return-line');
  const spark = controls.querySelector('.trail-dawn-spark');
  const sparkHead = spark && spark.querySelector('.trail-dawn-head');
  const sparkTails = spark && Array.from(spark.querySelectorAll('.trail-dawn-tail'));
  let sparkFrame = null;
  let sparkOrigin = null;

  function stopSpark() {
    if (sparkFrame !== null) window.cancelAnimationFrame(sparkFrame);
    if (spark) spark.setAttribute('hidden', '');
    sparkFrame = sparkOrigin = null;
  }

  function activate(index, looped = false) {
    stopSpark();
    if (dawnNote) dawnNote.hidden = !looped;
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      panels[i].hidden = i !== index;
    });
  }

  function readPanel(index, instant = false) {
    const heading = panels[index].querySelector('h3');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    panels[index].scrollIntoView({ block: 'start', behavior: instant ? 'instant' : 'auto' });
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => {
    activate(i);
    if (narrow.matches) readPanel(i);
  }));

  function syncFromHash() {
    const index = panels.findIndex((panel) => '#' + panel.id === window.location.hash);
    if (index < 0) {
      stopSpark();
      return;
    }
    const needsScroll = panels[index].hidden;
    activate(index);
    // 浏览器在 hashchange 前尝试定位时，未选中的故事仍然隐藏。
    if (needsScroll) window.requestAnimationFrame(() => {
      if (!panels[index].hidden) panels[index].scrollIntoView({ block: 'start' });
    });
  }

  function finishLoop(hash) {
    activate(dawnIndex, true);
    // The return effect is the only path that discovers the second Easter egg.
    if (secret && secret.hidden && secret.dataset.ready === 'true') {
      secret.hidden = false;
      secret.classList.add('trail-secret-revealed');
      if (dawnClue) dawnClue.hidden = false;
    }
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    readPanel(dawnIndex, reducedMotion.matches);
  }

  function playLoop(link) {
    stopSpark();
    if (reducedMotion.matches || !returnLine || !sparkHead || !sparkTails?.length) {
      finishLoop(link.hash);
      return;
    }
    sparkOrigin = link;
    // On phones the map and the story stack, so bring the seam into view before lighting it.
    const seam = returnLine.getBoundingClientRect();
    if (narrow.matches || seam.top < 90 || seam.bottom > window.innerHeight) controls.scrollIntoView({ block: 'start', behavior: 'instant' });
    const length = returnLine.getTotalLength();
    const tail = length * .43;
    const duration = 900;
    const linger = 230;
    let start;
    function draw(now) {
      if (start === undefined) start = now;
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const position = Math.min(length, length * t);
      const point = returnLine.getPointAtLength(position);
      sparkHead.setAttribute('cx', point.x);
      sparkHead.setAttribute('cy', point.y);
      sparkTails.forEach((stroke) => {
        stroke.setAttribute('stroke-dasharray', tail + ' ' + (length + tail));
        stroke.setAttribute('stroke-dashoffset', tail - position);
      });
      spark.style.opacity = String(1 - Math.max(0, Math.min(1, (elapsed - duration) / linger)));
      spark.removeAttribute('hidden');
      if (elapsed < duration + linger) sparkFrame = window.requestAnimationFrame(draw);
      else finishLoop(link.hash);
    }
    sparkFrame = window.requestAnimationFrame(draw);
  }

  window.addEventListener('hashchange', syncFromHash);
  window.addEventListener('pagehide', stopSpark);
  window.addEventListener('wheel', stopSpark, { passive: true });
  window.addEventListener('touchstart', stopSpark, { passive: true });
  map.addEventListener('focusin', (event) => {
    if (sparkOrigin && event.target !== sparkOrigin) stopSpark();
  });

  stories.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link.classList.contains('trail-restart') && dawnIndex !== -1 && dawnNote) {
      event.preventDefault();
      playLoop(link);
      return;
    }
    const target = document.getElementById(link.getAttribute('href').slice(1));
    const details = target && target.closest('details');
    if (details) details.open = true;
  });

  const memNote = map.querySelector('#trail-mem-note');
  const memClose = memNote && memNote.querySelector('.trail-mem-close');
  if (secret && memNote && memClose) {
    function showMem(show) {
      stopSpark();
      secret.setAttribute('aria-expanded', String(show));
      memNote.hidden = !show;
      if (show) {
        memNote.tabIndex = -1;
        memNote.focus();
      } else {
        secret.focus({ preventScroll: true });
      }
    }
    secret.addEventListener('click', () => showMem(memNote.hidden));
    memClose.addEventListener('click', () => showMem(false));
    memNote.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        showMem(false);
      }
    });
    secret.dataset.ready = 'true';
    if (dawnClue) dawnClue.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || secret.hidden) return;
      event.preventDefault();
      secret.focus({ preventScroll: true });
      controls.scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'instant' : 'auto' });
    });
  }

  activate(0);
  syncFromHash();
  controls.hidden = false;
  shell.setAttribute('data-ready', '');
}());
