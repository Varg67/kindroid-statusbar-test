// Status Bar screen: four fictional metrics, saved through the Kindroid file bridge with a browser backup.
// The data model is identical to v0.1.0 / v0.2.0 (schemaVersion 1). The look follows Clotheskin's UI rules:
// colours only from theme.css, own stroke icons, a screen-reader announcer instead of toasts, banners for problems.
(() => {
  'use strict';
  const APP_VERSION = '0.2.0';
  const PATH = 'status.json';
  const LOCAL_KEY = 'kindroid.status-bar.demo.v2';
  const THEME_KEY = 'kindroid.status-bar.theme';
  const THEMES = { warm: 'Warm (default)', sage: 'Sage green' };
  const METRICS = ['energy', 'mood', 'social', 'stress'];
  const DEFAULTS = Object.freeze({ energy: 74, mood: 86, social: 48, stress: 23 });
  const DELTA = Object.freeze({ energy: -4, mood: 2, social: -1, stress: 3 });
  const LOG_MAX = 6;

  // Own icon set (same style as Clotheskin's): 24x24, stroke-based, inherits colour through currentColor.
  const ICONS = {
    person: '<circle cx="12" cy="8.2" r="3.8"/><path d="M4.5 20.5c0-3.8 3.4-6 7.5-6s7.5 2.2 7.5 6"/>',
    bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
    smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c.9 1.4 2.1 2 3.5 2s2.6-.6 3.5-2M9.2 9.6v.3M14.8 9.6v.3"/>',
    users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 20c0-3.3 2.7-5.2 6-5.2s6 1.9 6 5.2"/><path d="M16 5.6a3.2 3.2 0 0 1 0 5.8M18 14.8c1.8.7 3 2.2 3 4.7"/>',
    pulse: '<path d="M3 12h4l2.2-5.5 4.4 11 2.2-5.5H21"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.4-4.2L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.4 4.2L20 15"/><path d="M20 20v-5h-5"/>',
    undo: '<path d="M4 5v5h5"/><path d="M4.8 10A8 8 0 1 1 6 16.5"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
    file: '<path d="M6.5 3.5H14l4 4v13H6.5z"/><path d="M14 3.5v4h4"/><path d="M9.5 12.5h5M9.5 16h5"/>',
    alert: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2v.1"/>',
  };

  const $ = (id) => document.getElementById(id);
  const now = () => new Date().toISOString();
  const makeInitial = () => ({ schemaVersion: 1, revision: 0, updatedAt: now(), values: { ...DEFAULTS } });
  const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
  const standalone = window.parent === window;

  let state = makeInitial(), localEnabled = false, hostSeen = false, isDirty = false;
  let initialRequestPending = false, writeTimer = 0;
  let expectedParentOrigin = '*';
  try {
    if (document.referrer) { const u = new URL(document.referrer); if (/^https?:$/.test(u.protocol)) expectedParentOrigin = u.origin; }
  } catch (_) { /* unknown parent origin */ }

  /** Fills every [data-icon] placeholder with its SVG (the markup is ours, never data). */
  function drawIcons() {
    for (const el of document.querySelectorAll('[data-icon]')) {
      const size = Number(el.getAttribute('data-size')) || 22;
      el.classList.add('icon');
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">${ICONS[el.getAttribute('data-icon')] || ICONS.person}</svg>`;
    }
  }

  // What a screen reader is told: a polite region that stays in the page (emptied first, so the same text is read again).
  const live = document.createElement('div');
  live.className = 'sr-only'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  function announce(text) { live.textContent = ''; setTimeout(() => { live.textContent = text; }, 30); }

  /** A warning or a problem on the card, with an optional button. `null` hides it. */
  function showBanner(notice) {
    const b = $('banner'), btn = $('banner-btn');
    if (!notice) { b.hidden = true; return; }
    b.className = `banner ${notice.kind}`;
    $('banner-text').textContent = notice.text;
    btn.hidden = !notice.button;
    btn.textContent = notice.button || '';
    btn.onclick = notice.onClick || null;
    b.hidden = false;
    if (notice.kind === 'error') announce(notice.text);
  }

  function valid(s) {
    return !!s && typeof s === 'object' && !Array.isArray(s) && s.schemaVersion === 1 &&
      Number.isSafeInteger(s.revision) && s.revision >= 0 &&
      typeof s.updatedAt === 'string' && Number.isFinite(Date.parse(s.updatedAt)) &&
      !!s.values && typeof s.values === 'object' && !Array.isArray(s.values) &&
      Object.keys(s.values).length === 4 && METRICS.every((k) => Number.isInteger(s.values[k]) && s.values[k] >= 0 && s.values[k] <= 100);
  }
  function copyState(s) { return { schemaVersion: 1, revision: s.revision, updatedAt: s.updatedAt, values: { ...s.values } }; }

  function log(message) {
    const item = document.createElement('li'), tm = document.createElement('time');
    item.textContent = message;
    tm.dateTime = now();
    tm.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    item.appendChild(tm);
    $('log').prepend(item);
    while ($('log').children.length > LOG_MAX) $('log').lastElementChild.remove();
  }

  function showValue(m, value) {
    $(`${m}-value`).textContent = `${value}%`;
    $(m).setAttribute('aria-valuetext', `${value}%`);
  }
  function render() {
    for (const m of METRICS) { $(m).value = String(state.values[m]); showValue(m, state.values[m]); }
    $('revision').textContent = String(state.revision);
    $('updated').dateTime = state.updatedAt;
    $('updated').textContent = new Date(state.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function persistLocal() {
    if (!localEnabled) return;
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(state)); } catch (_) { localEnabled = false; updateStatus(); }
  }
  function postKin(message) {
    if (standalone) return false;
    try { window.parent.postMessage(message, expectedParentOrigin); return true; } catch (_) { return false; }
  }
  function updateStatus() {
    $('host-status').textContent = hostSeen ? 'Bridge responded' : standalone ? 'Standalone preview' : 'Awaiting response';
    $('host-status').className = hostSeen ? 'good' : standalone ? 'warn' : '';
    $('storage-status').textContent = hostSeen ? 'Kindroid files (+ local backup)' : localEnabled ? 'Browser local storage' : 'Session only';
  }
  function scheduleHostWrite() {
    if (standalone) return;
    clearTimeout(writeTimer);
    writeTimer = setTimeout(() => { postKin({ kin: 'files.write', path: PATH, body: JSON.stringify(state) }); }, 140);
  }
  function commit(values, label) {
    state = { schemaVersion: 1, revision: state.revision + 1, updatedAt: now(), values: { ...values } };
    isDirty = true;
    persistLocal(); render(); log(label); scheduleHostWrite();
  }
  function readSaved() {
    if (standalone) { log('Standalone mode: using browser storage.'); announce('No Kindroid bridge in a standalone preview.'); return; }
    initialRequestPending = true;
    if (!postKin({ kin: 'files.read', path: PATH })) { initialRequestPending = false; log('Could not request Kindroid file.'); }
    else log('Requested status.json from Kindroid.');
  }
  function receive(event) {
    if (standalone || event.source !== window.parent) return;
    if (expectedParentOrigin !== '*' && event.origin !== expectedParentOrigin) return;
    const d = event.data;
    if (!d || typeof d !== 'object' || !['files.read', 'files.write'].includes(d.kin)) return;
    if (d.path !== undefined && d.path !== PATH) return;
    hostSeen = true; updateStatus();
    if (d.kin === 'files.read') {
      if (!initialRequestPending) return;
      initialRequestPending = false;
      if (d.ok === false) { log('Kindroid read failed; kept current demo data.'); return; }
      let saved;
      try { saved = typeof d.body === 'string' ? JSON.parse(d.body) : d.body; } catch (_) { log('Invalid Kindroid JSON ignored.'); return; }
      if (!valid(saved)) { log('No valid saved state. Keeping demo values.'); return; }
      // Never replace user edits made while a read request was in flight.
      if (isDirty) { log('Saved state arrived after edits; current values preserved.'); scheduleHostWrite(); return; }
      state = copyState(saved); persistLocal(); render(); log('Restored values from Kindroid files.');
      announce('Saved values restored.');
    }
    if (d.kin === 'files.write') {
      if (d.ok === false) {
        log('Kindroid write failed. Browser backup retained.');
        showBanner({ kind: 'error', text: 'Kindroid did not save the values. They are kept in this browser for now.', button: 'Try again', onClick: () => { showBanner(null); scheduleHostWrite(); } });
      } else {
        log('Kindroid file write acknowledged.');
        if ($('banner').classList.contains('error')) showBanner(null);
      }
    }
  }
  function exportJSON() {
    const payload = JSON.stringify(state, null, 2), blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = 'status-bar-state.json';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    log('Exported JSON snapshot.'); announce('JSON export requested.');
  }

  /** Theme, as in Clotheskin: the stock warm palette or Sage green. Kept in the browser when it can be. */
  function applyTheme(id) {
    if (id === 'sage') document.documentElement.setAttribute('data-theme', 'sage');
    else document.documentElement.removeAttribute('data-theme');
  }
  function loadTheme() {
    let id = 'warm';
    try { const saved = localStorage.getItem(THEME_KEY); if (saved && Object.prototype.hasOwnProperty.call(THEMES, saved)) id = saved; } catch (_) { /* no storage in this frame */ }
    applyTheme(id);
    $('theme-pick').value = id;
  }
  function pickTheme(id) {
    if (!Object.prototype.hasOwnProperty.call(THEMES, id)) return;
    applyTheme(id);
    try { localStorage.setItem(THEME_KEY, id); } catch (_) { /* the choice lasts for this session only */ }
  }

  function init() {
    document.body.appendChild(live);
    drawIcons();
    loadTheme();
    $('version').textContent = `Status Bar ${APP_VERSION}`;
    try {
      localStorage.setItem('__status_bar_test__', '1'); localStorage.removeItem('__status_bar_test__'); localEnabled = true;
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) { const s = JSON.parse(raw); if (valid(s)) state = copyState(s); }
    } catch (_) { localEnabled = false; }
    render(); updateStatus(); log('Status Bar sandbox loaded.');
    for (const m of METRICS) {
      const input = $(m);
      input.addEventListener('input', () => showValue(m, input.value));
      input.addEventListener('change', () => commit({ ...state.values, [m]: clamp(Number(input.value)) }, `${m[0].toUpperCase() + m.slice(1)} set to ${input.value}%.`));
    }
    $('tick').addEventListener('click', () => {
      const values = {};
      for (const m of METRICS) values[m] = clamp(state.values[m] + DELTA[m]);
      commit(values, 'Applied deterministic demo tick.'); announce('Demo tick applied.');
    });
    $('reset').addEventListener('click', () => { commit({ ...DEFAULTS }, 'Reset sample metrics.'); announce('Sample values restored.'); });
    $('export').addEventListener('click', exportJSON);
    $('read').addEventListener('click', () => {
      if (isDirty) { showBanner({ kind: 'warn', text: 'You changed the values since the panel opened. Reopen the panel to read the saved state without overwriting your edits.', button: 'OK', onClick: () => showBanner(null) }); return; }
      readSaved();
    });
    $('clear').addEventListener('click', () => { $('log').replaceChildren(); log('Activity log cleared.'); });
    $('theme-pick').addEventListener('change', (ev) => pickTheme(ev.target.value));
    window.addEventListener('message', receive);
    if (!standalone) readSaved();
  }
  init();
})();
