/* 编年史导航与人物档案；静态锚点在未启用脚本时仍可用。 */
(function () {
  'use strict';
  const archive = document.getElementById('echoes');
  if (!archive) return;

  const fold = document.getElementById('chronicle-fold');
  const jumps = Array.from(archive.querySelectorAll('.chronicle-jump a'));

  function revealDestination(hash) {
    if (!hash || hash === '#') return null;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return null; }
    const target = document.getElementById(id);
    if (!target || !fold?.contains(target)) return null;
    const entry = target.closest('.echoArchive-entry');
    if (!entry) return null;

    // Open all enclosing disclosures before an anchor scroll (including task-index links).
    let opened = false;
    for (let node = target; node && archive.contains(node); node = node.parentElement) {
      if (node.tagName === 'DETAILS' && !node.open) {
        node.open = true;
        opened = true;
      }
    }
    return { target, entry, opened };
  }

  function showHash() {
    const destination = revealDestination(window.location.hash);
    jumps.forEach((link) => {
      if (destination && link.hash === '#' + destination.entry.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (destination?.opened) destination.target.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  window.addEventListener('hashchange', showHash);
  showHash();

  document.addEventListener('click', (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || (link.target && link.target !== '_self')) return;
    revealDestination(link.hash);
    // Reopening the currently selected deep link doesn't fire hashchange.
    if (link.hash === window.location.hash) showHash();
  }, true);

  function handleStoryClick(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a');
    if (!link || !event.currentTarget.contains(link)) return;
    const id = link.dataset.archiveHeir;
    const data = window.AMPHOREUS;
    const modal = window.AMP && window.AMP.modal;
    if (!id || !data || !modal) return;
    const profile = data.heirs.find((heir) => heir.id === id) ||
      (data.thirteenth && data.thirteenth.id === id ? data.thirteenth : null);
    if (!profile) return;
    event.preventDefault();
    modal.open(profile, { trigger: link });
  }
  archive.addEventListener('click', handleStoryClick);
  document.getElementById('fire-map')?.addEventListener('click', handleStoryClick);
}());
