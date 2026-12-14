/* ============ INISIALISASI, BOOT, REFRESH LATAR BELAKANG ============ */
async function loadBoot() { const r = await call('boot'); ingest(r.data); saveSnap(r.data); S.lastBoot = Date.now(); return r.data; }
function enterApp() {
  showView('app'); const m = S.me;
  if (m.tema && m.tema !== S.themePref) { S.themePref = m.tema; } applyTheme();
  buildNav(); S.hist = [];
  paintMe();
  $('#wkPill').innerHTML = ic('calendar', 's') + 'Minggu Epidemiologi ke-' + curWk().w;
  $$('[data-appname]').forEach(x => x.textContent = S.cfg.appName); applyBrand();
  S.route = ''; go('dash'); if (m.wajib) setTimeout(forcePw, 150);
  if (isDK()) setTimeout(() => { if (!S.admin) call('admin.get').then(r => { S.admin = r.data; }).catch(() => {}); }, 1500);
  $('#dotNotif').hidden = !S.kasus.some(k => k.Prioritas === '1' && k.PE !== 'Selesai');
}
ACT.logout = async () => { if (S.pending && !await confirmBox('Masih ada penyimpanan yang berjalan. Keluar sekarang?', 'Keluar', true)) return; call('auth.logout').catch(() => {}); Object.keys(localStorage || {}).forEach(k => { if (k.indexOf('draft_') === 0) LS.del(k); }); S.kasus = []; S.spes = []; sessionEnd(false); S.token = null; toast('Anda telah keluar.', '', 'Keluar', 1600); };
$('#topSearch').addEventListener('keydown', e => { if (e.key === 'Enter') { S.LL.q = e.target.value.trim(); S.LL.pg = 1; go('ll'); e.target.blur(); } });
ACT.bell = () => go('notif');
/* refresh latar belakang: tidak mengganggu formulir yang sedang diisi */
let _bg = false;
async function bgRefresh() {
  if (_bg || !S.token || document.hidden || S.pending > 0 || Date.now() - (S.lastBoot || 0) < 60000) return; _bg = true;
  try { await loadBoot(); S.det = {}; if (!(S.SK && skDirtyCount())) S.rk = {}; S._mv = null; paintMe(); if (['dash', 'll', 'ana', 'info'].indexOf(S.route) >= 0) refreshView(); $('#dotNotif').hidden = !S.kasus.some(k => k.Prioritas === '1' && k.PE !== 'Selesai'); } catch (e) { if (e && e.code === 'SESI') { /* ditangani call() */ } } _bg = false;
}
setInterval(bgRefresh, 90000); document.addEventListener('visibilitychange', () => { if (!document.hidden) bgRefresh(); });
window.addEventListener('beforeunload', e => { if (S.pending > 0 || (S.SK && S.SK.loaded && skDirtyCount())) { e.preventDefault(); e.returnValue = ''; } });
function fatal(msg) { $('#v-fatal').innerHTML = '<div class="auth"><div class="card" style="text-align:center">' + ic('alert-triangle') + '<h1 class="t" style="font-size:20px;margin:12px 0">Aplikasi belum dapat dibuka</h1><p class="mut mb16">' + esc(msg) + '</p><button class="btn p" onclick="location.reload()">Muat ulang</button></div></div>'; showView('fatal'); }
async function init() {
  S.hist = [];
  if (!gasSiap()) { applyTheme(); return fatal('Alamat backend belum diisi. Buka js/config.js, isi GAS_URL dengan URL Web App Apps Script (berakhiran /exec), lalu push ulang ke GitHub.'); } applyTheme(); S.token = LS.get('tok'); needChart().catch(() => {}); needLeaflet().catch(() => {});
  try {
    const pub = call('pub.init').then(r => { S.pub = r.data; S.cfg = Object.assign(S.cfg, r.data.cfg); S.M.wilayah = r.data.wilayah; S.minggu = r.data.minggu; S.today = S.today || todayS(); applyBrand(); });
    if (S.token) {
      const snap = SSN.get('snap'); let used = false;
      if (snap) { try { ingest(JSON.parse(snap)); used = true; enterApp(); } catch (e) { used = false; } }
      try { if (used) { await pub; loadBoot().then(() => { paintMe(); refreshView(); }).catch(e => { if (e && e.code === 'SESI') return; }); } else { await Promise.all([pub, loadBoot()]); enterApp(); } }
      catch (e) { if (e && e.code === 'SESI') { await pub.catch(() => {}); showView('pub'); } else throw e; }
    } else { await pub; showView('pub'); }
  } catch (e) { fatal(errMsg(e)); }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
