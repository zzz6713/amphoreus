/* 卡面先翻转，再打开独立的三页记忆弹窗。无脚本时仍可在原处阅读。 */
(function () {
  'use strict';
  const card = document.getElementById('flipCard');
  const pages = document.getElementById('cyrene-memories');
  const hint = document.getElementById('cyreneMemoryLink');
  if (!card || !pages || !hint) return;
  const dialog = document.createElement('dialog');
  if (typeof dialog.showModal !== 'function') return;

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'cyrene-dialog-close';
  close.textContent = '关闭';
  close.setAttribute('autofocus', '');
  dialog.id = 'cyreneMemoryDialog';
  dialog.className = 'cyrene-dialog';
  dialog.setAttribute('aria-labelledby', 'cyreneMemoryTitle');
  pages.removeAttribute('role');
  pages.removeAttribute('aria-labelledby');
  pages.before(dialog);
  dialog.append(close, pages);
  [card, hint].forEach((el) => {
    el.setAttribute('aria-haspopup', 'dialog');
    el.setAttribute('aria-controls', dialog.id);
  });

  const inner = card.querySelector('.flip-inner');
  const spoiler = pages.querySelector('.cyrene-memory-spoiler');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pending = null;
  let downOnBackdrop = false;
  function clearPending() {
    if (pending !== null) window.clearTimeout(pending);
    pending = null;
  }
  function openPages() {
    clearPending();
    if (dialog.open) return;
    if (spoiler) spoiler.open = false;
    dialog.showModal();
    pages.scrollTop = 0;
  }
  function openAfterFlip() {
    if (pending === null || !card.classList.contains('is-flipped')) return;
    openPages();
  }
  card.addEventListener('click', () => {
    clearPending();
    if (!card.classList.contains('is-flipped')) return;
    if (reduceMotion.matches || !inner) openPages();
    else pending = window.setTimeout(openAfterFlip, 1400);
  });
  if (inner) inner.addEventListener('transitionend', (event) => {
    if (event.target === inner && event.propertyName === 'transform') openAfterFlip();
  });

  const plainClick = (event) => !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
  hint.addEventListener('click', (event) => {
    if (!plainClick(event)) return;
    event.preventDefault();
    openPages();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('pointerdown', (event) => { downOnBackdrop = event.target === dialog; });
  dialog.addEventListener('click', (event) => {
    if (downOnBackdrop && event.target === dialog) dialog.close();
    downOnBackdrop = false;
    const link = event.target.closest('a[href^="#"]');
    if (link && plainClick(event)) dialog.close();
  });
  // 只让主动点击打开记忆；刷新、旧链接和浏览器恢复标签页都不触发。
  window.addEventListener('pagehide', () => {
    clearPending();
    if (dialog.open) dialog.close();
  });
}());
