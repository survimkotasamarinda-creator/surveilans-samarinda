/* ============================================================
   api.js — klien REST ke Google Apps Script (gas-pro-api)
   • POST selalu Content-Type: text/plain (JSON di body) → tidak memicu CORS preflight
   • Token sesi hanya di body POST, tidak pernah di URL
   • Aksi baca di-retry 1x bila jaringan putus; aksi tulis TIDAK di-retry (cegah data ganda)
   ============================================================ */
'use strict';
const GAS_URL = String((window.APP_CONFIG || {}).GAS_URL || '').trim();
const gasSiap = () => /^https:\/\/script\.google\.com\/.+\/exec$/.test(GAS_URL) || /^http:\/\/localhost:\d+\/exec$/.test(GAS_URL); // localhost hanya untuk uji lokal
const AKSI_BACA = { boot: 1, 'pub.init': 1, 'kasus.detail': 1, 'skdr.get': 1, 'admin.get': 1, 'notif.log': 1, 'monev.get': 1 };
const GAGAL_JARINGAN = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda. Bila berulang, pastikan deployment Apps Script diatur "Who has access: Anyone".';

async function kirim(action, data) {
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 90000);
  try {
    const res = action === 'pub.init'
      ? await fetch(GAS_URL + '?action=pub.init', { signal: ctl.signal })
      : await fetch(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action, token: S.token, data: data || {} }), signal: ctl.signal });
    const teks = await res.text();
    try { const j = JSON.parse(teks); if (!j || typeof j !== 'object' || !('success' in j)) throw 0; return j; }
    catch (e) { throw { jaringan: true, message: 'Server mengembalikan respons yang bukan JSON (kemungkinan kuota Google habis atau izin deployment belum "Anyone"). Coba lagi sebentar.' }; }
  } catch (e) {
    if (e && e.jaringan) throw e;
    throw { jaringan: true, message: e && e.name === 'AbortError' ? 'Server terlalu lama merespons. Coba lagi.' : GAGAL_JARINGAN };
  } finally { clearTimeout(tm); }
}

function call(action, data) {
  S.pending++;
  if (!gasSiap()) { S.pending--; return Promise.reject({ message: 'Alamat backend (GAS_URL) belum diisi di js/config.js.', code: 'CONFIG' }); }
  const coba = async () => { try { return await kirim(action, data); } catch (e) { if (e && e.jaringan && AKSI_BACA[action]) { await new Promise(r => setTimeout(r, 900)); return kirim(action, data); } throw e; } };
  return coba().then(r => {
    S.pending--;
    if (r && r.success) return r;
    if (r && r.code === 'SESI' && S.token) sessionEnd();
    if (r && r.code === 'WAJIB_GANTI' && S.me) { S.me.wajib = true; setTimeout(forcePw, 50); }
    throw (r || { message: 'Respons kosong dari server.' });
  }, e => { S.pending--; throw e; });
}
