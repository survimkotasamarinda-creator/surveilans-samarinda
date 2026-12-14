/* ============================================================
   core.js — SPA Sistem Surveilans Samarinda (frontend statis GitHub Pages)
   Prinsip gas-instant-ux: navigasi 0 ms (tanpa menunggu server), data dimuat
   sekali (boot) lalu disaring lokal, UI optimistik + sinkron latar belakang,
   snapshot sessionStorage (stale-while-revalidate), debounce, batch.
   Token sesi disimpan di localStorage; dikirim hanya di body POST (HTTPS).
   ============================================================ */
'use strict';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MEM = {};
const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return MEM[k] || null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { MEM[k] = v; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { delete MEM[k]; } } };
const SSN = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return MEM['s_' + k] || null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { MEM['s_' + k] = v; } }, del(k) { try { sessionStorage.removeItem(k); } catch (e) { delete MEM['s_' + k]; } } };
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const nf = n => Number(n || 0).toLocaleString('id-ID');
const p2 = n => ('0' + n).slice(-2);
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const fD = s => { if (!s || !/^\d{4}-\d{2}-\d{2}/.test(s)) return s || '-'; return s.slice(8, 10) + ' ' + BLN[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4); };
const fDT = s => s ? fD(s.slice(0, 10)) + (s.length > 10 ? ', ' + s.slice(11, 16) : '') : '-';
const fDs = s => s ? s.slice(8, 10) + ' ' + BLN[+s.slice(5, 7) - 1] : '';
const initials = n => String(n || '?').replace(/^(dr|ns|drs|ir)\.?\s+/i, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

/* ── Ikon (gaya Lucide, garis 1.5px) ── */
const ICON = {
  'layout-dashboard': '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  'clipboard-plus': '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 14h6"/><path d="M12 17v-6"/>',
  list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
  table: '<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>',
  map: '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  'log-in': '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>', 'chevron-right': '<path d="m9 18 6-6-6-6"/>', 'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', minus: '<path d="M5 12h14"/>',
  'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  flask: '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
  'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', 'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'trending-up': '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>', 'trending-down': '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
  'shield-plus': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M9 12h6"/><path d="M12 9v6"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  locate: '<line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/><circle cx="12" cy="12" r="7"/>',
  building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  'message-circle': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  grip: '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
  type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/>',
  hash: '<line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/>',
  'circle-dot': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/>',
  'check-square': '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  'align-left': '<line x1="21" x2="3" y1="6" y2="6"/><line x1="15" x2="3" y1="12" y2="12"/><line x1="17" x2="3" y1="18" y2="18"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'cloud-upload': '<path d="M12 13v8"/><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="m8 17 4-4 4 4"/>',
  'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
  'bar-chart': '<line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/>'
};
const ic = (n, c) => '<svg class="ic ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICON[n] || '') + '</svg>';

/* ── State ── */
const S = { token: null, me: null, cfg: { appName: 'Sistem Surveilans', c1: '#1F5FBF', c2: '#0F2A52', c3: '#F1F4F8', logo: '' }, M: { faskes: [], wilayah: [], penyakit: [], templates: [] }, kasus: [], spes: [], info: [], minggu: null, today: '', pub: null, route: '', pn: {}, fk: {}, det: {}, rk: {}, pending: 0, themePref: LS.get('thm') || 'sistem' };
const PCOL = { l: ['#1F5FBF', '#1E8E4E', '#E5533D', '#8B5CF6', '#E09B00', '#0E9AA7', '#D946A6', '#64748B'], d: ['#5B9BFF', '#5FD08D', '#FF7A66', '#B79CFF', '#FFC24D', '#4FD1D0', '#F08AD0', '#9AA8BD'] };
const isDark = () => document.documentElement.dataset.theme === 'dark';
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const pal = () => isDark() ? PCOL.d : PCOL.l;

/* ── Tanggal & minggu epidemiologi (MMWR, Minggu–Sabtu — sama dengan server) ── */
const _ec = {};
const utc = s => { const p = s.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); };
const ymd = ms => { const d = new Date(ms); return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()); };
function epi(s) {
  if (_ec[s]) return _ec[s];
  const t = utc(s), st = t - new Date(t).getUTCDay() * 864e5, y = new Date(st + 3 * 864e5).getUTCFullYear(), j4 = Date.UTC(y, 0, 4), w1 = j4 - new Date(j4).getUTCDay() * 864e5, w = Math.round((st - w1) / 6048e5) + 1;
  return (_ec[s] = { y, w, k: y * 100 + w, s: ymd(st), e: ymd(st + 6 * 864e5) });
}
const wkShift = (e, n) => epi(ymd(utc(e.s) + n * 7 * 864e5));
const wkLabel = e => 'Minggu ke-' + e.w + ' (' + fDs(e.s) + '–' + fD(e.e) + ')';
const todayS = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const curWk = () => epi(S.today || todayS());
const weeksBack = n => { const c = curWk(), a = []; for (let i = n - 1; i >= 0; i--) a.push(wkShift(c, -i)); return a; };

/* ── Library CDN lazy ── */
const _lib = {};
function loadScript(url) { return _lib[url] || (_lib[url] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = url; s.async = true; s.onload = res; s.onerror = () => { delete _lib[url]; rej(new Error('Gagal memuat pustaka dari CDN.')); }; document.head.appendChild(s); })); }
const needChart = () => window.Chart ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js');
const needLeaflet = () => window.L ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js');
const needXlsx = () => window.XLSX ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js');

/* ── API: lihat js/api.js (fetch ke Google Apps Script) ── */
const errMsg = e => (e && e.message) || 'Terjadi kesalahan.';

/* ── Toast ── */
function toast(msg, type, title, ms) {
  const box = $('#toasts'), el = document.createElement('div');
  el.className = 'toast ' + (type || ''); el.setAttribute('role', type === 'er' ? 'alert' : 'status');
  el.innerHTML = ic(type === 'er' ? 'alert-triangle' : type === 'wn' ? 'alert-triangle' : 'check-circle') + '<div><b>' + esc(title || (type === 'er' ? 'Gagal' : type === 'wn' ? 'Perhatian' : 'Berhasil')) + '</b><span>' + esc(msg) + '</span></div>';
  box.appendChild(el); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => el.remove(), ms || (type === 'er' ? 6500 : 3200));
}

/* ── Modal (pratinjau/konfirmasi tidak pernah membuka tab baru) ── */
let _mdlRet = null, _mdlClose = null, _mdlLock = false;
function modal(o) {
  const m = $('#mdl'), d = $('#dlg');
  d.className = 'dlg ' + (o.size || ''); d.setAttribute('aria-label', o.title || '');
  _mdlLock = !!o.locked;
  d.innerHTML = '<div class="dh"><h3>' + esc(o.title) + '</h3>' + (o.locked ? '' : '<button class="icb" data-act="mclose" aria-label="Tutup">' + ic('x') + '</button>') + '</div><div class="db" id="dbody">' + (o.body || '') + '</div>' + (o.foot ? '<div class="df" id="dfoot">' + o.foot + '</div>' : '');
  _mdlRet = document.activeElement; _mdlClose = o.onClose || null; m.classList.add('on');
  setTimeout(() => { const f = $('input,select,textarea,.btn.p', $('#dbody')); if (f && !o.nofocus) f.focus(); }, 30);
}
function closeModal(silent, force) {
  const m = $('#mdl'); if (!m.classList.contains('on')) return; if (_mdlLock && !force) return; _mdlLock = false;
  m.classList.remove('on'); if (!silent && _mdlClose) _mdlClose(); _mdlClose = null;
  const u = $('#dbody .pdfv'); if (u && u.dataset.url) URL.revokeObjectURL(u.dataset.url);
  if (_mdlRet && _mdlRet.focus) try { _mdlRet.focus(); } catch (e) {}
}
function confirmBox(msg, okLabel, danger, title) {
  return new Promise(res => {
    modal({ title: title || 'Konfirmasi', size: 'sm', body: '<p>' + esc(msg) + '</p>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn ' + (danger ? 'al' : 'p') + '" id="cfOk">' + esc(okLabel || 'Ya, lanjutkan') + '</button>', onClose: () => res(false), nofocus: true });
    $('#cfOk').onclick = () => { _mdlClose = null; closeModal(true, true); res(true); };
    setTimeout(() => $('#cfOk') && $('#cfOk').focus(), 30);
  });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeSide(); } });
$('#mdl').addEventListener('mousedown', e => { if (e.target.id === 'mdl') closeModal(); });

/* ── Event delegasi ── */
const ACT = {}, INP = {};
document.addEventListener('click', e => { const t = e.target.closest('[data-act]'); if (!t) return; const f = ACT[t.dataset.act]; if (f) { f(t, e); } });
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const t = e.target.closest('[data-in]'); if (!t) return; const f = INP[t.dataset.in]; if (f) f(t, e, ev); }));
ACT.mclose = () => closeModal();
ACT.go = t => go(t.dataset.go, t.dataset.arg);

/* ── Tema & merek ── */
const hex2 = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const rgb2 = a => '#' + a.map(v => ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2)).join('');
const mix = (a, b, t) => { const x = hex2(a), y = hex2(b); return rgb2(x.map((v, i) => v + (y[i] - v) * t)); };
function resolveTheme() { const p = S.themePref; return p === 'gelap' || (p === 'sistem' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'; }
function applyTheme(pref, persist) {
  if (pref) S.themePref = pref; LS.set('thm', S.themePref);
  document.documentElement.dataset.theme = resolveTheme(); applyBrand();
  const b = $('#btnTheme'); if (b) b.innerHTML = ic(S.themePref === 'gelap' ? 'moon' : S.themePref === 'sistem' ? 'monitor' : 'sun');
  if (persist && S.me) call('auth.tema', { tema: S.themePref }).catch(() => {});
  $$('[data-themeopt]').forEach(x => x.classList.toggle('on', x.dataset.themeopt === S.themePref));
  $$('.seg [data-th]').forEach(x => x.classList.toggle('on', x.dataset.th === S.themePref));
  refreshView(true);
}
function applyBrand(c) {
  const cfg = c || S.cfg, r = document.documentElement.style, def = cfg.c1.toUpperCase() === '#1F5FBF', dk = isDark();
  if (def) { r.removeProperty('--primary'); r.removeProperty('--primary-h'); r.removeProperty('--primary-p'); r.removeProperty('--tint'); r.removeProperty('--tint-h'); r.removeProperty('--ink'); }
  else if (dk) { r.setProperty('--primary', mix(cfg.c1, '#ffffff', .1)); r.setProperty('--primary-h', mix(cfg.c1, '#ffffff', .22)); r.setProperty('--primary-p', cfg.c1); r.setProperty('--tint', mix(cfg.c1, '#0E1622', .78)); r.setProperty('--tint-h', mix(cfg.c1, '#0E1622', .66)); r.setProperty('--ink', mix(cfg.c1, '#ffffff', .55)); }
  else { r.setProperty('--primary', cfg.c1); r.setProperty('--primary-h', mix(cfg.c1, '#000000', .15)); r.setProperty('--primary-p', mix(cfg.c1, '#000000', .3)); r.setProperty('--tint', mix(cfg.c1, '#ffffff', .9)); r.setProperty('--tint-h', mix(cfg.c1, '#ffffff', .8)); r.setProperty('--ink', cfg.c1); }
  if (!dk && cfg.c3 && cfg.c3.toUpperCase() !== '#F1F4F8') r.setProperty('--canvas', cfg.c3); else r.removeProperty('--canvas');
  document.title = cfg.appName;
  $$('.logo').forEach(l => l.innerHTML = cfg.logo ? '<img alt="" src="' + esc(cfg.logo) + '">' : ic('shield-plus'));
  $$('[data-appname]').forEach(x => x.textContent = cfg.appName);
}
try { if (window.matchMedia) { const mq = matchMedia('(prefers-color-scheme: dark)'), fn = () => { if (S.themePref === 'sistem') applyTheme(); }; if (mq.addEventListener) mq.addEventListener('change', fn); else if (mq.addListener) mq.addListener(fn); } } catch (e) { /* peramban lama: abaikan */ }
ACT.theme = () => { const o = ['terang', 'gelap', 'sistem']; applyTheme(o[(o.indexOf(S.themePref) + 1) % 3], true); toast('Mode tampilan: ' + S.themePref, '', 'Tema'); };
ACT.themeSet = t => { applyTheme(t.dataset.th, true); };

/* ── Data helper ── */
function unpack(p) { return p.r.map(r => { const o = {}; p.c.forEach((k, i) => o[k] = r[i]); return o; }); }
function prepKasus(k) { k.Umur = Number(k.Umur); k._d = k.Onset || k.Lapor; k._e = epi(k._d); k._w = k._e.k; k.Lat = k.Lat === '' ? null : Number(k.Lat); k.Lng = k.Lng === '' ? null : Number(k.Lng); return k; }
function indexMaster() { S.pn = {}; S.M.penyakit.forEach(p => S.pn[p.Kode] = p); S.fk = {}; S.M.faskes.forEach(f => S.fk[f.Kode] = f); }
const pName = c => (S.pn[c] || {}).Nama || c;
const pShort = c => pName(c).replace(/\s*\(.*?\)\s*/g, '').replace(/^Suspek /, '').replace(/^Demam Berdarah Dengue$/, 'DBD') || c;
const fName = c => (S.fk[c] || {}).Nama || c || '-';
const can = (...r) => S.me && r.indexOf(S.me.peran) >= 0;
const isDK = () => can('Dinkes');

function ingest(d, silent) {
  S.me = d.me; S.cfg = Object.assign(S.cfg, d.cfg); S.M = d.master; S.today = d.today; S.minggu = d.minggu;
  indexMaster(); S.kasus = unpack(d.kasus).map(prepKasus); S.spes = unpack(d.spesimen); S.info = d.info; S.spIdx = null;
  S.tpl = {}; S.M.templates.forEach(t => S.tpl[t.ID] = t);
}
function spOf(kode) { if (!S.spIdx) { S.spIdx = {}; S.spes.forEach(s => (S.spIdx[s.Kode] = S.spIdx[s.Kode] || []).push(s)); } return S.spIdx[kode] || []; }
function saveSnap(d) { try { SSN.set('snap', JSON.stringify(d)); } catch (e) {} }

/* ── Navigasi SPA (URL tidak pernah berubah) ── */
const PAGES = {};
const MENU = [
  ['dash', 'Dashboard', 'layout-dashboard', null], ['input', 'Input Kasus & Formulir', 'clipboard-plus', ['Dinkes', 'Puskesmas', 'RS']],
  ['ll', 'Linelist Kasus', 'list', null], ['skdr', 'Rekap SKDR Mingguan', 'table', ['Dinkes', 'Puskesmas', 'RS']],
  ['ana', 'Analisis & Peta', 'map', null], ['monev', 'Monitoring & Evaluasi', 'activity', ['Dinkes']],
  ['info', 'Pusat Informasi', 'info', null], ['form', 'Manajemen Formulir', 'file-text', ['Dinkes']],
  ['admin', 'Pengguna & Fasilitas', 'users', ['Dinkes']], ['set', 'Pengaturan Identitas & Tema', 'settings', null], ['notif', 'Notifikasi', 'bell', null]
];
function buildNav() {
  $('#nav').innerHTML = MENU.filter(m => !m[3] || m[3].indexOf(S.me.peran) >= 0).map(m => '<button data-act="go" data-go="' + m[0] + '" id="nv-' + m[0] + '" title="' + esc(m[1]) + '">' + ic(m[2]) + '<span>' + esc(m[0] === 'set' && !isDK() ? 'Tampilan & Tema' : m[1]) + '</span></button>').join('');
}
function go(id, arg) {
  const m = MENU.find(x => x[0] === id) || (id === 'detail' ? ['detail'] : null), pg = PAGES[id];
  if (!pg) return;
  if (m && m[3] && S.me && m[3].indexOf(S.me.peran) < 0) { toast('Menu ini tidak tersedia untuk peran Anda.', 'wn', 'Akses ditolak'); return; }
  S.hist.push(S.route); if (S.hist.length > 30) S.hist.shift();
  S.route = id;
  $$('.page').forEach(p => p.classList.toggle('on', p.id === 'pg-' + id));
  $$('#nav button').forEach(b => b.classList.toggle('on', b.id === 'nv-' + (id === 'detail' ? 'll' : id)));
  const title = (MENU.find(x => x[0] === (id === 'detail' ? 'll' : id)) || [0, 'Detail Kasus'])[1];
  $('#topTitle').textContent = title;
  closeSide(); pg(arg); window.scrollTo(0, 0);
}
function goBack(def) { let r = S.hist.pop(); while (r === 'detail' || r === S.route) r = S.hist.pop(); S.hist.pop(); go(r || def || 'dash'); }
ACT.back = t => goBack(t.dataset.def);
function openSide() { $('#side').classList.add('open'); $('#scrim').classList.add('open'); }
function closeSide() { const s = $('#side'); if (s) { s.classList.remove('open'); $('#scrim').classList.remove('open'); } }
ACT.menu = () => $('#side').classList.contains('open') ? closeSide() : openSide();
const _rv = {};
function refreshView(themeOnly) { const f = _rv[S.route]; if (f) f(themeOnly); if (S.view === 'pub' && _rv.pub) _rv.pub(themeOnly); }

/* ── Sesi ── */
function sessionEnd(msg) {
  S.token = null; S.me = null; LS.del('tok'); SSN.del('snap'); S.det = {}; S.rk = {}; S.admin = null; S.notif = null;
  showView('login');
  if (msg !== false) toast(msg || 'Sesi berakhir. Silakan masuk kembali.', 'wn', 'Sesi');
}
function showView(v) {
  S.view = v; ['pub', 'login', 'app', 'fatal'].forEach(x => { const el = $('#v-' + x); if (el) el.hidden = x !== v; });
  $('#boot').classList.add('off'); window.scrollTo(0, 0);
  if (v === 'pub' && PAGES.pub) PAGES.pub(); if (v === 'login' && PAGES.login) PAGES.login();
}
