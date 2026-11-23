// Status Bar screen: four metrics shown as 10-segment glass bars, read from status.json through the Kindroid file
// bridge (with a browser backup). The companion is meant to keep them up to date; editing by hand is an option in
// Settings. A bar can open into the sub-bars it is tied to: energy (satiety, hydration, rest, health, hygiene),
// social (closeness, social battery, friends, feeling heard) and romance (affection, attraction, security). Romance
// is shown only when the relationship is set to Partner. Data model: schemaVersion 2 (seventeen values); a
// schemaVersion 1 file (four values) is still read and upgraded. The look follows Clotheskin's UI rules: colours only from theme.css, own stroke icons, a screen-reader announcer instead of toasts, banners.
(() => {
  'use strict';
  const APP_VERSION = '0.2.0';
  const PATH = 'status.json';
  const LOCAL_KEY = 'kindroid.status-bar.demo.v2';
  const THEME_KEY = 'kindroid.status-bar.theme';
  const EDIT_KEY = 'kindroid.status-bar.edit';
  const RELATION_KEY = 'kindroid.status-bar.relationship';
  const RELATIONS = { friend: 'Friend', partner: 'Partner (romance)' };
  const SEGMENTS = 10; // one segment per 10%
  const THEMES = { warm: 'Warm (default)', sage: 'Sage green' };
  const SCHEMA = 2;
  const METRICS_V1 = ['energy', 'mood', 'social', 'stress'];
  // Every value, in screen order. Sub-bars follow their bar and are all higher-is-better.
  const METRICS = ['energy', 'satiety', 'hydration', 'rest', 'health', 'hygiene', 'mood',
    'social', 'closeness', 'socialBattery', 'friends', 'heard',
    'romance', 'affection', 'attraction', 'security', 'stress'];
  const DEFAULTS = Object.freeze({
    energy: 74, satiety: 68, hydration: 57, rest: 62, health: 90, hygiene: 75, mood: 86,
    social: 48, closeness: 72, socialBattery: 55, friends: 40, heard: 66,
    romance: 64, affection: 70, attraction: 58, security: 66, stress: 23,
  });
  const DELTA = Object.freeze({
    energy: -4, satiety: -3, hydration: -5, rest: -2, health: -1, hygiene: -4, mood: 2,
    social: -1, closeness: -1, socialBattery: -3, friends: -2, heard: -1,
    romance: -1, affection: -2, attraction: -1, security: 0, stress: 3,
  });
  const LABELS = {
    energy: 'Energy', satiety: 'Satiety', hydration: 'Hydration', rest: 'Rest', health: 'Health', hygiene: 'Hygiene', mood: 'Mood',
    social: 'Social', closeness: 'Closeness', socialBattery: 'Social battery', friends: 'Friends', heard: 'Feeling heard',
    romance: 'Romance', affection: 'Affection', attraction: 'Attraction', security: 'Security', stress: 'Stress',
  };
  const LOG_MAX = 6;

  // Own icon set (same style as Clotheskin's): 24x24, stroke-based, inherits colour through currentColor.
  const ICONS = {
    person: '<circle cx="12" cy="8.2" r="3.8"/><path d="M4.5 20.5c0-3.8 3.4-6 7.5-6s7.5 2.2 7.5 6"/>',
    bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
    smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c.9 1.4 2.1 2 3.5 2s2.6-.6 3.5-2M9.2 9.6v.3M14.8 9.6v.3"/>',
    users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 20c0-3.3 2.7-5.2 6-5.2s6 1.9 6 5.2"/><path d="M16 5.6a3.2 3.2 0 0 1 0 5.8M18 14.8c1.8.7 3 2.2 3 4.7"/>',
    pulse: '<path d="M3 12h4l2.2-5.5 4.4 11 2.2-5.5H21"/>',
    chef: '<path d="M7.5 14.5a3.4 3.4 0 0 1-.6-6.7 4.4 4.4 0 0 1 8.3-1.6 3.5 3.5 0 0 1 2.4 6.6"/><path d="M7.5 12.2v7.3h9v-7.3"/><path d="M7.5 16.6h9"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', // Clotheskin's moon
    health: '<path d="M12 20s-7.8-4.7-7.8-10.4A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.8 2.4C19.8 15.3 12 20 12 20z"/><path d="M7.4 12.4h2.3l1.2-2.2 2.2 4.4 1.2-2.2h2.3"/>',
    hygiene: '<path d="M11 4.5S5.5 10.6 5.5 14.4a5.5 5.5 0 0 0 11 0C16.5 10.6 11 4.5 11 4.5z"/><path d="M8.6 15a2.6 2.6 0 0 0 2 2.2"/><path d="M19 3v4M17 5h4"/>',
    closeness: '<path d="M10 19.5s-6-3.6-6-8A3.3 3.3 0 0 1 10 9.6a3.3 3.3 0 0 1 6 1.9c0 4.4-6 8-6 8z"/><path d="M17.6 9.6s-2.8-1.7-2.8-3.8A1.6 1.6 0 0 1 17.6 5a1.6 1.6 0 0 1 2.8.8c0 2.1-2.8 3.8-2.8 3.8z"/>',
    friends: '<circle cx="12" cy="7.6" r="2.6"/><path d="M7.5 19c0-2.7 2-4.5 4.5-4.5s4.5 1.8 4.5 4.5"/><circle cx="5.6" cy="10" r="2"/><path d="M2.2 18.6c0-2 1.3-3.4 3.2-3.6"/><circle cx="18.4" cy="10" r="2"/><path d="M21.8 18.6c0-2-1.3-3.4-3.2-3.6"/>',
    heard: '<path d="M4 5h16v10.5H10.5L6 19.2v-3.7H4z"/><path d="M12 13.2s-2.6-1.5-2.6-3.3A1.4 1.4 0 0 1 12 9.2a1.4 1.4 0 0 1 2.6.7c0 1.8-2.6 3.3-2.6 3.3z"/>',
    romance: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/><path d="M3 21l18-18M17 3h4v4M3 17.5V21h3.5"/>',
    affection: '<path d="M12 10.2s-3-1.8-3-4A1.6 1.6 0 0 1 12 5.3a1.6 1.6 0 0 1 3 .9c0 2.2-3 4-3 4z"/><path d="M3 14.5h2.8l3.4 2h4.3a1.5 1.5 0 0 1 0 3H9.8"/><path d="M13.6 17.7l4.7-2.4a1.5 1.5 0 0 1 1.7 2.4L15.3 21H6.5L3 19.4"/>',
    attraction: '<path d="M12 21a6 6 0 0 0 6-6c0-4.5-4-6.5-4.5-11-2.5 2-4 4.2-4 6.5-1-.6-1.6-1.5-1.8-2.6C6.6 9.6 6 11.6 6 15a6 6 0 0 0 6 6z"/><path d="M12 21a2.4 2.4 0 0 1-2.4-2.4c0-1.8 2.4-3.4 2.4-3.4s2.4 1.6 2.4 3.4A2.4 2.4 0 0 1 12 21z"/>',
    security: '<path d="M12 3.5l7 2.8v5.2c0 4.6-3 7.8-7 9-4-1.2-7-4.4-7-9V6.3z"/><path d="M12 15s-3-1.8-3-3.8A1.6 1.6 0 0 1 12 10.4a1.6 1.6 0 0 1 3 .8c0 2-3 3.8-3 3.8z"/>',
    glass: '', // drawn by glassIcon(), with its water level
    battery: '', // drawn by batteryIcon(), with its charge
    chevron: '<path d="m6 9.5 6 6 6-6"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.4-4.2L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.4 4.2L20 15"/><path d="M20 20v-5h-5"/>',
    undo: '<path d="M4 5v5h5"/><path d="M4.8 10A8 8 0 1 1 6 16.5"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
    file: '<path d="M6.5 3.5H14l4 4v13H6.5z"/><path d="M14 3.5v4h4"/><path d="M9.5 12.5h5M9.5 16h5"/>',
    alert: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2v.1"/>',
  };

  const $ = (id) => document.getElementById(id);
  const now = () => new Date().toISOString();
  const makeInitial = () => ({ schemaVersion: SCHEMA, revision: 0, updatedAt: now(), values: { ...DEFAULTS } });
  const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
  const standalone = window.parent === window;

  let state = makeInitial(), localEnabled = false, hostSeen = false;
  // editCount: edits made on this screen. A read answered after an edit never replaces that edit.
  let editCount = 0, readPending = false, readEditCount = 0, readQuiet = false;
  let writeTimer = 0, writeFailed = false;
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
      el.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">${ICONS[el.getAttribute('data-icon')] !== undefined ? ICONS[el.getAttribute('data-icon')] : ICONS.person}</svg>`;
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

  /** A saved state: schemaVersion 2 with exactly the seventeen values, or schemaVersion 1 with exactly the first four. */
  function valid(s) {
    if (!s || typeof s !== 'object' || Array.isArray(s) || (s.schemaVersion !== 1 && s.schemaVersion !== SCHEMA)) return false;
    const keys = s.schemaVersion === 1 ? METRICS_V1 : METRICS;
    return Number.isSafeInteger(s.revision) && s.revision >= 0 &&
      typeof s.updatedAt === 'string' && Number.isFinite(Date.parse(s.updatedAt)) &&
      !!s.values && typeof s.values === 'object' && !Array.isArray(s.values) &&
      Object.keys(s.values).length === keys.length && keys.every((k) => Number.isInteger(s.values[k]) && s.values[k] >= 0 && s.values[k] <= 100);
  }
  /** A clean copy in schemaVersion 2. A v1 state gets the sample sub-bars (written back on the next save). */
  function copyState(s) {
    const values = {};
    for (const k of METRICS) values[k] = Object.prototype.hasOwnProperty.call(s.values, k) ? s.values[k] : DEFAULTS[k];
    return { schemaVersion: SCHEMA, revision: s.revision, updatedAt: s.updatedAt, values };
  }

  function log(message) {
    const item = document.createElement('li'), tm = document.createElement('time');
    item.textContent = message;
    tm.dateTime = now();
    tm.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    item.appendChild(tm);
    $('log').prepend(item);
    while ($('log').children.length > LOG_MAX) $('log').lastElementChild.remove();
  }

  /** The segments of each bar, built once: a well with a fill inside. */
  function buildBars() {
    for (const m of METRICS) {
      const bar = $(`${m}-bar`);
      for (let i = 0; i < SEGMENTS; i++) {
        const seg = document.createElement('span'), fill = document.createElement('span');
        seg.className = 'seg'; fill.className = 'seg-fill';
        seg.appendChild(fill); bar.appendChild(seg);
      }
    }
  }
  /** The hydration icon: a glass whose water level follows the value (it empties as hydration drops). */
  function glassIcon(value) {
    const top = 4.5, bottom = 19.3, rim = 6.6, level = Math.max(0, Math.min(1, value / 100));
    const xl = (y) => 6 + (y - 4) * (1.6 / 15.2), xr = (y) => 18 - (y - 4) * (1.6 / 15.2); // the glass narrows to the bottom
    const s = bottom - level * (bottom - rim), r = (n) => n.toFixed(2);
    const water = level > 0.02 ? `<path d="M${r(xl(s) + 1)} ${r(s)}H${r(xr(s) - 1)}L${r(xr(bottom) - 1)} ${bottom}H${r(xl(bottom) + 1)}z" fill="currentColor" fill-opacity=".35" stroke="none"/><path d="M${r(xl(s) + 1)} ${r(s)}H${r(xr(s) - 1)}"/>` : '';
    return `<path d="M6 ${top}h12l-1.6 14.9a1.8 1.8 0 0 1-1.8 1.6H9.4a1.8 1.8 0 0 1-1.8-1.6z"/>${water}`;
  }
  /** The social battery icon: a battery whose charge follows the value. */
  function batteryIcon(value) {
    const level = Math.max(0, Math.min(1, value / 100)), w = (12.6 * level).toFixed(2);
    const charge = level > 0.02 ? `<rect x="4.7" y="9.2" width="${w}" height="5.6" rx=".8" fill="currentColor" fill-opacity=".45" stroke="none"/>` : '';
    return `<rect x="3" y="7.5" width="16" height="9" rx="2"/><path d="M21 10.5v3"/>${charge}`;
  }
  /** Icons that show their value: drawn again on every change. */
  const LIVE_ICONS = { hydration: glassIcon, socialBattery: batteryIcon };
  function drawLiveIcon(m, value) {
    const el = $(`${m}-icon`), svg = el && el.querySelector('svg');
    if (svg) svg.innerHTML = LIVE_ICONS[m](value);
  }

  /** Lights the bar: every full 10% is a full segment, the rest fills the next one partly. */
  function showValue(m, value) {
    const v = clamp(Number(value)), step = 100 / SEGMENTS;
    const fills = $(`${m}-bar`).querySelectorAll('.seg-fill');
    for (let i = 0; i < fills.length; i++) fills[i].style.width = `${Math.max(0, Math.min(1, (v - i * step) / step)) * 100}%`;
    $(`${m}-bar`).setAttribute('aria-valuenow', String(v));
    $(`${m}-bar`).setAttribute('aria-valuetext', `${v}%`);
    $(`${m}-value`).textContent = `${v}%`;
    $(`${m}-out`).textContent = `${v}%`;
    $(m).setAttribute('aria-valuetext', `${v}%`);
    if (LIVE_ICONS[m]) drawLiveIcon(m, v);
  }

  /** A bar that opens shows its sub-bars (open or closed only while the panel is open). */
  function toggleGroup(button) {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    $(button.getAttribute('aria-controls')).hidden = !open;
  }
  function whenText(iso) {
    const d = new Date(iso), today = new Date().toDateString() === d.toDateString();
    const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return today ? time : `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${time}`;
  }
  function render() {
    for (const m of METRICS) { $(m).value = String(state.values[m]); showValue(m, state.values[m]); }
    $('revision').textContent = String(state.revision);
    $('updated').dateTime = state.updatedAt;
    $('updated').textContent = whenText(state.updatedAt);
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
  function writeNow() {
    clearTimeout(writeTimer); writeTimer = 0;
    postKin({ kin: 'files.write', path: PATH, body: JSON.stringify(state) });
  }
  function scheduleHostWrite() {
    if (standalone) return;
    clearTimeout(writeTimer);
    writeTimer = setTimeout(writeNow, 140);
  }
  function commit(values, label) {
    state = { schemaVersion: SCHEMA, revision: state.revision + 1, updatedAt: now(), values: { ...values } };
    editCount++;
    persistLocal(); render(); log(label); scheduleHostWrite();
  }
  function retryWrite() { showBanner(null); writeFailed = false; writeNow(); }
  /** Asks the host for status.json. `quiet`: a background check (panel shown again), logged only if it changed. */
  function readSaved(quiet) {
    if (standalone) { if (!quiet) { log('Standalone mode: using browser storage.'); announce('No Kindroid bridge in a standalone preview.'); } return; }
    // Edits that Kindroid has not saved yet would be replaced by the older file: save them first.
    if (writeFailed) { if (!quiet) showWriteFailed(); return; }
    if (writeTimer) writeNow(); // the host answers in order, so the read sees this write
    readPending = true; readEditCount = editCount; readQuiet = !!quiet;
    if (!postKin({ kin: 'files.read', path: PATH })) { readPending = false; if (!quiet) log('Could not request Kindroid file.'); }
    else if (!quiet) log('Requested status.json from Kindroid.');
  }
  function showWriteFailed() {
    showBanner({ kind: 'error', text: 'Kindroid did not save your last changes. They are kept in this browser for now.', button: 'Try again', onClick: retryWrite });
  }
  function receive(event) {
    if (standalone || event.source !== window.parent) return;
    if (expectedParentOrigin !== '*' && event.origin !== expectedParentOrigin) return;
    const d = event.data;
    if (!d || typeof d !== 'object' || !['files.read', 'files.write'].includes(d.kin)) return;
    if (d.path !== undefined && d.path !== PATH) return;
    hostSeen = true; updateStatus();
    if (d.kin === 'files.read') {
      if (!readPending) return;
      readPending = false;
      const quiet = readQuiet;
      if (d.ok === false) { if (!quiet) log('Kindroid read failed; kept current values.'); return; }
      let saved;
      try { saved = typeof d.body === 'string' ? JSON.parse(d.body) : d.body; } catch (_) { if (!quiet) log('Invalid Kindroid JSON ignored.'); return; }
      if (!valid(saved)) { if (!quiet) log('No valid saved state. Keeping current values.'); return; }
      // Never replace edits made while the read was in flight.
      if (editCount !== readEditCount) { log('Saved state arrived after edits; current values preserved.'); scheduleHostWrite(); return; }
      const changed = saved.revision !== state.revision || saved.updatedAt !== state.updatedAt;
      if (changed) { state = copyState(saved); persistLocal(); render(); log('Status updated from Kindroid files.'); }
      if (!quiet) announce(changed ? 'Status updated.' : 'Status is up to date.');
    }
    if (d.kin === 'files.write') {
      if (d.ok === false) {
        writeFailed = true;
        log('Kindroid write failed. Browser backup retained.');
        showWriteFailed();
      } else {
        writeFailed = false;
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

  /** Editing by hand is an option (off by default): the companion is the one meant to update the status. */
  function showEditor(on) {
    $('editor').hidden = !on;
    $('edit-toggle').checked = on;
  }
  function loadEditing() {
    let on = false;
    try { on = localStorage.getItem(EDIT_KEY) === '1'; } catch (_) { /* no storage in this frame */ }
    showEditor(on);
  }
  function pickEditing(on) {
    showEditor(on);
    try { localStorage.setItem(EDIT_KEY, on ? '1' : '0'); } catch (_) { /* the choice lasts for this session only */ }
    log(on ? 'Editing by hand turned on.' : 'Editing by hand turned off.');
  }

  /** Romance is its own bar, shown only for a Partner relationship (off by default: not every companion is romantic).
      Its values are kept in status.json either way, so switching back and forth loses nothing. */
  function showRelation(id) {
    const partner = id === 'partner';
    $('romance-fact').hidden = !partner;
    $('romance-edit').hidden = !partner;
    $('relation-pick').value = id;
  }
  function loadRelation() {
    let id = 'friend';
    try { const saved = localStorage.getItem(RELATION_KEY); if (saved && Object.prototype.hasOwnProperty.call(RELATIONS, saved)) id = saved; } catch (_) { /* no storage in this frame */ }
    showRelation(id);
  }
  function pickRelation(id) {
    if (!Object.prototype.hasOwnProperty.call(RELATIONS, id)) return;
    showRelation(id);
    try { localStorage.setItem(RELATION_KEY, id); } catch (_) { /* the choice lasts for this session only */ }
    log(`Relationship set to ${RELATIONS[id]}.`);
  }

  function init() {
    document.body.appendChild(live);
    drawIcons();
    buildBars();
    loadTheme();
    loadEditing();
    loadRelation();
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
      input.addEventListener('change', () => commit({ ...state.values, [m]: clamp(Number(input.value)) }, `${LABELS[m]} set to ${input.value}%.`));
    }
    $('tick').addEventListener('click', () => {
      const values = {};
      for (const m of METRICS) values[m] = clamp(state.values[m] + DELTA[m]);
      commit(values, 'Applied deterministic demo tick.'); announce('Demo tick applied.');
    });
    $('reset').addEventListener('click', () => { commit({ ...DEFAULTS }, 'Reset sample metrics.'); announce('Sample values restored.'); });
    $('export').addEventListener('click', exportJSON);
    $('refresh').addEventListener('click', () => readSaved(false));
    for (const button of document.querySelectorAll('.fact-main[aria-controls]')) button.addEventListener('click', () => toggleGroup(button));
    $('edit-toggle').addEventListener('change', (ev) => pickEditing(ev.target.checked));
    $('relation-pick').addEventListener('change', (ev) => pickRelation(ev.target.value));
    $('clear').addEventListener('click', () => { $('log').replaceChildren(); log('Activity log cleared.'); });
    $('theme-pick').addEventListener('change', (ev) => pickTheme(ev.target.value));
    window.addEventListener('message', receive);
    // When the panel is shown again, check quietly whether the companion changed the status meanwhile.
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !readPending) readSaved(true); });
    if (!standalone) readSaved(false);
  }
  init();
})();
