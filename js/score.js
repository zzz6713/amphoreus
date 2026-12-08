/* 星海留声：尝试播放开场曲；浏览器拦截时，等待用户主动点播。 */
(() => {
  'use strict';

  const dock = document.getElementById('scoreDock');
  if (!dock) return;
  const get = (id) => document.getElementById(id);
  const audio = get('scoreAudio');
  const panel = get('scorePanel');
  const expand = get('scoreExpand');
  const playButton = get('scorePlay');
  const seek = get('scoreSeek');
  const volume = get('scoreVolume');
  const status = get('scoreStatus');
  const tracks = [...dock.querySelectorAll('[data-score-src]')];
  if (!tracks.length) return;
  const storageKey = 'amphoreus.score.v1';
  let preferences = {};
  try { preferences = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
  const opener = Math.max(0, tracks.findIndex((track) => track.hasAttribute('data-score-opening')));
  let index = opener;
  let waitingForOpeningTap = false;
  let loadedIndex = -1;
  let playbackRequest = 0;
  const initialVolume = Number.isFinite(preferences.volume) ? preferences.volume : 45;
  volume.value = String(Math.min(100, Math.max(0, initialVolume)));
  audio.volume = Number(volume.value) / 100;

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({ volume: Number(volume.value) })); } catch {}
  }

  function format(seconds) {
    const s = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function refreshTime() {
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    seek.max = String(Math.floor(duration));
    seek.disabled = duration < 1;
    seek.value = String(duration ? Math.floor(audio.currentTime) : 0);
    get('scoreAt').textContent = format(audio.currentTime);
    get('scoreLength').textContent = format(duration);
    seek.setAttribute('aria-valuetext', format(audio.currentTime) + ' / ' + format(duration));
  }

  function refreshPlayback() {
    const playing = !audio.paused && !audio.ended;
    dock.classList.toggle('is-playing', playing);
    playButton.setAttribute('aria-label', playing ? '暂停' : '播放');
    playButton.title = playing ? '暂停' : '播放';
  }

  function refreshSelection() {
    tracks.forEach((track, i) => track.setAttribute('aria-pressed', String(i === index)));
    get('scoreTitle').textContent = tracks[index].querySelector('strong').textContent;
  }

  function setOpen(open) {
    panel.hidden = !open;
    expand.setAttribute('aria-expanded', String(open));
  }

  function playSelected(next = index, onLoad = false) {
    waitingForOpeningTap = false;
    const run = ++playbackRequest;
    index = (next + tracks.length) % tracks.length;
    const src = tracks[index].dataset.scoreSrc;
    status.textContent = '';
    if (loadedIndex !== index || audio.error) {
      loadedIndex = index;
      audio.src = src;
      get('scoreAt').textContent = '0:00';
      get('scoreLength').textContent = '0:00';
      seek.disabled = true;
      seek.value = '0';
      seek.max = '0';
    }
    refreshSelection();
    save();

    audio.play().catch((error) => {
      if (run !== playbackRequest || error.name === 'AbortError') return;
      const blocked = error.name === 'NotAllowedError';
      waitingForOpeningTap = onLoad && blocked;
      status.textContent = waitingForOpeningTap ? '点「播放」或「触碰永恒」开启配乐。' : blocked ? '浏览器阻止了播放，请再点一次播放。' : '这首曲目未能播放，请重试或选择另一首。';
      refreshPlayback();
    });
  }

  playButton.addEventListener('click', () => {
    if (audio.paused || audio.ended) playSelected();
    else { ++playbackRequest; audio.pause(); }
  });
  document.querySelector('.hero .scroll-cue')?.addEventListener('click', () => {
    if (waitingForOpeningTap && audio.paused) playSelected(opener);
  });
  expand.addEventListener('click', () => setOpen(panel.hidden));
  dock.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.stopPropagation();
      setOpen(false);
      expand.focus();
    }
  });
  get('scorePrevious').addEventListener('click', () => playSelected(index - 1));
  get('scoreNext').addEventListener('click', () => playSelected(index + 1));
  tracks.forEach((track, i) => track.addEventListener('click', () => playSelected(i)));
  document.querySelectorAll('[data-score-cue]').forEach((button) => {
    button.addEventListener('click', () => playSelected(Number(button.dataset.scoreCue) - 1));
  });

  seek.addEventListener('input', () => {
    if (!seek.disabled && Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value);
    refreshTime();
  });
  volume.addEventListener('input', () => { audio.volume = Number(volume.value) / 100; save(); });
  ['loadedmetadata', 'durationchange', 'timeupdate', 'emptied'].forEach((type) => audio.addEventListener(type, refreshTime));
  ['play', 'pause', 'playing', 'ended', 'emptied'].forEach((type) => audio.addEventListener(type, refreshPlayback));
  audio.addEventListener('ended', () => playSelected(index + 1));
  audio.addEventListener('error', () => {
    status.textContent = '这首曲目没有加载成功，可以重试或换一首。';
    refreshPlayback();
  });
  window.addEventListener('pagehide', () => { ++playbackRequest; audio.pause(); });
  refreshSelection();
  refreshPlayback();
  refreshTime();
  dock.hidden = false;
  playSelected(opener, true);
})();
