/* ── Agregasi lokal (filter → grafik/peta/tabel ikut berubah serentak) ── */
function filt(list, f) {
  return list.filter(k => (!f.p || k.Penyakit === f.p) && (!f.kc || k.Kecamatan === f.kc) && (!f.kl || k.Kelurahan === f.kl) && (!f.from || k._w >= f.from) && (!f.to || k._w <= f.to) && (!f.fk || k.Faskes === f.fk));
}
function agg(list) {
  const a = { total: list.length, w: {}, p: {}, kc: {}, kl: {}, age: [0, 0, 0, 0, 0, 0], jk: { L: 0, P: 0 }, pe: { Selesai: 0, Proses: 0, Belum: 0 } };
  list.forEach(k => {
    a.w[k._w] = (a.w[k._w] || 0) + 1; a.p[k.Penyakit] = (a.p[k.Penyakit] || 0) + 1; a.kc[k.Kecamatan] = (a.kc[k.Kecamatan] || 0) + 1; if (k.Kelurahan) a.kl[k.Kelurahan] = (a.kl[k.Kelurahan] || 0) + 1;
    const u = k.Umur; a.age[u < 1 ? 0 : u < 5 ? 1 : u < 15 ? 2 : u < 45 ? 3 : u < 60 ? 4 : 5]++; if (a.jk[k.JK] != null) a.jk[k.JK]++; a.pe[k.PE] = (a.pe[k.PE] || 0) + 1;
  });
  return a;
}
const topN = (o, n) => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, n);
const kcCentroid = () => { if (S._kcc) return S._kcc; const m = {}; S.M.wilayah.forEach(w => { (m[w.Kecamatan] = m[w.Kecamatan] || []).push([+w.Lat, +w.Lng]); }); const o = {}; Object.keys(m).forEach(k => o[k] = [m[k].reduce((s, x) => s + x[0], 0) / m[k].length, m[k].reduce((s, x) => s + x[1], 0) / m[k].length]); return (S._kcc = o); };
const kecList = () => [...new Set(S.M.wilayah.map(w => w.Kecamatan))].sort();
const kelList = kc => S.M.wilayah.filter(w => !kc || w.Kecamatan === kc).map(w => w.Kelurahan).sort();
const opts = (arr, sel, ph) => (ph != null ? '<option value="">' + esc(ph) + '</option>' : '') + arr.map(x => { const v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('');
const pOpts = (sel, ph) => opts(S.M.penyakit.filter(p => p.Aktif === '1').map(p => [p.Kode, p.Nama]), sel, ph);
const wkOpts = (n, sel, ph) => opts(weeksBack(n).reverse().map(e => [e.k, wkLabel(e)]), sel, ph);

/* ── Badge status ── */
const bd = (t, c, i) => '<span class="bd ' + (c || '') + '">' + (i ? ic(i, 's') : '') + esc(t) + '</span>';
function peBadge(k) { return k.PE === 'Selesai' ? bd('PE Selesai', 'ok') : k.PE === 'Proses' ? bd('PE Proses') : k.Prioritas === '1' ? bd('Prioritas KLB', 'al', 'alert-triangle') : bd('Belum Ada PE', 'al'); }
function labBadge(k) { return k.Lab === 'Menunggu' ? bd('Menunggu Lab', '') : k.Lab === 'Positif' ? bd('Positif', 'al') : k.Lab === 'Negatif' ? bd('Negatif', 'ok') : k.Lab === '-' ? '<span class="mut">—</span>' : bd(k.Lab, 'mu'); }
const trendBadge = (cur, prev) => { if (!prev && !cur) return bd('Stabil', 'mu', 'minus'); if (!prev) return bd('Baru', 'al', 'trending-up'); const p = Math.round((cur - prev) / prev * 100); return p > 5 ? bd('+' + p + '%', 'al', 'trending-up') : p < -5 ? bd(p + '%', 'ok', 'trending-down') : bd('Stabil', 'mu', 'minus'); };
const emptyBox = (t, i) => '<div class="empty">' + ic(i || 'clipboard') + '<div>' + esc(t) + '</div></div>';

/* ── Grafik (Chart.js, mengikuti tema) ── */
const CH = {};
function chart(id, cfg) {
  const cv = document.getElementById(id); if (!cv) return;
  return needChart().then(() => {
    const c2 = document.getElementById(id); if (!c2) return;
    if (CH[id]) CH[id].destroy();
    const tx = css('--tx2'), grid = css('--chart-grid');
    Chart.defaults.font.family = 'Inter, system-ui, sans-serif'; Chart.defaults.color = tx;
    cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false, animation: { duration: 250 }, plugins: { legend: { display: false } } }, cfg.options || {});
    if (cfg.type !== 'doughnut') { const sc = cfg.options.scales = cfg.options.scales || {}; sc.x = Object.assign({ grid: { display: false }, border: { display: false } }, sc.x || {}); sc.y = Object.assign({ beginAtZero: true, grid: { color: grid }, border: { display: false }, ticks: { precision: 0 } }, sc.y || {}); }
    CH[id] = new Chart(c2, cfg);
  }).catch(() => { const p = cv.parentElement; if (p) p.innerHTML = emptyBox('Grafik tidak dapat dimuat (periksa koneksi internet).', 'alert-triangle'); });
}
function barChart(id, labels, data, hiLast, color) {
  const c = color || css('--primary');
  return chart(id, { type: 'bar', data: { labels, datasets: [{ data, backgroundColor: data.map((_, i) => hiLast && i === data.length - 1 ? mix(c, '#ffffff', .35) : c), borderRadius: 6, maxBarThickness: 28 }] }, options: { plugins: { legend: { display: false }, tooltip: { callbacks: { label: x => ' ' + nf(x.parsed.y) + ' kasus' } } } } });
}
function lineChart(id, labels, series) {
  const P = pal();
  return chart(id, { type: 'line', data: { labels, datasets: series.map((s, i) => ({ label: s.name, data: s.data, borderColor: P[i % P.length], backgroundColor: P[i % P.length] + '22', tension: .35, pointRadius: 2.5, borderWidth: 2, fill: series.length === 1 })) }, options: { interaction: { mode: 'index', intersect: false }, plugins: { legend: { display: false } } } });
}
const legendHtml = names => '<div class="legend">' + names.map((n, i) => '<span><i style="background:' + pal()[i % 8] + '"></i>' + esc(n) + '</span>').join('') + '</div>';
function donut(id, labels, data) { const P = pal(); return chart(id, { type: 'doughnut', data: { labels, datasets: [{ data, backgroundColor: P.slice(0, data.length), borderWidth: 0 }] }, options: { cutout: '68%', plugins: { legend: { display: true, position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } } } } }); }
function dotMatrix(vals, labels, hotLast) {
  const mx = Math.max(1, ...vals), rows = 5;
  return '<div class="dm">' + vals.map((v, i) => { const n = Math.round(v / mx * rows); let d = ''; for (let r = 0; r < rows; r++) d += '<i class="' + (r < n ? (hotLast && i === vals.length - 1 ? 'h' : 'f') : '') + '"></i>'; return '<div title="' + nf(v) + ' kasus"><b class="' + (i === vals.length - 1 ? 'cur' : '') + '" style="font-weight:500">' + labels[i] + '</b>' + d + '</div>'; }).join('') + '</div>';
}
function miniBars(vals) { const mx = Math.max(1, ...vals); return '<div style="display:flex;gap:4px;align-items:flex-end;height:40px" aria-hidden="true">' + vals.map((v, i) => '<i style="width:8px;border-radius:3px;background:var(--primary);opacity:' + (.35 + .65 * (i + 1) / vals.length) + ';height:' + Math.max(4, v / mx * 40) + 'px"></i>').join('') + '</div>'; }
function hBars(entries, max) { const m = max || Math.max(1, ...entries.map(e => e[1])); return entries.length ? '<div class="bars">' + entries.map(e => '<div class="bar"><span>' + esc(e[0]) + '</span><b class="num">' + (e[2] != null ? e[2] : nf(e[1])) + '</b><div class="trk"><i style="width:' + Math.max(2, e[1] / m * 100) + '%"></i></div></div>').join('') + '</div>' : emptyBox('Belum ada data untuk filter ini.'); }

/* ── Peta (Leaflet + OSM). Gelembung per kecamatan; titik kasus untuk internal ── */
const MAPS = {};
function ensureMap(id) {
  return needLeaflet().then(() => {
    const el = document.getElementById(id); if (!el) return null;
    if (MAPS[id] && MAPS[id].el !== el) { try { MAPS[id].ro.disconnect(); MAPS[id].m.stop(); MAPS[id].m.off(); MAPS[id].m.remove(); } catch (e) {} delete MAPS[id]; }
    if (!MAPS[id]) {
      const m = L.map(el, { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView([-0.4948, 117.1436], 11);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(m);
      const ro = window.ResizeObserver ? new ResizeObserver(() => { try { if (MAPS[id] && MAPS[id].m === m && el.isConnected) m.invalidateSize(); } catch (e) {} }) : { observe() {}, disconnect() {} }; ro.observe(el);
      MAPS[id] = { m, el, layer: L.layerGroup().addTo(m), ro };
    }
    return MAPS[id];
  }).catch(() => { const el = document.getElementById(id); if (el) el.innerHTML = emptyBox('Peta tidak dapat dimuat (periksa koneksi).', 'map-pin'); return null; });
}
function scaleColor(n, mx) { if (!n) return '#c9d3e3'; const t = Math.min(1, n / Math.max(1, mx)); return mix('#9DBBEA', css('--primary') || '#1F5FBF', t); }
function mapBubbles(id, byKc, o) {
  o = o || {};
  return ensureMap(id).then(M => {
    if (!M) return;
    if (!M.el.clientWidth) { o._try = (o._try || 0) + 1; if (o._try < 12) setTimeout(() => mapBubbles(id, byKc, o), 250); return; }
    M.m.invalidateSize(); M.layer.clearLayers();
    const cc = kcCentroid(), mx = Math.max(1, ...Object.values(byKc).map(v => typeof v === 'object' ? (v.n || 0) : v)), pts = [];
    Object.keys(cc).forEach(kc => {
      const v = byKc[kc], n = v == null ? 0 : (v.n != null ? v.n : v), masked = v && v.masked;
      if (!n && !masked) return;
      const r = masked ? 14 : 10 + 26 * Math.sqrt(n / mx);
      const c = L.circleMarker(cc[kc], { radius: r, color: masked ? '#8d99ab' : css('--primary'), weight: 2, fillColor: masked ? '#c9d3e3' : scaleColor(n, mx), fillOpacity: masked ? .6 : .65, dashArray: masked ? '4' : null }).addTo(M.layer);
      c.bindTooltip('<b>' + esc(kc) + '</b><br>' + (masked ? '&lt;5 kasus (disamarkan)' : nf(n) + ' kasus'), { direction: 'top' });
      pts.push(cc[kc]);
    });
    if (o.points) o.points.slice(0, 600).forEach(k => { if (k.Lat == null) return; L.circleMarker([k.Lat, k.Lng], { radius: 4, color: '#fff', weight: 1, fillColor: pal()[Math.max(0, S.M.penyakit.findIndex(p => p.Kode === k.Penyakit)) % 8], fillOpacity: .95 }).addTo(M.layer).bindTooltip(esc(pShort(k.Penyakit)) + ' · ' + esc(k.Kode)); });
    if (pts.length && o.fit !== false) M.m.fitBounds(pts, { padding: [30, 30], maxZoom: 13 });
    setTimeout(() => M.m.invalidateSize(), 60);
  });
}

/* ── Tabel dengan urut & paging (render cepat: hanya satu halaman) ── */
function pagerHtml(total, pg, per, act) {
  const pages = Math.max(1, Math.ceil(total / per));
  return '<div class="pager"><span>Menampilkan ' + (total ? (pg - 1) * per + 1 : 0) + '–' + Math.min(total, pg * per) + ' dari ' + nf(total) + '</span><div class="row"><button class="btn sm" data-act="' + act + '" data-d="-1" ' + (pg <= 1 ? 'disabled' : '') + ' aria-label="Sebelumnya">' + ic('chevron-left', 's') + '</button><span class="num">' + pg + ' / ' + pages + '</span><button class="btn sm" data-act="' + act + '" data-d="1" ' + (pg >= pages ? 'disabled' : '') + ' aria-label="Berikutnya">' + ic('chevron-right', 's') + '</button></div></div>';
}

/* ── Penyaji formulir dinamis (PE baku Kemenkes/kustom) ── */
function fieldHtml(f, v, pre) {
  const id = pre + f.id, req = f.wajib ? ' <span class="req" aria-hidden="true">*</span>' : '', lb = '<label for="' + id + '">' + esc(f.label) + req + '</label>';
  v = v == null ? '' : v; let c = '';
  if (f.tipe === 'teks') c = '<input class="inp" id="' + id + '" data-f="' + f.id + '" value="' + esc(v) + '">';
  else if (f.tipe === 'paragraf') c = '<textarea class="txa" id="' + id + '" data-f="' + f.id + '">' + esc(v) + '</textarea>';
  else if (f.tipe === 'angka') c = '<input class="inp" type="number" inputmode="decimal" step="any" id="' + id + '" data-f="' + f.id + '" value="' + esc(v) + '">';
  else if (f.tipe === 'tanggal') c = '<input class="inp" type="date" max="' + todayS() + '" id="' + id + '" data-f="' + f.id + '" value="' + esc(v) + '">';
  else if (f.tipe === 'koordinat') c = '<div class="row"><input class="inp" style="flex:1" id="' + id + '" data-f="' + f.id + '" placeholder="-0.4948, 117.1436" value="' + esc(v) + '"><button type="button" class="btn" data-act="gpsField" data-t="' + id + '">' + ic('locate', 's') + 'GPS</button></div>';
  else if (f.tipe === 'pilihan') return '<div class="fld" data-fw="' + f.id + '"><span class="lbl">' + esc(f.label) + req + '</span><div class="opts" role="radiogroup">' + (f.opsi || []).map(o => '<label class="opt"><input type="radio" name="' + id + '" data-f="' + f.id + '" value="' + esc(o) + '"' + (v === o ? ' checked' : '') + '>' + esc(o) + '</label>').join('') + '</div><div class="err" data-e="' + f.id + '"></div></div>';
  else if (f.tipe === 'ganda') { const a = Array.isArray(v) ? v : []; return '<div class="fld" data-fw="' + f.id + '"><span class="lbl">' + esc(f.label) + req + '</span><div class="opts">' + (f.opsi || []).map(o => '<label class="opt"><input type="checkbox" data-f="' + f.id + '" value="' + esc(o) + '"' + (a.indexOf(o) >= 0 ? ' checked' : '') + '>' + esc(o) + '</label>').join('') + '</div><div class="err" data-e="' + f.id + '"></div></div>'; }
  return '<div class="fld" data-fw="' + f.id + '">' + lb + c + '<div class="err" data-e="' + f.id + '"></div></div>';
}
function formHtml(def, ans, pre) {
  ans = ans || {}; pre = pre || 'ff_';
  return (def.sections || []).map(s => '<div class="stack" style="gap:12px"><h4 class="fw6" style="font-size:15px">' + esc(s.judul) + '</h4><div class="frow c2">' + s.fields.map(f => fieldHtml(f, ans[f.id], pre)).join('') + '</div></div>').join('<hr style="border:0;border-top:1px solid var(--bd);margin:20px 0">');
}
function collectForm(def, root) {
  const out = {}, errs = {}; let first = null;
  (def.sections || []).forEach(s => s.fields.forEach(f => {
    const els = $$('[data-f="' + f.id + '"]', root); let v = '';
    if (f.tipe === 'ganda') v = els.filter(e => e.checked).map(e => e.value); else if (f.tipe === 'pilihan') { const c = els.find(e => e.checked); v = c ? c.value : ''; } else v = els[0] ? els[0].value.trim() : '';
    if (f.tipe === 'angka' && v !== '') { if (isNaN(Number(v))) errs[f.id] = 'Harus berupa angka.'; else v = Number(v); }
    if (f.tipe === 'koordinat' && v && !/^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(v)) errs[f.id] = 'Format: lintang, bujur.';
    if (f.wajib && (v === '' || (Array.isArray(v) && !v.length))) errs[f.id] = 'Wajib diisi.';
    out[f.id] = v;
  }));
  $$('[data-e]', root).forEach(e => e.textContent = errs[e.dataset.e] || '');
  $$('.inp,.txa', root).forEach(e => e.classList.toggle('bad', !!errs[e.dataset.f]));
  const fe = Object.keys(errs)[0]; if (fe) { const w = $('[data-fw="' + fe + '"]', root) || $('[data-f="' + fe + '"]', root); if (w && w.scrollIntoView) w.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  return { ans: out, errs };
}
function tplFor(pk) {
  const act = S.M.templates.filter(t => t.Status === 'Aktif'), best = (arr) => arr.sort((a, b) => b.Versi - a.Versi)[0];
  return best(act.filter(t => t.PenyakitKode === pk)) || best(act.filter(t => t.PenyakitKode === '*')) || null;
}
const tplDef = t => { try { return JSON.parse(t.Definisi); } catch (e) { return { sections: [] }; } };
ACT.gpsField = t => gps(pos => { const el = document.getElementById(t.dataset.t); if (el) el.value = pos.lat.toFixed(6) + ', ' + pos.lng.toFixed(6); });
function gps(cb) {
  if (!navigator.geolocation) return toast('Peramban tidak mendukung GPS. Pilih titik pada peta.', 'wn', 'GPS');
  toast('Mencari lokasi…', '', 'GPS', 1500);
  navigator.geolocation.getCurrentPosition(p => cb({ lat: p.coords.latitude, lng: p.coords.longitude }), e => toast(e.code === 1 ? 'Izin lokasi ditolak. Pilih titik pada peta.' : 'Lokasi tidak ditemukan. Pilih titik pada peta.', 'wn', 'GPS'), { enableHighAccuracy: true, timeout: 12000 });
}
function downloadBlob(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
function toXlsx(rows, sheet, name) { return needXlsx().then(() => { const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, sheet.slice(0, 30)); XLSX.writeFile(wb, name); }).catch(e => toast(errMsg(e), 'er')); }
function pageHead(crumb, title, sub, acts) { return '<div class="ph"><div><div class="crumb">Beranda ' + ic('chevron-right', 's') + ' <b>' + esc(crumb) + '</b></div><h1 class="t">' + esc(title) + '</h1>' + (sub ? '<p class="sub">' + esc(sub) + '</p>' : '') + '</div>' + (acts ? '<div class="acts">' + acts + '</div>' : '') + '</div>'; }

const pinIcon = () => L.divIcon({ className: '', iconSize: [30, 38], iconAnchor: [15, 36], html: '<svg width="30" height="38" viewBox="0 0 24 30"><path d="M12 29C12 29 3 18.5 3 11a9 9 0 0 1 18 0c0 7.5-9 18-9 18z" fill="#E5533D" stroke="#fff" stroke-width="1.5"/><circle cx="12" cy="11" r="3.5" fill="#fff"/></svg>' });

const liveMap = id => { const M = MAPS[id]; return M && M.el && M.el.isConnected ? M : null; };
