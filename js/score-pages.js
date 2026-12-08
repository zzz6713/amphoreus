/* Official OST player for the public Pages build only. */
(() => {
  const dock = document.querySelector('.scoreDock--stream');
  if (!dock) return;
  const details = dock.querySelector('details');
  const label = dock.querySelector('[data-stream-label]');
  const mount = dock.querySelector('[data-stream-frame]');
  const fallback = dock.querySelector('[data-stream-fallback]');
  const links = new Map([...dock.querySelectorAll('[data-stream-pick]')].map(a => [a.dataset.streamPick,a]));
  const mode = dock.querySelector('[data-stream-source]');
  const hint = dock.querySelector('[data-stream-hint]');
  let current = '2', frame = null, provider = 'youtube';
  function render(key, autoplay) {
    const track = links.get(key);
    if (!track) return;
    const unchanged = frame && current === key;
    current = key;
    for (const [id,a] of links) {
      if (id === key) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }
    fallback.href = track.href;
    if (unchanged) return;
    const video = track.dataset.video;
    if (!/^[A-Za-z0-9_-]{11}$/.test(video)) return;
    frame = document.createElement('iframe');
    frame.title = 'HOYO-MiX · ' + track.textContent;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    if (provider === 'apple') {
      const apple = new URL(track.href);
      frame.src = 'https://embed.music.apple.com' + apple.pathname;
    } else {
      frame.src = 'https://www.youtube-nocookie.com/embed/' + video +
        '?playsinline=1&rel=0&autoplay=' + (autoplay ? '1' : '0');
    }
    mount.replaceChildren(frame);
  }
  mode.addEventListener('click', () => {
    provider = provider === 'youtube' ? 'apple' : 'youtube';
    mode.textContent = provider === 'apple' ? '切回 YouTube' : '改用 Apple Music 试听';
    hint.textContent = provider === 'apple' ? 'Apple Music 提供片段试听；收起即停止。' : '点播放器的 ▶ 开始；收起即停止。';
    frame = null;
    if (details.open) render(current, false);
  });
  details.addEventListener('toggle', () => {
    label.textContent = details.open ? '收起并停止' : '播放 · 选曲';
    if (details.open) {
      if (!frame) render(current, true);
    } else {
      mount.replaceChildren();
      frame = null;
    }
  });
  function choose(e) {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const key = e.currentTarget.dataset.streamPick || e.currentTarget.dataset.streamCue;
    if (!links.has(key)) return;
    e.preventDefault();
    details.open = true;
    render(key, true);
    if (e.currentTarget.dataset.streamCue) dock.querySelector('summary').focus({preventScroll:true});
  }
  for (const a of links.values()) a.addEventListener('click',choose);
  for (const a of document.querySelectorAll('[data-stream-cue]')) a.addEventListener('click',choose);
})();
