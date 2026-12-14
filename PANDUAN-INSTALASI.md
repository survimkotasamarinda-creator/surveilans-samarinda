# 📋 PANDUAN INSTALASI — Sistem Surveilans Samarinda (Backend GAS + Frontend GitHub Pages)

Arsitektur: **GitHub Pages** (tampilan) ⇄ `fetch()` ⇄ **Google Apps Script** (REST API JSON) ⇄ Google Sheets/Drive.
Tidak ada iframe, tidak ada `google.script.run`, tidak ada `HtmlService`.

> **Sudah punya versi lama (iframe/HtmlService)?** Ikuti Bagian A.  Data di Google Sheets **tidak berubah dan tidak hilang**.
> **Instalasi baru dari nol?** Lewati Bagian A, jalankan Bagian B.

---

## BAGIAN A — Migrasi dari versi lama (data tetap)
1. Buka proyek Apps Script yang sudah ada.
2. Buka `Kode.gs` → **hapus seluruh isinya** → tempel isi `Kode.gs` versi 1.2 (berkas terpisah dari paket ini).
3. Hapus berkas `Index`, `Stylesheet`, `JavaScript` (tidak dipakai lagi): klik ⋮ di samping nama berkas → *Remove*.
4. Pastikan `appsscript.json` sesuai berkas dari paket ini (⚙ Project Settings → centang *Show appsscript.json*).
5. **Deploy → Manage deployments → ✏ (Edit) → Version: New version → Deploy.** URL `/exec` tetap sama.
6. **Jangan** menjalankan `setupAppEnvironment` lagi (tidak perlu).

## BAGIAN B — Instalasi baru (backend)
1. https://script.google.com → **Proyek baru** → ganti nama berkas `Code.gs` menjadi `Kode` → tempel isi `Kode.gs`.
2. ⚙ Project Settings → centang *Show appsscript.json* → ganti isinya dengan `appsscript.json` dari paket ini.
3. Pilih fungsi **`setupAppEnvironment`** → ▶ Run → izinkan akses. Catat **sandi admin Dinkes awal** dan **sandi akses darurat** dari *Execution log* (hanya tampil sekali). ⚠️ Jalankan **sekali saja**.
4. Jalankan **`pasangTrigger`** (antrean notifikasi, pengingat SKDR, cadangan mingguan).
5. *(Opsional uji coba)* **`isiDataContoh`**; hapus sebelum produksi dengan **`hapusDataContoh`**.
6. **Deploy → New deployment → ⚙ Web app** — *Execute as*: **Me** · *Who has access*: **Anyone** → Deploy → **salin URL `/exec`**.

## ✅ Uji backend (wajib sebelum lanjut)
Tempel URL ini di tab browser baru (ganti dengan URL Anda):
```
https://script.google.com/macros/s/XXXX/exec?action=ping
```
Harus tampil JSON seperti `{"success":true,"data":{"app":"Sistem Surveilans","versi":"1.2.0",...}}`.
Jika muncul halaman login Google → *Who has access* belum **Anyone**. Jika JSON `versi` lama → belum *New version*.

---

## BAGIAN C — Frontend di GitHub Pages

### Folder kerja (PENTING)
Ekstrak `surveilans-samarinda.zip`. Folder yang akan di-`git init` adalah folder **`surveilans-samarinda`** yang **langsung berisi `index.html`**.
> ⚠️ Windows "Extract All" kadang membuat folder ganda `surveilans-samarinda\surveilans-samarinda`. Masuklah ke yang paling dalam sampai `dir` menampilkan `index.html`.

### C1. Isi alamat backend
Buka `js/config.js` dengan Notepad, ganti `GANTI_DENGAN_URL_EXEC_ANDA` dengan URL `/exec` Anda (tetap di dalam tanda kutip). Simpan.

### C2. Pasang Git
Windows: https://git-scm.com/download/win (pengaturan default) · Mac: ketik `git --version` di Terminal · Linux: `sudo apt install git`.
Verifikasi: `git --version`

### C3. Identitas Git (sekali seumur komputer)
```
git config --global user.name "Nama Lengkap Anda"
git config --global user.email "email@akun-github-anda.com"
```

### C4. Buat repository di GitHub
github.com → **+** → **New repository** → nama: `surveilans-samarinda` → **Public** → **jangan** centang README/.gitignore/license → **Create repository**.

### C5. Masuk ke folder & verifikasi (SEBELUM git init)
Buka folder `surveilans-samarinda` di File Explorer → klik address bar → ketik `powershell` → Enter. Lalu:
```
dir
```
Harus terlihat `index.html`, folder `css`, folder `js`. Bila yang terlihat `backend`/`frontend`, Anda satu level terlalu tinggi — masuk ke dalamnya dulu.
Pastikan **tidak ada** berkas `.gs`.

### C6. Push pertama (satu per satu)
```
git init
git add .
git commit -m "Upload pertama"
git branch -M main
git remote add origin https://github.com/USERNAME/surveilans-samarinda.git
git push -u origin main
```
Saat diminta: **Username** = username GitHub; **Password** = *Personal Access Token* (bukan password akun). Layar kosong saat paste token itu **normal**.

**Membuat token:** https://github.com/settings/tokens → *Generate new token (classic)* → centang **repo** → Generate → salin `ghp_…` (hanya tampil sekali).
Alternatif visual: **GitHub Desktop** (https://desktop.github.com) → *Add Local Repository* → *Publish repository*.

### C7. Aktifkan Pages
Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main** · **/(root)** → Save → centang **Enforce HTTPS**.
Tunggu 1–2 menit: situs aktif di `https://USERNAME.github.io/surveilans-samarinda/`.

### C8. Uji
Buka situs → dashboard publik tampil → **Masuk** dengan akun Dinkes → ganti sandi awal.
Bila ada masalah: F12 → tab **Console** dan **Network**, kirim screenshot.

### C9. Update di kemudian hari
```
git add .
git commit -m "Deskripsi singkat"
git push
```
Tampilan lama masih muncul? **Ctrl+Shift+R** atau jendela Incognito.

---

## 🧯 Troubleshooting
| Gejala | Penyebab | Solusi |
|---|---|---|
| Layar "Alamat backend belum diisi" | `config.js` belum diisi | Isi `GAS_URL`, push ulang |
| "Tidak dapat terhubung ke server…" | URL salah / deployment bukan *Anyone* / offline | Uji `?action=ping` di browser; perbaiki setelan deployment |
| "Respons bukan JSON…" | Kuota Google habis atau izin belum *Anyone* | Tunggu/ulangi; cek izin deployment |
| Console: `CORS policy` | Ada pemanggilan POST dengan `application/json` | Jangan ubah `js/api.js`; POST wajib `text/plain` |
| Perubahan kode backend tidak berlaku | Lupa *New version* | Deploy → Manage deployments → Edit → New version |
| 404 di GitHub Pages | `index.html` tidak di root repo | Buka repo di GitHub: bila terlihat folder `frontend/`, lihat prosedur di bawah |
| Halaman tanpa styling | Folder `css/` `js/` tidak terjaga (mis. upload via web GitHub) | Selalu push lewat terminal (C6) |
| `Password authentication is not supported` | GitHub menolak sandi akun | Pakai Personal Access Token |
| `remote origin already exists` | Sudah pernah disambungkan | Lewati, lanjut `git push` |
| `src refspec main does not match any` | Belum ada commit | `git add .` lalu `git commit -m "Upload pertama"` |
| `LF will be replaced by CRLF` | Peringatan format baris | Abaikan |

**Salah folder (404 padahal semua perintah sukses):** `cd` ke folder yang berisi `index.html`, lalu
`git init` → `git add .` → `git commit -m "Fix folder"` → `git branch -M main` → `git remote add origin URL` → `git push -u origin main --force`
(`--force` menimpa isi repo dengan versi lokal yang benar; aman karena isi lama memang salah).

## 🔐 Catatan keamanan
- Repo publik hanya berisi tampilan + URL backend. Tidak ada kata sandi/token/ID Spreadsheet di dalamnya.
- Data pasien tetap dilindungi login, hak akses per peran, dan token sesi 12 jam yang hanya dikirim di body POST (HTTPS).
- Siapa pun dapat memanggil URL `/exec`, tetapi tanpa token yang sah hanya data agregat publik (angka < 5 disamarkan) yang dapat diambil.
- GAS tidak dapat membatasi asal domain (CORS); pembatasnya adalah autentikasi — jangan menonaktifkannya.

## 📖 Glosarium
**Repository** folder proyek di GitHub · **Commit** menyimpan perubahan dengan catatan · **Push** mengirim ke GitHub · **Branch** cabang (`main`) · **Token** "sandi khusus" GitHub untuk terminal.
