/* 编年史导航与人物档案；静态锚点在未启用脚本时仍可用。 */
(function () {
  'use strict';
  const archive = document.getElementById('echoes');
  if (!archive) return;

  const jumps = Array.from(archive.querySelectorAll('.chronicle-jump a'));
  const details = Array.from(archive.querySelectorAll('details.echoArchive-entry'));
  const entryForHash = (hash) => details.find((entry) => '#' + entry.id === hash);
  function showHash() {
    const entry = entryForHash(window.location.hash);
    jumps.forEach((link) => {
      if (entry && link.hash === '#' + entry.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (entry) entry.open = true;
  }
  window.addEventListener('hashchange', showHash);
  showHash();

  function handleStoryClick(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a');
    if (!link || !event.currentTarget.contains(link)) return;
    if (event.currentTarget === archive && link.closest('.chronicle-jump, .chronicle-siblings')) {
      const entry = entryForHash(link.hash);
      if (entry) entry.open = true;
    }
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
