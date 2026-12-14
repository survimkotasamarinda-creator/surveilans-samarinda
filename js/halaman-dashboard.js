/* ============ LOGIN ============ */
PAGES.login = () => {
  $('#v-login').innerHTML = '<div class="auth"><div class="card"><div class="brand" style="padding:0 0 20px"><div class="logo"></div><div><b data-appname></b><small>Dinas Kesehatan Kota Samarinda</small></div></div><h1 class="t" style="font-size:22px;margin-bottom:20px">Masuk ke <span data-appname></span></h1>' +
    '<form id="lgForm" class="stack" style="gap:14px" novalidate><div class="fld"><label for="lgE">Email</label><input class="inp" id="lgE" type="email" autocomplete="username" inputmode="email" placeholder="nama@dinkes.samarindakota.go.id" required></div>' +
    '<div class="fld"><label for="lgP">Kata Sandi</label><div style="position:relative"><input class="inp" id="lgP" type="password" autocomplete="current-password" placeholder="Masukkan kata sandi" style="padding-right:48px" required><button type="button" class="icb" data-act="eye" aria-label="Tampilkan kata sandi" style="position:absolute;right:0;top:0">' + ic('eye') + '</button></div></div>' +
    '<div class="err" id="lgErr" role="alert"></div><div class="tr"><button type="button" class="btn gh sm" data-act="lupa">Lupa kata sandi?</button></div><button class="btn p blk" id="lgBtn" type="submit">Masuk</button></form>' +
    '<hr style="border:0;border-top:1px solid var(--bd);margin:20px 0 8px"><div style="text-align:center"><button class="btn gh" data-act="toPub">Lihat Dashboard Publik</button></div></div></div>';
  applyBrand(); $('#lgForm').onsubmit = doLogin;
};
ACT.eye = t => { const i = t.previousElementSibling; const s = i.type === 'password'; i.type = s ? 'text' : 'password'; t.innerHTML = ic(s ? 'eye-off' : 'eye'); t.setAttribute('aria-label', s ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'); };
ACT.lupa = () => modal({ title: 'Lupa kata sandi', size: 'sm', body: '<p>Kata sandi direset oleh petugas Dinkes. Hubungi admin sistem di Dinas Kesehatan Kota Samarinda agar kata sandi baru diterbitkan untuk akun Anda.</p>', foot: '<button class="btn p" data-act="mclose">Mengerti</button>' });
ACT.toPub = () => showView('pub'); ACT.toLogin = () => showView('login');
async function doLogin(e) {
  e.preventDefault(); const b = $('#lgBtn'), er = $('#lgErr'); er.textContent = '';
  const email = $('#lgE').value.trim(), pw = $('#lgP').value;
  if (!email || !pw) { er.textContent = 'Isi email dan kata sandi.'; return; }
  b.disabled = true; b.innerHTML = '<span class="spin s"></span> Memproses…';
  try { const r = await call('auth.login', { email, password: pw }); S.token = r.data.token; LS.set('tok', S.token); await loadBoot(); enterApp(); $('#lgP').value = ''; }
  catch (x) { er.textContent = errMsg(x); b.disabled = false; b.textContent = 'Masuk'; return; }
  b.disabled = false; b.textContent = 'Masuk';
}

/* ============ DASHBOARD PUBLIK (data agregat, <5 disamarkan) ============ */
S.P = { p: '', w: '', kc: '', kl: '' };
PAGES.pub = () => {
  const c = S.pub; if (!c) return;
  if (!$('#v-pub').dataset.b) {
    $('#v-pub').dataset.b = 1;
    $('#v-pub').innerHTML = '<header class="ptop"><div class="brand"><div class="logo"></div><div><b data-appname></b><small>Sistem Informasi Surveilans Kota Samarinda</small></div></div><div class="seg" role="group" aria-label="Mode tampilan"><button data-act="themeSet" data-th="terang">Terang</button><button data-act="themeSet" data-th="gelap">Gelap</button><button data-act="themeSet" data-th="sistem">Sistem</button></div><button class="btn p" data-act="toLogin">' + ic('log-in', 's') + 'Masuk</button></header>' +
      '<div class="page on" style="display:block"><div class="ph"><div><h1 class="t">Situasi Epidemiologi Kota Samarinda</h1><p class="sub" id="pbUp"></p></div><div class="filters">' +
      '<select class="sel" data-in="pf" data-k="p" aria-label="Penyakit" id="pfP"></select><select class="sel" data-in="pf" data-k="w" aria-label="Minggu" id="pfW"></select><select class="sel" data-in="pf" data-k="kc" aria-label="Kecamatan" id="pfKc"></select><select class="sel" data-in="pf" data-k="kl" aria-label="Kelurahan" id="pfKl"></select></div></div>' +
      '<div class="g"><div class="card c4"><div class="ch"><h3>Total Kasus</h3><span class="bd" id="pbWk"></span></div><div class="kpi num" id="pbTot"></div><p class="kpi-sub" id="pbTotS"></p></div><div class="card c4"><div class="ch"><h3>Penyakit Dipantau</h3><span class="bd ok">Aktif</span></div><div class="kpi num" id="pbPn"></div><p class="kpi-sub">Penyakit potensial KLB dalam sistem SKDR</p></div><div class="card c4"><div class="ch"><h3>Pembaruan Terakhir</h3>' + ic('clock') + '</div><div class="kpi num" style="font-size:28px" id="pbUp2"></div><p class="kpi-sub" id="pbFk"></p></div>' +
      '<div class="card c4"><div class="ch"><h3>Tren Kasus per Minggu</h3><small id="pbRng"></small></div><div class="chart"><canvas id="pbTren" role="img" aria-label="Grafik tren kasus per minggu"></canvas></div></div><div class="card c4"><div class="ch"><h3>Kasus per Kecamatan</h3><small>12 minggu terakhir</small></div><div id="pbKc"></div></div><div class="card c4"><div class="ch"><h3>Kasus per Kelurahan</h3><small>5 teratas · 12 minggu</small></div><div id="pbKl"></div></div>' +
      '<div class="card c12"><div class="ch"><div><h3>Peta Persebaran Kota Samarinda</h3><small>Jumlah kasus per kecamatan (pusat wilayah perkiraan)</small></div><span class="bd">' + ic('info', 's') + '&lt;5 kasus disamarkan</span></div><div class="map tall" id="pbMap" role="img" aria-label="Peta persebaran kasus per kecamatan"></div><div class="lgd"><span><i style="background:#9DBBEA"></i>Rendah</span><span><i style="background:var(--primary)"></i>Tinggi</span><span><i style="background:#c9d3e3;border-style:dashed"></i>&lt;5 (disamarkan)</span></div></div>' +
      '<div class="card c12 flush"><div class="ch"><div><h3>Ringkasan per Penyakit</h3><small>Perbandingan jumlah kasus dan tren terhadap minggu sebelumnya</small></div></div><div class="tw"><table class="t"><thead><tr><th>Penyakit</th><th class="tr">Jumlah Kasus</th><th class="tr">Tren</th></tr></thead><tbody id="pbTb"></tbody></table></div></div></div><div class="foot">© ' + new Date().getFullYear() + ' Dinas Kesehatan Kota Samarinda. Data agregat; angka di bawah 5 disamarkan untuk melindungi identitas pasien.</div></div>';
    $('#pfP').innerHTML = opts((c.penyakit || []).map(p => [p.Kode, p.Nama]), S.P.p, 'Penyakit: Semua');
    $('#pfW').innerHTML = opts(c.cube.weeks.slice().reverse().map(w => [w.tahun * 100 + w.minggu, 'Minggu ke-' + w.minggu + ' (' + fDs(w.mulai) + '–' + fD(w.akhir) + ')']), S.P.w, '12 minggu terakhir');
    $('#pfKc').innerHTML = opts(kecList(), '', 'Kecamatan'); $('#pfKl').innerHTML = opts([], '', 'Kelurahan');
  }
  applyBrand(); applyTheme(); pubUpdate();
};
INP.pf = t => { S.P[t.dataset.k] = t.value; if (t.dataset.k === 'kc') { S.P.kl = ''; $('#pfKl').innerHTML = opts(kelList(S.P.kc), '', 'Kelurahan'); } pubUpdate(); };
function pubUpdate() {
  const c = S.pub; if (!c || !$('#pbTot')) return;
  const P = S.P, W = c.cube.weeks, wk = k => k.tahun * 100 + k.minggu, last = W[W.length - 1], cb = c.cube, MN = cb.min || 5, selW = P.w ? +P.w : null;
  const series = W.map(w => P.p ? (cb.ts.find(x => x[0] === P.p && x[1] === wk(w)) || [0, 0, 0])[2] : (cb.wt.find(x => x[0] === wk(w)) || [0, 0])[1]);
  const idx = selW ? W.findIndex(w => wk(w) === selW) : -1;
  const tot = idx >= 0 ? series[idx] : (P.p ? series.reduce((s, x) => s + x, 0) : cb.total);
  $('#pbTot').textContent = tot === 0 && (idx >= 0 || !P.p) ? (cb.total ? '<' + MN : '0') : nf(tot);
  $('#pbWk').textContent = idx >= 0 ? 'Minggu ke-' + W[idx].minggu : '12 minggu';
  $('#pbTotS').textContent = 'Akumulasi kasus terlaporkan di seluruh faskes';
  $('#pbPn').textContent = (c.penyakit || []).length; $('#pbUp2').textContent = fD(cb.updated.slice(0, 10)); $('#pbFk').textContent = 'Sinkronisasi otomatis dari ' + cb.faskes + ' puskesmas & rumah sakit';
  $('#pbUp').textContent = 'Data agregat. Diperbarui: ' + fD(cb.updated.slice(0, 10)); $('#pbRng').textContent = 'M' + W[0].minggu + ' – M' + last.minggu + ' · seluruh kota';
  barChart('pbTren', W.map(w => 'M' + w.minggu), series, true);
  const kc = {}; cb.kc.filter(x => (!P.p || x[0] === P.p) && (!P.kc || x[1] === P.kc)).forEach(x => kc[x[1]] = (kc[x[1]] || 0) + x[2]);
  $('#pbKc').innerHTML = hBars(topN(kc, 6));
  const kl = {}; cb.kel.filter(x => (!P.p || x[0] === P.p) && (!P.kc || x[1] === P.kc) && (!P.kl || x[2] === P.kl)).forEach(x => kl[x[2]] = (kl[x[2]] || 0) + x[3]);
  $('#pbKl').innerHTML = hBars(topN(kl, 5));
  const mm = {}; kecList().forEach(k => { mm[k] = kc[k] ? { n: kc[k] } : { masked: true }; }); mapBubbles('pbMap', mm);
  const ci = idx >= 0 ? idx : W.length - 1, cw = wk(W[ci]), pw = ci > 0 ? wk(W[ci - 1]) : 0, pr = {};
  cb.ts.forEach(x => { const o = pr[x[0]] = pr[x[0]] || { c: 0, p: 0 }; if (x[1] === cw) o.c += x[2]; if (x[1] === pw) o.p += x[2]; });
  const rows = (c.penyakit || []).filter(p => (!P.p || p.Kode === P.p) && pr[p.Kode] && pr[p.Kode].c).sort((a, b) => pr[b.Kode].c - pr[a.Kode].c);
  $('#pbTb').innerHTML = rows.length ? rows.map(p => '<tr><td>' + esc(p.Nama) + '</td><td class="tr num">' + nf(pr[p.Kode].c) + '</td><td class="tr">' + trendBadge(pr[p.Kode].c, pr[p.Kode].p) + '</td></tr>').join('') : '<tr><td colspan="3">' + emptyBox('Tidak ada angka yang dapat ditampilkan (jumlah kurang dari ' + MN + ' disamarkan untuk melindungi identitas pasien).') + '</td></tr>';
}
_rv.pub = pubUpdate;

/* ============ DASHBOARD INTERNAL ============ */
S.D = { p: '', kc: '', w: 0 };
PAGES.dash = () => {
  if (!S.D.w) S.D.w = curWk().k;
  const pg = $('#pg-dash');
  if (!pg.dataset.b) {
    pg.dataset.b = 1;
    pg.innerHTML = pageHead('Dashboard', 'Ringkasan Surveilans', '', '<div class="filters"><select class="sel" data-in="df" data-k="p" aria-label="Penyakit">' + pOpts('', 'Semua Penyakit') + '</select><select class="sel" data-in="df" data-k="w" aria-label="Minggu epidemiologi">' + wkOpts(12, S.D.w) + '</select>' + (isDK() ? '<select class="sel" data-in="df" data-k="kc" aria-label="Wilayah">' + opts(kecList(), '', 'Wilayah: Semua') + '</select>' : '<span class="chip on" style="cursor:default">' + ic('map-pin', 's') + 'Wilayah: <span id="dWil"></span></span>') + '</div>') +
      '<div class="g"><div class="card c4"><div class="ch"><h3>Total Kasus</h3><span class="bd" id="dkW"></span></div><div class="kpi-row"><div class="kpi num" id="dk1"></div><div id="dk1s"></div></div><div class="kpi-sub" id="dk1t"></div></div>' +
      '<div class="card c4"><div class="ch"><h3>PE Selesai</h3><span class="bd ok">Target ≥ 90%</span></div><div class="kpi-row"><div class="kpi num" id="dk2"></div><div class="ringic ok" id="dk2i">' + ic('check') + '</div></div><div class="kpi-sub" id="dk2t"></div></div>' +
      '<div class="card c4"><div class="ch"><h3>Hasil Lab Menunggu</h3><span id="dk3b"></span></div><div class="kpi-row"><div class="kpi num" id="dk3"></div><div class="ringic al">' + ic('flask') + '</div></div><div class="kpi-sub" id="dk3t"></div></div>' +
      '<div class="card c4"><div class="ch"><div><h3>Kasus per Minggu Epidemiologi</h3><small>Distribusi 12 minggu terakhir</small></div></div><div class="nom chart"><canvas id="dBar" role="img" aria-label="Kasus per minggu epidemiologi"></canvas></div><div class="onlym" id="dDm"></div></div>' +
      '<div class="card c4"><div class="ch"><div><h3>Tren Kasus per Penyakit</h3><small>3 teratas, 12 minggu</small></div></div><div id="dLg"></div><div class="chart"><canvas id="dLine" role="img" aria-label="Tren kasus per penyakit"></canvas></div></div>' +
      '<div class="card c4"><div class="ch"><div><h3>Peta Sebaran Kasus</h3><small>10 Kecamatan di Kota Samarinda</small></div><button class="btn gh sm" data-act="go" data-go="ana">Buka Peta</button></div><div class="map" id="dMap" role="img" aria-label="Peta sebaran kasus"></div><div class="kpi-sub" id="dMapT"></div></div>' +
      '<div class="card c6 flush"><div class="ch"><div><h3>Kasus Terbaru</h3><small>Pembaruan real-time dari Puskesmas & RS</small></div><button class="btn gh sm" data-act="go" data-go="ll">Lihat Linelist</button></div><div class="tw"><table class="t stk1"><thead><tr><th>Kode Kasus</th><th>Penyakit</th><th>Fasilitas</th><th>Status</th></tr></thead><tbody id="dTb"></tbody></table></div></div>' +
      '<div class="card c3"><div class="ch"><h3>Alur PE</h3><small>SLA ≤ 24 Jam</small></div><ul class="tl"><li><i></i><div><b>1. Notifikasi Kasus</b><span>Laporan faskes diteruskan ke Dinkes.</span></div></li><li><i></i><div><b>2. Kunjungan Lapangan</b><span>Wawancara kontak erat & pengisian Form PE.</span></div></li><li><i class="g"></i><div><b>3. Spesimen & Finalisasi</b><span>Kirim sampel ke laboratorium & lapor Dinkes.</span></div></li></ul></div>' +
      '<div class="card c3"><div class="ch"><h3>Pusat Informasi</h3>' + ic('megaphone') + '</div><p class="mut" style="margin-bottom:12px;font-size:13px">Pedoman teknis & pengumuman resmi</p><div class="stack" style="gap:8px" id="dInfo"></div><button class="btn p blk mt16" data-act="go" data-go="info">Buka Pusat Informasi ' + ic('arrow-right', 's') + '</button></div></div>';
  }
  if (!isDK()) $('#dWil').textContent = S.me.faskesNama;
  dashUpdate();
};
INP.df = t => { S.D[t.dataset.k] = t.dataset.k === 'w' ? +t.value : t.value; dashUpdate(); };
function dashUpdate() {
  if (!$('#dk1')) return;
  const D = S.D, base = filt(S.kasus, { p: D.p, kc: D.kc }), W = weeksBack(12), cw = W.find(w => w.k === D.w) || W[11], pw = wkShift(cw, -1);
  const inW = base.filter(k => k._w === cw.k), prv = base.filter(k => k._w === pw.k);
  $('#dkW').textContent = 'Minggu ke-' + cw.w; $('#dk1').textContent = nf(inW.length);
  const sp = []; for (let i = 7; i >= 0; i--) { const e = wkShift(cw, -i); sp.push(base.filter(k => k._w === e.k).length); } $('#dk1s').innerHTML = miniBars(sp);
  $('#dk1t').innerHTML = trendBadge(inW.length, prv.length) + '<span>vs minggu lalu (' + nf(prv.length) + ')</span>';
  const sel = inW.filter(k => k.PE === 'Selesai').length, pct = inW.length ? sel / inW.length * 100 : 0;
  $('#dk2').innerHTML = nf(sel) + ' <small>/ ' + nf(inW.length) + '</small>'; $('#dk2t').innerHTML = bd((inW.length ? pct.toFixed(1).replace('.', ',') : '0') + '%', pct >= 90 || !inW.length ? 'ok' : 'wn') + '<span>kasus dengan PE selesai</span>';
  const menunggu = base.filter(k => k.Lab === 'Menunggu'), kd = new Set(menunggu.map(k => k.Kode)), lama = S.spes.filter(s => kd.has(s.Kode) && !s.Hasil && s.TglAmbil && (utc(S.today) - utc(s.TglAmbil)) / 864e5 > 7).length;
  $('#dk3').textContent = nf(menunggu.length); $('#dk3b').innerHTML = menunggu.length ? bd('Perlu Tindak Lanjut', 'al', 'alert-triangle') : bd('Tidak ada tunggakan', 'ok'); $('#dk3t').innerHTML = (lama ? bd(lama + ' > 7 hari', 'al') : '') + '<span>Spesimen belum ada hasil</span>';
  const ser = W.map(w => base.filter(k => k._w === w.k).length);
  barChart('dBar', W.map(w => w.w), ser, true); $('#dDm').innerHTML = dotMatrix(ser.slice(-6), W.slice(-6).map(w => 'M' + w.w), true);
  const per = {}; base.filter(k => k._w >= W[0].k).forEach(k => per[k.Penyakit] = (per[k.Penyakit] || 0) + 1);
  const top = topN(per, 3); $('#dLg').innerHTML = top.length ? legendHtml(top.map(t => pShort(t[0]))) : '';
  if (top.length) lineChart('dLine', W.map(w => 'M' + w.w), top.map(t => ({ name: pShort(t[0]), data: W.map(w => base.filter(k => k._w === w.k && k.Penyakit === t[0]).length) }))); else { const c = CH.dLine; if (c) { c.destroy(); delete CH.dLine; } }
  const r4 = base.filter(k => k._w >= wkShift(cw, -3).k && k._w <= cw.k), byk = agg(r4).kc; mapBubbles('dMap', byk);
  const tp = topN(byk, 1)[0]; $('#dMapT').innerHTML = tp ? '<span>Tertinggi: <b>' + esc(tp[0]) + '</b> (' + nf(tp[1]) + ' kasus)</span>' + (waspada(base, cw) ? bd('KLB Waspada', 'al', 'alert-triangle') : '') : '<span class="mut">Belum ada kasus pada 4 minggu terakhir.</span>';
  const rec = base.slice().sort((a, b) => a.Lapor < b.Lapor ? 1 : a.Lapor > b.Lapor ? -1 : a.Kode < b.Kode ? 1 : -1).slice(0, 6);
  $('#dTb').innerHTML = rec.length ? rec.map(k => '<tr class="clk" data-act="open" data-k="' + k.Kode + '"><td class="nw fw6">' + esc(k.Kode) + '</td><td>' + esc(pShort(k.Penyakit)) + '</td><td class="w">' + esc(fName(k.Faskes).replace('Puskesmas ', 'PKM ')) + '</td><td>' + (k.Lab === 'Menunggu' && k.PE === 'Selesai' ? labBadge(k) : peBadge(k)) + '</td></tr>').join('') : '<tr><td colspan="4">' + emptyBox('Belum ada kasus tercatat.') + '</td></tr>';
  $('#dInfo').innerHTML = S.info.slice(0, 2).map(i => '<button class="list-btn" data-act="infoOpen" data-i="' + i.ID + '"><div><b class="ell" style="max-width:150px">' + esc(i.Judul) + '</b><small>' + esc(i.Kategori) + '</small></div>' + ic('chevron-right', 's') + '</button>').join('') || '<p class="mut">Belum ada konten.</p>';
}
function waspada(base, cw) { const kc = {}; base.filter(k => k._w === cw.k).forEach(k => kc[k.Kecamatan] = (kc[k.Kecamatan] || 0) + 1); return Object.keys(kc).some(c => { if (kc[c] < 5) return false; let s = 0; for (let i = 1; i <= 4; i++) s += base.filter(k => k.Kecamatan === c && k._w === wkShift(cw, -i).k).length; return kc[c] >= 1.5 * Math.max(1, s / 4); }); }
_rv.dash = dashUpdate;
ACT.open = t => go('detail', t.dataset.k);

/* ============ ANALISIS & PETA ============ */
S.A = { p: '', kc: '', kl: '', from: 0, to: 0, mode: 'kec' };
PAGES.ana = () => {
  const pg = $('#pg-ana'), W = weeksBack(26);
  if (!S.A.from) { S.A.from = W[14].k; S.A.to = W[25].k; }
  if (!pg.dataset.b) {
    pg.dataset.b = 1;
    pg.innerHTML = pageHead('Analisis & Peta', 'Analisis & Peta', 'Orang, tempat, dan waktu — semua grafik, peta, dan tabel mengikuti filter yang sama.', '<button class="btn" data-act="anaXls">' + ic('download', 's') + 'Ekspor Excel</button>') +
      '<div class="card mb16"><div class="filters"><select class="sel" data-in="af" data-k="p" aria-label="Penyakit">' + pOpts('', 'Semua Penyakit') + '</select><select class="sel" data-in="af" data-k="from" aria-label="Dari minggu">' + opts(W.map(e => [e.k, 'Dari M' + e.w + ' ' + e.y]), S.A.from) + '</select><select class="sel" data-in="af" data-k="to" aria-label="Sampai minggu">' + opts(W.map(e => [e.k, 'Sampai M' + e.w + ' ' + e.y]), S.A.to) + '</select><select class="sel" data-in="af" data-k="kc" id="aKc" aria-label="Kecamatan">' + opts(kecList(), '', 'Semua Kecamatan') + '</select><select class="sel" data-in="af" data-k="kl" id="aKl" aria-label="Kelurahan">' + opts([], '', 'Semua Kelurahan') + '</select></div></div>' +
      '<div class="g"><div class="card c3"><div class="ch"><h3>Total Kasus</h3></div><div class="kpi num" id="aT"></div><div class="kpi-sub" id="aTs"></div></div><div class="card c3"><div class="ch"><h3>PE Selesai</h3></div><div class="kpi num" id="aPe"></div><div class="kpi-sub">dari total kasus pada filter</div></div><div class="card c3"><div class="ch"><h3>Lab Positif</h3></div><div class="kpi num" id="aLp"></div><div class="kpi-sub" id="aLps"></div></div><div class="card c3"><div class="ch"><h3>Median Umur</h3></div><div class="kpi num" id="aMu"></div><div class="kpi-sub">tahun</div></div>' +
      '<div class="card c8"><div class="ch"><div><h3>Waktu — Kurva Epidemik</h3><small>Jumlah kasus per minggu epidemiologi</small></div></div><div class="chart"><canvas id="aW" role="img" aria-label="Kurva epidemik"></canvas></div></div><div class="card c4"><div class="ch"><h3>Orang — Jenis Kelamin</h3></div><div class="chart"><canvas id="aJk" role="img" aria-label="Distribusi jenis kelamin"></canvas></div></div>' +
      '<div class="card c4"><div class="ch"><h3>Orang — Kelompok Umur</h3></div><div class="chart sm"><canvas id="aAge" role="img" aria-label="Distribusi umur"></canvas></div></div><div class="card c4"><div class="ch"><h3>Tempat — Kecamatan</h3></div><div id="aKcB"></div></div><div class="card c4"><div class="ch"><h3>Tempat — Kelurahan</h3></div><div id="aKlB"></div></div>' +
      '<div class="card c12"><div class="ch"><div><h3>Peta Persebaran</h3><small>Gelembung = jumlah kasus per kecamatan; titik = lokasi kasus (GPS)</small></div><div class="seg"><button data-act="amode" data-m="kec" class="on">Kecamatan</button><button data-act="amode" data-m="pt">+ Titik kasus</button></div></div><div class="map tall" id="aMap" role="img" aria-label="Peta persebaran kasus"></div></div>' +
      '<div class="card c12 flush"><div class="ch"><div><h3>Ringkasan per Penyakit</h3><small>Dibanding periode sebelumnya dengan panjang yang sama</small></div></div><div class="tw"><table class="t"><thead><tr><th>Penyakit</th><th class="tr">Jumlah</th><th class="tr">Periode lalu</th><th class="tr">Tren</th></tr></thead><tbody id="aTb"></tbody></table></div></div></div>';
  }
  anaUpdate();
};
INP.af = t => { const k = t.dataset.k; S.A[k] = (k === 'from' || k === 'to') ? +t.value : t.value; if (k === 'kc') { S.A.kl = ''; $('#aKl').innerHTML = opts(kelList(S.A.kc), '', 'Semua Kelurahan'); } if (S.A.from > S.A.to) { toast('Minggu awal tidak boleh setelah minggu akhir.', 'wn', 'Filter'); return; } anaUpdate(); };
ACT.amode = t => { S.A.mode = t.dataset.m; $$('[data-act=amode]').forEach(b => b.classList.toggle('on', b === t)); anaUpdate(); };
function anaList() { return filt(S.kasus, S.A); }
function anaUpdate() {
  if (!$('#aT')) return;
  const A = S.A, list = anaList(), a = agg(list), W = weeksBack(26).filter(w => w.k >= A.from && w.k <= A.to);
  $('#aT').textContent = nf(a.total); $('#aTs').textContent = W.length + ' minggu epidemiologi';
  $('#aPe').textContent = a.total ? Math.round(a.pe.Selesai / a.total * 100) + '%' : '0%';
  const lp = list.filter(k => k.Lab === 'Positif').length; $('#aLp').textContent = nf(lp); $('#aLps').textContent = list.filter(k => k.Lab !== '-').length + ' kasus diperiksa lab';
  const ages = list.map(k => k.Umur).sort((x, y) => x - y); $('#aMu').textContent = ages.length ? ages[Math.floor(ages.length / 2)] : '–';
  barChart('aW', W.map(w => 'M' + w.w), W.map(w => a.w[w.k] || 0), true);
  donut('aJk', ['Laki-laki', 'Perempuan'], [a.jk.L, a.jk.P]); barChart('aAge', ['<1', '1–4', '5–14', '15–44', '45–59', '≥60'], a.age, false);
  $('#aKcB').innerHTML = hBars(topN(a.kc, 8)); $('#aKlB').innerHTML = hBars(topN(a.kl, 8));
  mapBubbles('aMap', a.kc, { points: A.mode === 'pt' ? list : null });
  const span = W.length, prevF = Object.assign({}, A, { from: wkShift(epiOfKey(A.from), -span).k, to: wkShift(epiOfKey(A.from), -1).k }), pa = agg(filt(S.kasus, prevF));
  const rows = Object.keys(a.p).sort((x, y) => a.p[y] - a.p[x]);
  $('#aTb').innerHTML = rows.length ? rows.map(c => '<tr><td>' + esc(pName(c)) + '</td><td class="tr num">' + nf(a.p[c]) + '</td><td class="tr num mut">' + nf(pa.p[c] || 0) + '</td><td class="tr">' + trendBadge(a.p[c], pa.p[c] || 0) + '</td></tr>').join('') : '<tr><td colspan="4">' + emptyBox('Tidak ada kasus pada filter ini.') + '</td></tr>';
}
function epiOfKey(k) { const y = Math.floor(k / 100), w = k % 100, j4 = Date.UTC(y, 0, 4), w1 = j4 - new Date(j4).getUTCDay() * 864e5; return epi(ymd(w1 + (w - 1) * 7 * 864e5)); }
ACT.anaXls = () => toXlsx(anaList().map(k => ({ Kode: k.Kode, Penyakit: pName(k.Penyakit), Nama: k.Nama, Umur: k.Umur, JK: k.JK, Kecamatan: k.Kecamatan, Kelurahan: k.Kelurahan, Onset: k.Onset, Faskes: fName(k.Faskes), PE: k.PE, Lab: k.Lab })), 'Analisis', 'analisis_surveilans_' + todayS() + '.xlsx');
_rv.ana = anaUpdate;
