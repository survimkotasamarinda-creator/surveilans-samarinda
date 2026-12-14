/* ============ PROFIL SAYA, FOTO, GANTI KATA SANDI ============ */
function renderMe() {
  const m = S.me; if (!m) return; const av = $('#meAv');
  av.innerHTML = m.foto ? '<img alt="" src="' + esc(m.foto) + '">' : esc(initials(m.nama));
  $('#meNm').textContent = m.nama;
}
function paintMe() {
  const m = S.me; if (!m) return; renderMe();
  $('#meRl').textContent = (m.peran === 'Dinkes' ? 'Petugas Dinkes' : m.peran === 'Lab' ? 'Petugas Lab' : 'Petugas ' + (m.peran === 'RS' ? 'RS' : 'Puskesmas')) + ' · ' + (m.faskesNama || '').replace(/^Puskesmas /, '');
}
function imgToData(f, o) {
  return new Promise((res, rej) => {
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return rej(new Error('Format harus PNG, JPG, atau WebP.'));
    if (f.size > 8 * 1024 * 1024) return rej(new Error('Ukuran file maksimal 8 MB.'));
    const rd = new FileReader(); rd.onerror = () => rej(new Error('File tidak dapat dibaca.'));
    rd.onload = () => { const im = new Image(); im.onerror = () => rej(new Error('Gambar tidak valid.'));
      im.onload = () => { for (const mx of o.sizes) { const cv = document.createElement('canvas'); let sw = im.width, sh = im.height, sx = 0, sy = 0; const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m; cv.width = cv.height = mx; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, mx, mx); cx.drawImage(im, sx, sy, sw, sh, 0, 0, mx, mx); const u = cv.toDataURL('image/jpeg', .82); if (u.length <= o.len) return res(u); } rej(new Error('Foto terlalu kompleks. Pilih foto lain.')); };
      im.src = rd.result; };
    rd.readAsDataURL(f);
  });
}
const pwField = (id, label, auto) => '<div class="fld"><label for="' + id + '">' + label + '</label><div style="position:relative"><input class="inp" id="' + id + '" type="password" autocomplete="' + auto + '" style="padding-right:48px"><button type="button" class="icb" data-act="eye" aria-label="Tampilkan kata sandi" style="position:absolute;right:0;top:0">' + ic('eye') + '</button></div></div>';
const pwBlock = forced => '<div class="stack" style="gap:12px">' + pwField('pwOld', forced ? 'Kata sandi awal (yang diberikan admin)' : 'Kata sandi saat ini', 'current-password') + pwField('pwNew', 'Kata sandi baru', 'new-password') + pwField('pwNew2', 'Ulangi kata sandi baru', 'new-password') + '<p class="hint">Minimal 8 karakter, mengandung huruf dan angka. Setelah diubah, perangkat lain yang sedang masuk akan keluar otomatis.</p><div class="err" id="pwErr" role="alert"></div><button class="btn p" id="pwGo">' + ic('key', 's') + 'Ubah Kata Sandi</button></div>';
S._foto = undefined;
ACT.profil = () => {
  const m = S.me; S._foto = undefined; closeSide();
  if (m.darurat) return toast('Akun darurat tidak memiliki profil. Kelola lewat editor Apps Script (resetAksesDarurat).', 'wn', 'Akun darurat', 5000);
  modal({ title: 'Profil Saya', size: '', body: '<div class="stack" style="gap:20px"><div class="row" style="gap:16px;flex-wrap:nowrap"><span class="av xl" id="prAv"></span><div class="stack" style="gap:8px"><div class="row"><label class="btn sm" style="cursor:pointer">' + ic('upload', 's') + 'Unggah foto<input type="file" id="prFile" accept="image/png,image/jpeg,image/webp" hidden></label><button class="btn sm" id="prDel">' + ic('trash', 's') + 'Hapus</button></div><span class="hint">Foto dipotong persegi otomatis. PNG, JPG, atau WebP.</span></div></div><div class="err" id="prFe"></div>' +
    '<div class="frow c2"><div class="fld"><label for="prN">Nama tampilan</label><input class="inp" id="prN" maxlength="100" value="' + esc(m.nama) + '"></div><div class="fld"><label for="prW">No. WhatsApp</label><input class="inp" id="prW" inputmode="tel" value="' + esc(m.wa || '') + '"></div><div class="fld"><label for="prE">Email (untuk masuk)</label><input class="inp" id="prE" value="' + esc(m.email) + '" disabled><span class="hint">Email diubah oleh admin Dinkes.</span></div><div class="fld"><label>Peran & fasilitas</label><input class="inp" value="' + esc(m.peran + ' · ' + m.faskesNama) + '" disabled></div></div><div class="err" id="prErr" role="alert"></div><div class="row" style="justify-content:flex-end"><button class="btn p" id="prSave">' + ic('save', 's') + 'Simpan Profil</button></div>' +
    '<hr style="border:0;border-top:1px solid var(--bd);margin:0"><div><h3 style="font-size:16px;margin-bottom:12px">Ganti Kata Sandi</h3>' + pwBlock(false) + '</div></div>', foot: '<button class="btn" data-act="mclose">Tutup</button>' });
  const showAv = () => { const f = S._foto === undefined ? m.foto : S._foto; $('#prAv').innerHTML = f ? '<img alt="Foto profil" src="' + esc(f) + '">' : esc(initials($('#prN').value || m.nama)); }; showAv();
  $('#prN').oninput = () => { if (!(S._foto === undefined ? m.foto : S._foto)) showAv(); };
  $('#prFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#prFe').textContent = ''; try { S._foto = await imgToData(f, { sizes: [192, 144, 112, 96], len: 30000 }); showAv(); } catch (x) { $('#prFe').textContent = errMsg(x); } };
  $('#prDel').onclick = () => { S._foto = ''; showAv(); };
  $('#prSave').onclick = () => {
    const nama = val('prN'), wa = val('prW'), er = $('#prErr'); er.textContent = ''; if (nama.length < 2) return er.textContent = 'Nama tampilan minimal 2 karakter.';
    const old = { nama: m.nama, wa: m.wa, foto: m.foto }, body = { Nama: nama, WA: wa }; if (S._foto === '') body.hapusFoto = true; else if (S._foto) body.foto = S._foto;
    m.nama = nama; m.wa = wa; if (S._foto !== undefined) m.foto = S._foto; renderMe(); $('#meRl').textContent = $('#meRl').textContent; closeModal(true); toast('Menyimpan profil…', '', 'Profil', 1200);
    call('auth.profil', body).then(r => { m.nama = r.data.nama; m.wa = r.data.wa; m.foto = r.data.foto; paintMe(); SSN.del('snap'); toast(r.message, '', 'Profil'); }).catch(e => { Object.assign(m, old); renderMe(); toast(errMsg(e), 'er', 'Profil gagal disimpan'); });
  };
  bindPw(false);
};
function bindPw(forced) {
  $('#pwGo').onclick = async () => {
    const o = $('#pwOld').value, n = $('#pwNew').value, n2 = $('#pwNew2').value, er = $('#pwErr'); er.textContent = '';
    if (!o) return er.textContent = 'Isi kata sandi saat ini.'; if (n.length < 8) return er.textContent = 'Kata sandi baru minimal 8 karakter.'; if (!/[A-Za-z]/.test(n) || !/\d/.test(n)) return er.textContent = 'Kata sandi baru harus mengandung huruf dan angka.'; if (n !== n2) return er.textContent = 'Ulangi kata sandi baru dengan sama persis.'; if (n === o) return er.textContent = 'Kata sandi baru harus berbeda dari yang lama.';
    const b = $('#pwGo'); b.disabled = true; b.innerHTML = '<span class="spin s"></span> Menyimpan…';
    try { const r = await call('auth.password', { lama: o, baru: n }); S.token = r.data.token; LS.set('tok', S.token); S.me.wajib = false; closeModal(true, true); toast(r.message, '', 'Kata sandi'); if (forced) { loadBoot().then(() => refreshView()).catch(() => {}); } }
    catch (e) { er.textContent = errMsg(e); b.disabled = false; b.innerHTML = ic('key', 's') + 'Ubah Kata Sandi'; }
  };
}
function forcePw() {
  if (!S.me || !S.me.wajib || $('#mdl').classList.contains('on') && _mdlLock) return;
  modal({ title: 'Ganti kata sandi awal', size: 'sm', locked: true, nofocus: false, body: '<div class="banner">' + ic('lock', 's') + 'Demi keamanan, Anda wajib membuat kata sandi sendiri sebelum memakai aplikasi.</div>' + pwBlock(true), foot: '<button class="btn" id="pwOut" style="margin-right:auto">' + ic('log-out', 's') + 'Keluar</button>' });
  bindPw(true); $('#pwOut').onclick = () => { closeModal(true, true); ACT.logout(); };
}
