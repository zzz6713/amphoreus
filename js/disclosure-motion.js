/* Manual activation animates; anchor-driven opens keep their native positioning. */
(function () {
  'use strict';
  if (!CSS.supports('selector(details::details-content)') ||
      !CSS.supports('interpolate-size', 'allow-keywords') ||
      !CSS.supports('transition-behavior', 'allow-discrete')) return;

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const active = new Map();

  function reset(details) {
    clearTimeout(active.get(details));
    active.delete(details);
    details.removeAttribute('data-disclosure-motion');
  }

  function resetPath(hash) {
    if (!hash || hash === '#') return;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const destination = document.getElementById(id);
    for (const details of active.keys()) {
      if (destination && details.contains(destination)) reset(details);
    }
  }

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    const target = event.target instanceof Element ? event.target : null;
    const link = target?.closest('a[href^="#"]');
    if (link) { resetPath(link.hash); return; }
    if (!motion.matches || target?.closest('a, button, input, select, textarea, label')) return;

    const summary = target?.closest('summary');
    const details = summary?.parentElement;
    if (!(details instanceof HTMLDetailsElement) || details.querySelector(':scope > summary') !== summary) return;
    clearTimeout(active.get(details));
    details.dataset.disclosureMotion = details.open ? 'closing' : 'opening';
    active.set(details, setTimeout(() => reset(details), 460));
  }, true);

  document.addEventListener('transitionend', (event) => {
    if (event.pseudoElement === '::details-content' &&
        event.propertyName === 'block-size' && active.has(event.target)) reset(event.target);
  });
  window.addEventListener('hashchange', () => resetPath(location.hash));
  motion.addEventListener('change', () => { for (const details of active.keys()) reset(details); });
}());
