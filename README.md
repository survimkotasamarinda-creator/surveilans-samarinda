# Sistem Surveilans Samarinda — Frontend (GitHub Pages)

Frontend statis (HTML/CSS/JavaScript murni, tanpa build) untuk Sistem Informasi Surveilans
Penyakit Potensial KLB, Dinas Kesehatan Kota Samarinda. Backend: Google Apps Script (REST API JSON).

```
surveilans-samarinda/        ← folder ini = isi repository (index.html HARUS di root)
├── index.html
├── .nojekyll
├── README.md
├── PANDUAN-INSTALASI.md
├── css/
│   └── style.css
└── js/
    ├── config.js            ← SATU-SATUNYA berkas yang perlu diedit (isi GAS_URL)
    ├── api.js               ← klien fetch ke Apps Script (POST text/plain)
    ├── core.js  komponen.js  halaman-*.js  profil.js  app.js
```

## Konfigurasi
Buka `js/config.js`, ganti `GAS_URL` dengan URL Web App Apps Script (berakhiran `/exec`).
URL ini memang publik; data dilindungi login dan hak akses di server.

## Uji lokal (opsional)
```
python -m http.server 8000      # lalu buka http://localhost:8000
```

## Update
```
git add .
git commit -m "Deskripsi perubahan"
git push
```
Jika versi lama masih tampil: Ctrl+Shift+R. Naikkan `?v=` pada tag `<script>`/`<link>` di `index.html`
bila ingin memaksa semua pengguna memuat ulang berkas.

Panduan lengkap: **PANDUAN-INSTALASI.md**.
