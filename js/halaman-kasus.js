/* ============ INPUT KASUS & FORMULIR PE ============ */
S.IN = { p: '', pe: false };
const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
PAGES.input = () => {
  const pg = $('#pg-input');
  if (!pg.dataset.b) {
    pg.dataset.b = 1; const d = JSON.parse(LS.get('draft_kasus') || 'null');
    pg.innerHTML = pageHead('Input Kasus & Formulir', 'Input Kasus & Formulir PE', 'Pilih penyakit, isi data pasien dan formulir penyelidikan epidemiologi. Draf tersimpan otomatis di perangkat ini.') +
      '<div class="stack"><div class="card"><div class="ch"><h3>1. Pilih Penyakit</h3></div><div class="chips" role="group" aria-label="Pilih penyakit" id="inChips"></div><p class="hint mt8" id="inTplInfo"></p></div>' +
      '<div class="card"><div class="ch"><h3>2. Data Pasien</h3><span class="bd mu">' + ic('lock', 's') + 'Terbatas</span></div><div class="frow c2">' +
      '<div class="fld"><label for="inNama">Nama pasien <span class="req">*</span></label><input class="inp" id="inNama" data-in="draft" autocomplete="off" maxlength="100"><div class="err" data-e="Nama"></div></div>' +
      '<div class="fld"><label for="inUmur">Umur (tahun) <span class="req">*</span></label><input class="inp" id="inUmur" type="number" inputmode="numeric" min="0" max="120" data-in="draft"><div class="err" data-e="Umur"></div></div><div class="fld"><span class="lbl">Jenis kelamin <span class="req">*</span></span><div class="opts"><label class="opt"><input type="radio" name="inJK" value="L" data-in="draft">Laki-laki</label><label class="opt"><input type="radio" name="inJK" value="P" data-in="draft">Perempuan</label></div><div class="err" data-e="JK"></div></div>' +
      '<div class="fld"><label for="inOnset">Tanggal onset (mulai sakit) <span class="req">*</span></label><input class="inp" id="inOnset" type="date" max="' + todayS() + '" data-in="draft"><div class="err" data-e="Onset"></div></div>' +
      '<div class="fld" style="grid-column:1/-1"><label for="inFaskes">Faskes pelapor</label>' + (isDK() ? '<select class="sel" id="inFaskes" data-in="draft">' + opts(S.M.faskes.filter(f => f.Jenis === 'Puskesmas' || f.Jenis === 'RS' || f.Jenis === 'Dinkes').map(f => [f.Kode, f.Nama]), S.me.faskes) + '</select>' : '<input class="inp" id="inFaskes" value="' + esc(S.me.faskesNama) + '" disabled>') + '</div>' +
      '<div class="fld" style="grid-column:1/-1"><label for="inAlamat">Alamat lengkap <span class="req">*</span></label><textarea class="txa" id="inAlamat" data-in="draft" maxlength="200" style="min-height:64px"></textarea><div class="err" data-e="Alamat"></div></div>' +
      '<div class="fld"><label for="inKc">Kecamatan <span class="req">*</span></label><select class="sel" id="inKc" data-in="inkc">' + opts(kecList(), '', 'Pilih kecamatan') + '</select><div class="err" data-e="Kecamatan"></div></div><div class="fld"><label for="inKl">Kelurahan</label><select class="sel" id="inKl" data-in="draft">' + opts([], '', 'Pilih kelurahan') + '</select></div></div></div>' +
      '<div class="card"><div class="ch"><div><h3>3. Titik Lokasi Kasus</h3><small>Ambil dari GPS perangkat atau ketuk peta untuk memilih titik.</small></div><button class="btn" data-act="inGps">' + ic('locate', 's') + 'Gunakan GPS</button></div><div class="map" id="inMap"></div><div class="frow c2 mt8"><div class="fld"><label for="inLat">Lintang</label><input class="inp" id="inLat" inputmode="decimal" data-in="inll" placeholder="-0.494800"></div><div class="fld"><label for="inLng">Bujur</label><input class="inp" id="inLng" inputmode="decimal" data-in="inll" placeholder="117.143600"></div></div><div class="err" data-e="Koord"></div></div>' +
      '<div class="card"><div class="ch"><div><h3>4. Formulir Penyelidikan Epidemiologi</h3><small id="inTplName"></small></div></div><div id="inForm"></div></div>' +
      '<div class="card" style="position:sticky;bottom:8px;z-index:20;box-shadow:var(--sh-lg)"><div class="row" style="justify-content:space-between"><label class="row" style="cursor:pointer"><span class="sw"><input type="checkbox" id="inSel" data-in="draft"><i></i></span><span>Tandai PE selesai</span></label><div class="row"><button class="btn" data-act="inReset">Kosongkan</button><button class="btn p" id="inSave" data-act="inSave">' + ic('save', 's') + 'Simpan Kasus</button></div></div></div></div>';
    $('#inChips').innerHTML = S.M.penyakit.filter(p => p.Aktif === '1').map(p => '<button class="chip" data-act="inPick" data-p="' + p.Kode + '">' + esc(pShort(p.Kode)) + '</button>').join('');
    if (d) restoreDraft(d); else pickDisease(S.M.penyakit[0] && S.M.penyakit[0].Kode);
  }
  ensureMap('inMap').then(M => { if (M && !liveMap('inMap')) return; if (M && !M._b) { M._b = 1; M.m.on('click', e => { setLL(e.latlng.lat, e.latlng.lng); }); } M && setTimeout(() => M.m.invalidateSize(), 80); });
};
function pickDisease(p, keep) {
  S.IN.p = p; $$('#inChips .chip').forEach(c => c.classList.toggle('on', c.dataset.p === p));
  const t = tplFor(p), old = keep || {};
  $('#inTplName').textContent = t ? t.Nama + ' · v' + t.Versi + ' (' + t.Jenis + ')' : 'Tidak ada formulir aktif.';
  $('#inTplInfo').textContent = t ? (t.PenyakitKode === '*' ? 'Format baku belum tersedia untuk penyakit ini — memakai formulir umum kustom.' : '') : 'Belum ada formulir untuk penyakit ini. Hubungi Dinkes untuk membuatnya.';
  $('#inForm').innerHTML = t ? formHtml(tplDef(t), old, 'in_') : emptyBox('Belum ada formulir PE untuk penyakit ini. Kasus tetap dapat disimpan tanpa PE.', 'file-text');
  S.IN.tpl = t;
}
ACT.inPick = t => { pickDisease(t.dataset.p); saveDraft(); };
INP.inkc = t => { $('#inKl').innerHTML = opts(kelList(t.value), '', 'Pilih kelurahan'); const w = S.M.wilayah.find(x => x.Kecamatan === t.value); const M = liveMap('inMap'); if (M && w && !$('#inLat').value) M.m.setView([+w.Lat, +w.Lng], 13, { animate: false }); saveDraft(); };
INP.inll = () => { const a = parseFloat(val('inLat')), b = parseFloat(val('inLng')); if (!isNaN(a) && !isNaN(b)) setLL(a, b, true); saveDraft(); };
function setLL(a, b, noFill) {
  if (!noFill) { $('#inLat').value = a.toFixed(6); $('#inLng').value = b.toFixed(6); }
  const M = liveMap('inMap'); if (!M) return; M.layer.clearLayers(); L.marker([a, b], { icon: pinIcon() }).addTo(M.layer); M.m.setView([a, b], Math.max(M.m.getZoom(), 15), { animate: false }); saveDraft();
}
ACT.inGps = () => gps(p => setLL(p.lat, p.lng));
const inFields = () => ({ p: S.IN.p, Nama: val('inNama'), Umur: val('inUmur'), JK: ($('input[name=inJK]:checked') || {}).value || '', Onset: val('inOnset'), Faskes: isDK() ? val('inFaskes') : S.me.faskes, Alamat: val('inAlamat'), Kecamatan: val('inKc'), Kelurahan: val('inKl'), Lat: val('inLat'), Lng: val('inLng'), sel: $('#inSel').checked });
const saveDraft = debounce(() => { if (!$('#inSel') || !$('#inForm')) return; const f = inFields(); if (!f.Nama && !f.Alamat) return; const t = S.IN.tpl; f.pe = t ? collectRaw(tplDef(t)) : {}; LS.set('draft_kasus', JSON.stringify(f)); }, 600);
function collectRaw(def) { const o = {}, root = $('#inForm'); (def.sections || []).forEach(s => s.fields.forEach(f => { const els = $$('[data-f="' + f.id + '"]', root); o[f.id] = f.tipe === 'ganda' ? els.filter(e => e.checked).map(e => e.value) : f.tipe === 'pilihan' ? ((els.find(e => e.checked) || {}).value || '') : (els[0] ? els[0].value : ''); })); return o; }
INP.draft = () => saveDraft();
document.addEventListener('input', e => { if (e.target.closest('#inForm')) saveDraft(); });
function restoreDraft(d) {
  pickDisease(d.p || S.M.penyakit[0].Kode, d.pe);
  $('#inNama').value = d.Nama || ''; $('#inUmur').value = d.Umur || ''; const r = $('input[name=inJK][value="' + d.JK + '"]'); if (r) r.checked = true;
  $('#inOnset').value = d.Onset || ''; $('#inAlamat').value = d.Alamat || ''; $('#inKc').value = d.Kecamatan || ''; $('#inKl').innerHTML = opts(kelList(d.Kecamatan), d.Kelurahan, 'Pilih kelurahan'); $('#inLat').value = d.Lat || ''; $('#inLng').value = d.Lng || ''; $('#inSel').checked = !!d.sel;
  if (isDK() && d.Faskes) $('#inFaskes').value = d.Faskes;
  toast('Draf terakhir dipulihkan.', '', 'Draf', 2200);
}
ACT.inReset = async () => { if (await confirmBox('Kosongkan semua isian pada formulir ini?', 'Kosongkan', true)) clearInput(); };
function clearInput() { LS.del('draft_kasus'); const p = S.IN.p; $('#pg-input').dataset.b = ''; $('#pg-input').innerHTML = ''; S.IN.keep = p; PAGES.input(); pickDisease(p); const lm = liveMap('inMap'); if (lm) lm.layer.clearLayers(); }
function showErr(k, m) { const e = $('[data-e="' + k + '"]'); if (e) e.textContent = m || ''; }
ACT.inSave = async () => {
  const f = inFields(); let ok = true, first = null;
  const chk = (k, c, m, id) => { showErr(k, c ? '' : m); if (!c) { ok = false; first = first || id; } };
  chk('Nama', f.Nama.length > 1, 'Nama pasien wajib diisi.', 'inNama'); chk('Umur', f.Umur !== '' && +f.Umur >= 0 && +f.Umur <= 120, 'Umur harus 0–120.', 'inUmur'); chk('JK', !!f.JK, 'Pilih jenis kelamin.', 'inNama');
  chk('Onset', /^\d{4}-\d{2}-\d{2}$/.test(f.Onset) && f.Onset <= todayS(), 'Tanggal onset wajib & tidak boleh di masa depan.', 'inOnset'); chk('Alamat', f.Alamat.length > 3, 'Alamat wajib diisi.', 'inAlamat'); chk('Kecamatan', !!f.Kecamatan, 'Pilih kecamatan.', 'inKc');
  chk('Koord', (f.Lat === '' && f.Lng === '') || (Math.abs(+f.Lat) <= 90 && Math.abs(+f.Lng) <= 180 && f.Lat !== '' && f.Lng !== ''), 'Koordinat tidak valid.', 'inLat');
  let ans = null; const t = S.IN.tpl;
  if (t) { const r = collectForm(tplDef(t), $('#inForm')); if (f.sel && Object.keys(r.errs).length) ok = false; else if (!f.sel) { $$('#inForm .err').forEach(e => e.textContent = ''); $$('#inForm .bad').forEach(e => e.classList.remove('bad')); } ans = r.ans; }
  if (!ok) { const el = document.getElementById(first); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); } return toast('Lengkapi isian yang ditandai.', 'wn', 'Belum lengkap'); }
  const dup = S.kasus.find(k => !k._tmp && k.Penyakit === f.p && k.Nama.toLowerCase() === f.Nama.toLowerCase() && Math.abs(utc(k.Onset) - utc(f.Onset)) <= 14 * 864e5);
  let paksa = false; if (dup) { if (!await confirmBox('Kemungkinan kasus ganda: ' + dup.Nama + ' (' + dup.Kode + ') dengan penyakit yang sama dalam 14 hari. Tetap simpan sebagai kasus baru?', 'Tetap simpan', false, 'Peringatan kasus ganda')) return; paksa = true; }
  submitKasus(f, ans, paksa);
};
function submitKasus(f, ans, paksa) {
  const tid = 'tmp' + Date.now(), t = S.IN.tpl;
  const tmp = prepKasus({ Kode: 'Menyimpan…', _tmp: tid, Penyakit: f.p, Nama: f.Nama, Umur: f.Umur, JK: f.JK, Alamat: f.Alamat, Kecamatan: f.Kecamatan, Kelurahan: f.Kelurahan, Onset: f.Onset, Faskes: f.Faskes, Lat: f.Lat, Lng: f.Lng, PE: ans ? (f.sel ? 'Selesai' : 'Proses') : 'Belum', Lab: '-', Prioritas: '0', Lapor: S.today || todayS() });
  S.kasus.unshift(tmp); const snap = inFields(), snapPE = ans; go('ll');
  toast('Menyimpan kasus di latar belakang…', '', 'Disimpan lokal', 1800);
  call('kasus.simpan', { kasus: { Penyakit: f.p, Nama: f.Nama, Umur: +f.Umur, JK: f.JK, Alamat: f.Alamat, Kecamatan: f.Kecamatan, Kelurahan: f.Kelurahan, Onset: f.Onset, Faskes: f.Faskes, Lat: f.Lat, Lng: f.Lng }, jawaban: ans, templateId: t ? t.ID : '', versi: t ? t.Versi : '', selesai: f.sel, paksa }).then(r => {
    const i = S.kasus.findIndex(k => k._tmp === tid), row = prepKasus(unpack(r.data)[0]); if (i >= 0) S.kasus[i] = row; else S.kasus.unshift(row);
    LS.del('draft_kasus'); $('#pg-input').dataset.b = ''; $('#pg-input').innerHTML = ''; toast(r.message, '', 'Kasus tersimpan'); refreshView(); S.det = {};
  }).catch(e => {
    S.kasus = S.kasus.filter(k => k._tmp !== tid); refreshView();
    if (e.code === 'DUP') { toast(e.message, 'wn', 'Kasus ganda'); } else toast(errMsg(e), 'er', 'Kasus belum tersimpan — draf dipertahankan');
    go('input'); if (e.code === 'DUP') { /* pengguna dapat menyimpan ulang */ }
  });
}

/* ============ LINELIST ============ */
S.LL = { q: '', p: '', kc: '', kl: '', fk: '', pe: '', from: '', to: '', sort: 'Lapor', dir: -1, pg: 1 };
const LLC = [['Kode', 'Kode Kasus'], ['Penyakit', 'Penyakit'], ['Nama', 'Nama'], ['Umur', 'Umur/JK'], ['Kecamatan', 'Wilayah'], ['Faskes', 'Faskes'], ['_d', 'Onset'], ['PE', 'PE'], ['Lab', 'Lab']];
PAGES.ll = () => {
  const pg = $('#pg-ll');
  if (!pg.dataset.b) {
    pg.dataset.b = 1;
    pg.innerHTML = pageHead('Linelist Kasus', 'Linelist Kasus', 'Cari, saring, dan perbarui kasus. Klik baris untuk melihat detail.', '<button class="btn" data-act="llXls">' + ic('download', 's') + 'Ekspor Excel</button>' + (can('Dinkes', 'Puskesmas', 'RS') ? '<button class="btn p" data-act="go" data-go="input">' + ic('plus', 's') + 'Kasus Baru</button>' : '')) +
      '<div class="card flush"><div style="padding:16px" class="stack" ><div class="filters"><div class="search" style="display:block;flex:1;min-width:220px;max-width:340px"><input class="inp" id="llQ" data-in="llq" placeholder="Cari nama atau kode kasus…" aria-label="Cari kasus" style="padding-left:44px;border-radius:9999px">' + ic('search') + '</div>' +
      '<select class="sel" data-in="llf" data-k="p" aria-label="Penyakit">' + pOpts('', 'Semua penyakit') + '</select><select class="sel" data-in="llf" data-k="kc" aria-label="Kecamatan">' + opts(kecList(), '', 'Semua kecamatan') + '</select><select class="sel" data-in="llf" data-k="kl" id="llKl" aria-label="Kelurahan">' + opts([], '', 'Semua kelurahan') + '</select>' + (isDK() ? '<select class="sel" data-in="llf" data-k="fk" aria-label="Fasilitas">' + opts(S.M.faskes.filter(f => f.Jenis === 'Puskesmas' || f.Jenis === 'RS').map(f => [f.Kode, f.Nama]), '', 'Semua fasilitas') + '</select>' : '') +
      '<select class="sel" data-in="llf" data-k="pe" aria-label="Status PE">' + opts([['Selesai', 'PE Selesai'], ['Proses', 'PE Proses'], ['Belum', 'Belum Ada PE']], '', 'Semua status PE') + '</select><input class="inp" type="date" data-in="llf" data-k="from" aria-label="Dari tanggal" style="width:auto;border-radius:9999px;min-height:40px"><input class="inp" type="date" data-in="llf" data-k="to" aria-label="Sampai tanggal" style="width:auto;border-radius:9999px;min-height:40px"><button class="btn gh sm" data-act="llClear">Reset filter</button></div></div><div class="tw"><table class="t stk1"><thead><tr id="llHead"></tr></thead><tbody id="llBody"></tbody></table></div><div id="llPager"></div></div>';
    $('#llHead').innerHTML = LLC.map(c => '<th class="so" data-act="llSort" data-k="' + c[0] + '" tabindex="0" aria-sort="none">' + c[1] + ' <span class="ar"></span></th>').join('');
  }
  $('#llQ').value = S.LL.q; llRender();
};
INP.llq = debounce(t => { S.LL.q = t.value; S.LL.pg = 1; llRender(); }, 200);
INP.llf = t => { const k = t.dataset.k; S.LL[k] = t.value; S.LL.pg = 1; if (k === 'kc') { S.LL.kl = ''; $('#llKl').innerHTML = opts(kelList(t.value), '', 'Semua kelurahan'); } llRender(); };
ACT.llClear = () => { Object.assign(S.LL, { q: '', p: '', kc: '', kl: '', fk: '', pe: '', from: '', to: '', pg: 1 }); $('#pg-ll').dataset.b = ''; PAGES.ll(); };
ACT.llSort = t => { const k = t.dataset.k; if (S.LL.sort === k) S.LL.dir *= -1; else { S.LL.sort = k; S.LL.dir = 1; } llRender(); };
ACT.llPg = t => { S.LL.pg += +t.dataset.d; llRender(); };
function llList() {
  const L2 = S.LL, q = L2.q.toLowerCase();
  let l = S.kasus.filter(k => (!L2.p || k.Penyakit === L2.p) && (!L2.kc || k.Kecamatan === L2.kc) && (!L2.kl || k.Kelurahan === L2.kl) && (!L2.fk || k.Faskes === L2.fk) && (!L2.pe || k.PE === L2.pe) && (!L2.from || k._d >= L2.from) && (!L2.to || k._d <= L2.to) && (!q || k.Nama.toLowerCase().includes(q) || k.Kode.toLowerCase().includes(q)));
  const s = L2.sort, d = L2.dir; l.sort((a, b) => { const x = a[s], y = b[s]; return (x < y ? -1 : x > y ? 1 : a.Kode < b.Kode ? -1 : 1) * d; }); return l;
}
function llRender() {
  if (!$('#llBody')) return; const l = llList(), per = 25, pages = Math.max(1, Math.ceil(l.length / per)); S.LL.pg = Math.min(S.LL.pg, pages) || 1;
  $$('#llHead th').forEach(th => { const on = th.dataset.k === S.LL.sort; th.setAttribute('aria-sort', on ? (S.LL.dir > 0 ? 'ascending' : 'descending') : 'none'); th.querySelector('.ar').textContent = on ? (S.LL.dir > 0 ? '▲' : '▼') : ''; });
  const rows = l.slice((S.LL.pg - 1) * per, S.LL.pg * per);
  $('#llBody').innerHTML = rows.length ? rows.map(k => '<tr class="clk" data-act="open" data-k="' + esc(k.Kode) + '"><td class="nw fw6">' + esc(k.Kode) + '</td><td>' + esc(pShort(k.Penyakit)) + '</td><td class="w">' + esc(k.Nama) + '</td><td class="nw">' + k.Umur + ' th / ' + k.JK + '</td><td class="w">' + esc(k.Kelurahan ? k.Kelurahan + ', ' : '') + esc(k.Kecamatan) + '</td><td class="w">' + esc(fName(k.Faskes).replace('Puskesmas ', 'PKM ')) + '</td><td class="nw">' + fD(k._d) + '</td><td>' + peBadge(k) + '</td><td>' + labBadge(k) + '</td></tr>').join('') : '<tr><td colspan="9">' + emptyBox(S.kasus.length ? 'Tidak ada kasus yang cocok dengan filter.' : 'Belum ada kasus tercatat.') + '</td></tr>';
  $('#llPager').innerHTML = pagerHtml(l.length, S.LL.pg, per, 'llPg');
}
ACT.llXls = () => toXlsx(llList().map(k => ({ 'Kode Kasus': k.Kode, Penyakit: pName(k.Penyakit), Nama: k.Nama, Umur: k.Umur, JK: k.JK, Alamat: k.Alamat, Kecamatan: k.Kecamatan, Kelurahan: k.Kelurahan, Onset: k.Onset, Faskes: fName(k.Faskes), 'Status PE': k.PE, 'Status Lab': k.Lab, Lapor: k.Lapor })), 'Linelist', 'linelist_' + todayS() + '.xlsx');
_rv.ll = llRender;
let _pf; document.addEventListener('mouseover', e => { const r = e.target.closest('tr[data-act=open]'); if (!r) return; clearTimeout(_pf); _pf = setTimeout(() => prefetch(r.dataset.k), 180); });
document.addEventListener('touchstart', e => { const r = e.target.closest('tr[data-act=open]'); if (r) prefetch(r.dataset.k); }, { passive: true });
function prefetch(k) { if (!S.det[k] && k && k.startsWith('SMD')) call('kasus.detail', { kode: k }).then(r => { S.det[k] = r.data; }).catch(() => {}); }

/* ============ DETAIL KASUS ============ */
S.dtab = 'ring';
PAGES.detail = kode => {
  if (kode) S.cur = kode; const k = S.kasus.find(x => x.Kode === S.cur), pg = $('#pg-detail');
  if (!k) { pg.innerHTML = emptyBox('Kasus tidak ditemukan.'); return; }
  const edit = can('Dinkes', 'Puskesmas', 'RS'), f = S.fk[k.Faskes] || {};
  pg.innerHTML = '<div class="card mb16"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:16px"><div class="row" style="align-items:flex-start;gap:16px;flex:1;min-width:260px"><button class="btn sm" data-act="back" data-def="ll">' + ic('arrow-left', 's') + 'Kembali</button><div><h1 class="t" style="font-size:20px;line-height:28px">Kode Kasus: ' + esc(k.Kode) + ' · ' + esc(pName(k.Penyakit)) + '</h1><div class="row mt8">' + peBadge(k) + (k.Lab !== '-' ? labBadge(k) : '') + '</div></div></div><div class="acts">' + (edit ? '<button class="btn" data-act="pdf" data-m="view">' + ic('printer', 's') + 'Cetak PDF</button><button class="btn" data-act="pdf" data-m="dl">' + ic('download', 's') + 'Unduh PDF</button><button class="btn p" data-act="dEdit">' + ic('pencil', 's') + 'Edit</button>' : '') + '</div></div></div>' +
    '<div class="g detail" style="grid-template-columns:none"><div class="stack" style="grid-column:1/-1"></div></div>' +
    '<div class="detail g" style="display:grid;gap:16px"><div class="stack"><div class="card"><div class="ch"><h3>Identitas Pasien</h3><span class="bd mu">' + ic('lock', 's') + 'Terbatas</span></div><div class="kv"><div>Nama</div><div>' + esc(k.Nama) + '</div><div>Umur</div><div>' + k.Umur + ' Tahun</div><div>Jenis Kelamin</div><div>' + (k.JK === 'L' ? 'Laki-laki' : 'Perempuan') + '</div><div>Alamat</div><div>' + esc(k.Alamat) + '</div><div>Kecamatan</div><div>' + esc(k.Kecamatan) + '</div><div>Kelurahan</div><div>' + esc(k.Kelurahan || '-') + '</div><div>Faskes Pelapor</div><div style="color:var(--ink)">' + esc(f.Nama || k.Faskes) + '</div></div></div>' +
    '<div class="card"><div class="ch"><h3>Lokasi Kasus</h3><span class="mut">' + esc(k.Kecamatan) + '</span></div><div class="map sm" id="dtMap"></div><div class="kv mt8" style="background:var(--sub);border-radius:10px;padding:0 12px"><div>Lintang / Bujur</div><div class="num">' + (k.Lat != null ? k.Lat.toFixed(6) + ', ' + k.Lng.toFixed(6) : 'Belum diisi') + '</div></div></div></div>' +
    '<div class="card" style="min-width:0"><div class="tabs" role="tablist" id="dtTabs"><button data-act="dtab" data-t="ring" role="tab">Ringkasan</button><button data-act="dtab" data-t="pe" role="tab">Formulir PE</button><button data-act="dtab" data-t="lab" role="tab">Laboratorium</button>' + (isDK() ? '<button data-act="dtab" data-t="riw" role="tab">Riwayat</button>' : '') + '</div><div id="dtBody"></div></div></div>';
  pg.querySelector('.g.detail').remove();
  $$('#dtTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === S.dtab));
  if (k.Lat != null) ensureMap('dtMap').then(M => { if (!M || !liveMap('dtMap')) return; M.layer.clearLayers(); L.marker([k.Lat, k.Lng], { icon: pinIcon() }).addTo(M.layer); M.m.setView([k.Lat, k.Lng], 15, { animate: false }); }); else $('#dtMap').innerHTML = emptyBox('Titik lokasi belum diisi.', 'map-pin');
  if (!S.det[k.Kode]) { $('#dtBody').innerHTML = '<div class="stack"><div class="skel" style="height:24px;width:60%"></div><div class="skel" style="height:120px"></div></div>'; call('kasus.detail', { kode: k.Kode }).then(r => { S.det[k.Kode] = r.data; if (S.cur === k.Kode && S.route === 'detail') dtRender(); }).catch(e => { $('#dtBody').innerHTML = emptyBox(errMsg(e), 'alert-triangle'); }); } else dtRender();
};
ACT.dtab = t => { S.dtab = t.dataset.t; $$('#dtTabs button').forEach(b => b.classList.toggle('on', b === t)); dtRender(); };
const spSteps = s => { const st = [['Diambil', s.TglAmbil, s.Jenis || 'Spesimen'], ['Dikirim', s.TglKirim, fName(s.Lab)], ['Diterima', s.TglTerima, fName(s.Lab)], ['Hasil', s.TglHasil, s.Hasil ? (s.Metode || '') : '']]; const cur = st.map(x => !!x[1]).lastIndexOf(true); return '<div class="steps">' + st.map((x, i) => '<div class="step ' + (x[1] ? '' : 'no') + (i === cur ? ' cur' : '') + '"><h4><span>' + (i + 1) + '. ' + x[0] + '</span>' + (x[1] ? ic('check-circle', 's') : '') + '</h4>' + (i === 3 && s.Hasil ? bd(s.Hasil, s.Hasil === 'Positif' ? 'al' : 'ok') : '') + '<p>' + (x[1] ? fD(x[1]) + '<br><span class="mut">' + esc(x[2]) + '</span>' : 'Belum') + '</p></div>').join('') + '</div>'; };
function dtRender() {
  const k = S.kasus.find(x => x.Kode === S.cur), d = S.det[S.cur], el = $('#dtBody'); if (!k || !d || !el) return; const edit = can('Dinkes', 'Puskesmas', 'RS'), t = S.dtab;
  if (t === 'ring') {
    const sp = spOf(k.Kode), jw = d.jawaban; let h = '<div class="kv"><div>Tanggal onset</div><div>' + fD(k.Onset) + '</div><div>Tanggal lapor</div><div>' + fD(k.Lapor) + '</div><div>Minggu epidemiologi</div><div>Minggu ke-' + k._e.w + ' / ' + k._e.y + '</div><div>Status PE</div><div>' + peBadge(k) + '</div><div>Status laboratorium</div><div>' + (k.Lab === '-' ? 'Tidak ada spesimen' : labBadge(k)) + '</div><div>Diinput oleh</div><div>' + esc((jw && jw.Pengisi) || '-') + '</div></div>';
    if (!jw && edit) h += '<div class="banner mt16">' + ic('alert-triangle', 's') + 'Formulir PE belum diisi. <button class="btn sm" data-act="dtab" data-t="pe">Isi sekarang</button></div>';
    el.innerHTML = h;
  } else if (t === 'pe') {
    const tp = d.template || tplFor(k.Penyakit); if (!tp) { el.innerHTML = emptyBox('Tidak ada formulir PE aktif untuk penyakit ini.', 'file-text'); return; }
    let ans = {}; try { ans = d.jawaban ? JSON.parse(d.jawaban.Jawaban) : {}; } catch (e) {}
    el.innerHTML = '<div class="ch"><div><h3>' + esc(tp.Nama) + '</h3><small>Versi v' + tp.Versi + (d.jawaban ? ' · terakhir diisi ' + fDT(d.jawaban.Waktu) + ' oleh ' + esc(d.jawaban.Pengisi) : ' · belum diisi') + '</small></div></div><fieldset id="dtPE" style="border:0;padding:0;margin:0" ' + (edit ? '' : 'disabled') + '>' + formHtml(tplDef(tp), ans, 'dt_') + '</fieldset>' + (edit ? '<div class="row mt16" style="justify-content:space-between"><label class="row" style="cursor:pointer"><span class="sw"><input type="checkbox" id="dtSel" ' + (k.PE === 'Selesai' ? 'checked' : '') + '><i></i></span><span>PE selesai</span></label><button class="btn p" data-act="dtSavePE">' + ic('save', 's') + 'Simpan Data PE</button></div>' : '');
    S._dtp = tp;
  } else if (t === 'lab') {
    const sp = spOf(k.Kode); el.innerHTML = '<div class="ch"><div><h3>Alur & Hasil Pemeriksaan Spesimen</h3><small>' + (sp.length ? sp.length + ' spesimen tercatat' : 'Belum ada spesimen') + '</small></div><button class="btn p" data-act="labEdit" data-id="">' + ic('plus', 's') + 'Spesimen / Hasil Lab</button></div>' + (sp.length ? sp.map(s => '<div class="mb16"><div class="row" style="justify-content:space-between;margin-bottom:8px"><b>' + esc(s.Jenis || 'Spesimen') + '</b><button class="btn sm" data-act="labEdit" data-id="' + s.ID + '">' + ic('flask', 's') + 'Perbarui Hasil Lab</button></div>' + spSteps(s) + (s.Catatan ? '<p class="hint mt8">Catatan: ' + esc(s.Catatan) + '</p>' : '') + '</div>').join('') : emptyBox('Belum ada spesimen. Tambahkan spesimen yang diambil.', 'flask'));
  } else if (t === 'riw') {
    el.innerHTML = '<div class="ch"><h3>Riwayat Perubahan</h3></div><div class="tw"><table class="t"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Perubahan</th><th>Nilai lama → baru</th></tr></thead><tbody>' + (d.riwayat.length ? d.riwayat.map(r => '<tr><td class="nw">' + fDT(r.Waktu) + '</td><td>' + esc(r.Pengguna) + '</td><td class="w">' + esc(r.Bidang) + '</td><td class="w">' + esc(r.Lama) + ' → <b>' + esc(r.Baru) + '</b></td></tr>').join('') : '<tr><td colspan="4">' + emptyBox('Belum ada riwayat.') + '</td></tr>') + '</tbody></table></div>';
  }
}
ACT.dtSavePE = () => {
  const k = S.kasus.find(x => x.Kode === S.cur), tp = S._dtp, sel = $('#dtSel').checked, r = collectForm(tplDef(tp), $('#dtPE'));
  if (sel && Object.keys(r.errs).length) return toast('Lengkapi isian wajib sebelum menandai PE selesai.', 'wn', 'Belum lengkap');
  const oldPE = k.PE, old = S.det[k.Kode].jawaban; k.PE = sel ? 'Selesai' : 'Proses'; S.det[k.Kode].jawaban = { Kode: k.Kode, TemplateID: tp.ID, Versi: tp.Versi, Jawaban: JSON.stringify(r.ans), Pengisi: S.me.nama, Waktu: S.today + ' ' + new Date().toTimeString().slice(0, 5) }; PAGES.detail(); toast('Menyimpan data PE…', '', 'PE', 1500);
  call('kasus.pe', { kode: k.Kode, templateId: tp.ID, versi: tp.Versi, jawaban: r.ans, selesai: sel }).then(x => toast(x.message, '', 'PE')).catch(e => { k.PE = oldPE; S.det[k.Kode].jawaban = old; PAGES.detail(); toast(errMsg(e), 'er', 'Data PE gagal disimpan'); });
};
ACT.labEdit = t => {
  const k = S.kasus.find(x => x.Kode === S.cur), s = spOf(k.Kode).find(x => x.ID === t.dataset.id) || {}, labs = S.M.faskes.filter(f => f.Jenis === 'Lab').map(f => [f.Kode, f.Nama]);
  const dt = (id, l, v) => '<div class="fld"><label for="' + id + '">' + l + '</label><input class="inp" type="date" id="' + id + '" value="' + esc(v || '') + '"></div>';
  modal({ title: 'Spesimen & Hasil Laboratorium', body: '<div class="frow c2"><div class="fld"><label for="lbJ">Jenis spesimen</label><input class="inp" id="lbJ" value="' + esc(s.Jenis || '') + '" placeholder="Serum, swab tenggorok…"></div><div class="fld"><label for="lbM">Metode pemeriksaan</label><input class="inp" id="lbM" value="' + esc(s.Metode || '') + '"></div><div class="fld"><label for="lbL">Laboratorium tujuan</label><select class="sel" id="lbL">' + opts(labs, s.Lab || (can('Lab') ? S.me.faskes : ''), 'Pilih laboratorium') + '</select></div><div class="fld"><label for="lbH">Hasil</label><select class="sel" id="lbH">' + opts(['Positif', 'Negatif', 'Indeterminate', 'Tidak Memadai'], s.Hasil || '', 'Belum ada hasil') + '</select></div>' + dt('lbA', 'Tanggal diambil', s.TglAmbil) + dt('lbK', 'Tanggal dikirim', s.TglKirim) + dt('lbT', 'Tanggal diterima lab', s.TglTerima) + dt('lbR', 'Tanggal hasil', s.TglHasil) + '<div class="fld" style="grid-column:1/-1"><label for="lbC">Catatan</label><textarea class="txa" id="lbC" style="min-height:64px">' + esc(s.Catatan || '') + '</textarea></div></div><div class="err mt8" id="lbE" role="alert"></div>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="lbS">' + ic('save', 's') + 'Simpan</button>' });
  $('#lbS').onclick = () => {
    const sp = { ID: s.ID || '', Jenis: val('lbJ'), Metode: val('lbM'), Lab: val('lbL'), Hasil: val('lbH'), TglAmbil: val('lbA'), TglKirim: val('lbK'), TglTerima: val('lbT'), TglHasil: val('lbR'), Catatan: val('lbC') }, er = $('#lbE');
    const T = ['TglAmbil', 'TglKirim', 'TglTerima', 'TglHasil']; for (let i = 1; i < 4; i++) if (sp[T[i]] && sp[T[i - 1]] && sp[T[i]] < sp[T[i - 1]]) return er.textContent = 'Urutan tanggal tidak logis: ' + T[i] + ' sebelum ' + T[i - 1] + '.';
    if (sp.Hasil && !sp.TglHasil) return er.textContent = 'Isi tanggal hasil.'; if (!sp.Jenis && !sp.Hasil) return er.textContent = 'Isi jenis spesimen.';
    closeModal(true); labSave(k, sp);
  };
};
function labSave(k, sp) {
  const snapS = S.spes.slice(), lab0 = k.Lab, id = sp.ID || 'tmp' + Date.now(), ex = S.spes.findIndex(x => x.ID === sp.ID), row = Object.assign({ Kode: k.Kode }, sp, { ID: id });
  if (ex >= 0) S.spes[ex] = Object.assign(S.spes[ex], row); else S.spes.push(row); S.spIdx = null;
  const list = spOf(k.Kode); k.Lab = !list.length ? '-' : list.some(x => !x.Hasil) ? 'Menunggu' : list.some(x => x.Hasil === 'Positif') ? 'Positif' : list[list.length - 1].Hasil; delete S.det[k.Kode + '_x']; PAGES.detail(); toast('Menyimpan hasil lab…', '', 'Lab', 1500);
  call('kasus.lab', { kode: k.Kode, spesimen: sp }).then(r => { S.spes = S.spes.filter(x => x.Kode !== k.Kode).concat(r.data.spesimen); S.spIdx = null; k.Lab = r.data.lab; S.det[k.Kode] = null; call('kasus.detail', { kode: k.Kode }).then(x => { S.det[k.Kode] = x.data; if (S.route === 'detail') dtRender(); }); if (S.route === 'detail') PAGES.detail(); toast(r.message, '', 'Lab'); })
    .catch(e => { S.spes = snapS; S.spIdx = null; k.Lab = lab0; if (S.route === 'detail') PAGES.detail(); toast(errMsg(e), 'er', 'Hasil lab gagal disimpan'); });
}
ACT.dEdit = () => {
  const k = S.kasus.find(x => x.Kode === S.cur);
  modal({ title: 'Edit Data Kasus', body: '<div class="frow c2"><div class="fld"><label for="edN">Nama</label><input class="inp" id="edN" value="' + esc(k.Nama) + '"></div><div class="fld"><label for="edU">Umur</label><input class="inp" id="edU" type="number" min="0" max="120" value="' + k.Umur + '"></div><div class="fld"><label for="edJ">Jenis kelamin</label><select class="sel" id="edJ">' + opts([['L', 'Laki-laki'], ['P', 'Perempuan']], k.JK) + '</select></div><div class="fld"><label for="edO">Tanggal onset</label><input class="inp" type="date" id="edO" max="' + todayS() + '" value="' + k.Onset + '"></div><div class="fld"><label for="edP">Penyakit</label><select class="sel" id="edP">' + pOpts(k.Penyakit) + '</select></div><div class="fld"><label for="edS">Status PE</label><select class="sel" id="edS">' + opts(['Belum', 'Proses', 'Selesai'], k.PE) + '</select></div><div class="fld"><label for="edK">Kecamatan</label><select class="sel" id="edK" data-in="edkc">' + opts(kecList(), k.Kecamatan) + '</select></div><div class="fld"><label for="edL">Kelurahan</label><select class="sel" id="edL">' + opts(kelList(k.Kecamatan), k.Kelurahan, '—') + '</select></div><div class="fld" style="grid-column:1/-1"><label for="edA">Alamat</label><textarea class="txa" id="edA" style="min-height:64px">' + esc(k.Alamat) + '</textarea></div><div class="fld"><label for="edLa">Lintang</label><input class="inp" id="edLa" value="' + (k.Lat != null ? k.Lat : '') + '"></div><div class="fld"><label for="edLn">Bujur</label><input class="inp" id="edLn" value="' + (k.Lng != null ? k.Lng : '') + '"></div></div><div class="err mt8" id="edE" role="alert"></div>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="edSv">Simpan Perubahan</button>' });
  $('#edSv').onclick = () => {
    const p = { Nama: val('edN'), Umur: val('edU'), JK: val('edJ'), Onset: val('edO'), Penyakit: val('edP'), PE: val('edS'), Kecamatan: val('edK'), Kelurahan: val('edL'), Alamat: val('edA'), Lat: val('edLa'), Lng: val('edLn') };
    if (!p.Nama || !p.Alamat) return $('#edE').textContent = 'Nama dan alamat wajib diisi.'; if (p.Umur === '' || +p.Umur < 0 || +p.Umur > 120) return $('#edE').textContent = 'Umur harus 0–120.'; if (p.Onset > todayS()) return $('#edE').textContent = 'Onset tidak boleh di masa depan.';
    const diff = {}; Object.keys(p).forEach(f => { const o = k[f] == null ? '' : String(k[f]); if (String(p[f]) !== o) diff[f] = p[f]; }); if (!Object.keys(diff).length) { closeModal(); return toast('Tidak ada perubahan.', '', 'Edit'); }
    closeModal(true); const snap = Object.assign({}, k); Object.assign(k, diff); if (diff.Umur != null) k.Umur = +k.Umur; ['Lat', 'Lng'].forEach(f => { if (diff[f] !== undefined) k[f] = diff[f] === '' ? null : +diff[f]; }); prepKasus(k); S.det[k.Kode] = null; PAGES.detail(); toast('Menyimpan perubahan…', '', 'Edit', 1400);
    call('kasus.ubah', { kode: k.Kode, perubahan: diff }).then(r => { toast(r.message, '', 'Edit'); S.det[k.Kode] = null; if (S.route === 'detail') PAGES.detail(); }).catch(e => { Object.assign(k, snap); prepKasus(k); if (S.route === 'detail') PAGES.detail(); toast(errMsg(e), 'er', 'Perubahan dibatalkan'); });
  };
};
INP.edkc = t => { $('#edL').innerHTML = opts(kelList(t.value), '', '—'); };
const b64blob = (b64, type) => { const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type }); };
ACT.pdf = async t => {
  const m = t.dataset.m, old = t.innerHTML; t.disabled = true; t.innerHTML = '<span class="spin s"></span> Membuat PDF…';
  try {
    const r = await call('kasus.pdf', { kode: S.cur }), blob = b64blob(r.data.b64, 'application/pdf');
    if (m === 'dl') { downloadBlob(blob, r.data.nama); toast(r.data.nama, '', 'PDF diunduh'); }
    else { const u = URL.createObjectURL(blob); modal({ title: 'Pratinjau PDF — ' + S.cur, size: 'lg', body: '<iframe class="pdfv" data-url="' + u + '" src="' + u + '" title="Pratinjau PDF"></iframe>', foot: '<button class="btn" data-act="mclose">' + ic('x', 's') + 'Tutup</button><button class="btn p" id="pdDl">' + ic('download', 's') + 'Unduh</button>' }); $('#pdDl').onclick = () => downloadBlob(blob, r.data.nama); }
  } catch (e) { toast(errMsg(e), 'er', 'PDF gagal dibuat'); }
  t.disabled = false; t.innerHTML = old;
};
_rv.detail = () => { if (S.det[S.cur]) PAGES.detail(); };
