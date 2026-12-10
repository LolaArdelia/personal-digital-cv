# Lola Ardelia Wardani — Personal Digital CV

Website **Personal Digital CV** yang responsif dan interaktif milik **Lola Ardelia Wardani**, mahasiswa D4 Teknik Telekomunikasi Politeknik Negeri Semarang yang berorientasi pada pengembangan kompetensi di bidang telekomunikasi dan infrastruktur jaringan.

Website ini dikembangkan sebagai proyek akademik untuk mata kuliah **Manajemen Jaringan Telekomunikasi (Telecommunication Network Management)** menggunakan pendekatan **Vibe Coding** (pengembangan berbantuan AI).

---

## Tujuan Proyek

- Menghadirkan identitas digital personal yang orisinal dan profesional bagi calon *Telecommunications Engineer*.
- Memadukan estetika portofolio teknik editorial dengan elemen visual bertema telekomunikasi yang halus.
- Menyediakan pengalaman pengguna yang interaktif, ringan, mudah diakses publik tanpa login, serta responsif di desktop, tablet, dan ponsel.
- Menjaga struktur kode tetap bersih dan sederhana agar mudah dipelihara serta dideploy melalui GitHub dan Vercel tanpa *build step*.

---

## Fitur Utama

- **Tiga Mode Tampilan (Light / Dark / Midnight):** Menggunakan palet warna utama (`#333446`, `#7F8CAA`, `#B8CFCE`, `#EAEFEF`) dan warna netral turunannya, tersimpan otomatis di `localStorage`, serta menyesuaikan preferensi sistem pada kunjungan pertama.
- **Dukungan Dwibahasa (ID / EN):** Pengalih bahasa Indonesia dan Inggris secara instan yang tersimpan di `localStorage`.
- **Navigasi Interaktif:** *Sticky header*, indikator *scroll-spy* untuk bagian aktif, *scroll progress bar* di bagian atas, *smooth scrolling*, serta menu *drawer* mobile yang mendukung navigasi keyboard.
- **Visual Jaringan Interaktif di Hero:** Animasi topologi jaringan berbasis HTML5 Canvas dengan node bergerak, interaksi kursor, dan paket sinyal berjalan (otomatis berhenti saat tidak terlihat di layar atau saat *reduced motion* aktif).
- **Tab Keahlian Aksesibel (WAI-ARIA):** Pengelompokan *Technical Skills* (grid bento dengan ikon *tools*), *Soft Skills*, dan *Languages*.
- **Galeri Proyek dengan Filter & Modal Detail:** Filter kategori proyek dengan animasi transisi FLIP dan jendela dialog `<dialog>` yang mendukung tombol `Esc`, panah `Kiri`/`Kanan`, penguncian *scroll*, serta pengembalian fokus.
- **Sertifikat & Prestasi dengan Pratinjau Multi-Halaman:** Kartu sorotan (BNSP RF Engineer & Silver Medal INASEC) dan daftar `<details>` yang dapat dibuka/tutup lengkap dengan pratinjau gambar sertifikat (termasuk navigasi halaman untuk sertifikat multi-halaman).
- **Kontak & Utilitas:** Tombol salin email sekali klik dengan notifikasi *toast*, tautan sosial media eksternal (`rel="noopener noreferrer"`), dan tombol *kembali ke atas*.
- **Fallback yang Aman:** Konten tetap terbaca meski JavaScript dinonaktifkan, serta *placeholder* konsisten bila gambar gagal dimuat.

---

## Teknologi yang Digunakan

- **HTML5** — Struktur semantik, WAI-ARIA, `<dialog>`, `<details>`, serta metadata SEO (Open Graph, Twitter Card, JSON-LD).
- **CSS3** — CSS Custom Properties untuk 3 tema, CSS Grid & Flexbox, tipografi responsif (`clamp()`), dukungan `prefers-reduced-motion`, dan gaya cetak (`@media print`).
- **Vanilla JavaScript (ES6+)** — Tanpa *framework*, tanpa *library* eksternal, dan tanpa dependensi *runtime*.
- **Google Fonts** — `Fraunces`, `Inter Tight`, dan `JetBrains Mono`.

---

## Struktur Folder Proyek

```text
portodela/
├── index.html                    # Dokumen HTML5 utama (dwibahasa ID/EN)
├── css/
│   └── styles.css                # Token 3 tema, tata letak, animasi, responsif & cetak
├── js/
│   └── script.js                 # Pengalih tema, i18n, kanvas jaringan, tab, filter, modal
├── assets/
│   ├── icons/
│   │   ├── favicon.svg           # Favicon vektor monogram LA
│   │   ├── apple-touch-icon.png  # Ikon sentuh 180×180 px
│   │   └── tools/                # Ikon perangkat lunak (Atoll, Packet Tracer, Arduino, CST, Word, Canva)
│   ├── images/                   # Foto profil, dokumentasi pengalaman, proyek, dan pratinjau sertifikat (.webp)
│   └── og-image.png              # Gambar pratinjau Open Graph (1200×630 px)
├── vercel.json                   # Konfigurasi hosting statis & cache header Vercel
├── .gitignore                    # Aturan pengecualian file Git
├── explain.md                    # Dokumentasi detail proses analisis dan pengerjaan
└── README.md                     # Dokumentasi utama proyek
```

---

## Cara Menjalankan Secara Lokal

Karena ini adalah website statis HTML/CSS/JavaScript murni tanpa proses *build*, jalankan dengan server statis lokal:

### Opsi 1: Python
```bash
python -m http.server 8000
```
Lalu buka `http://localhost:8000` di browser.

### Opsi 2: Node (`npx serve`)
```bash
npx serve .
```

### Opsi 3: VS Code Live Server
Buka folder proyek di VS Code, klik kanan `index.html`, lalu pilih **Open with Live Server**.

---

## Kustomisasi Konten & Gambar

### Mengubah Teks Konten
Edit langsung file `index.html`. Setiap teks dwibahasa menggunakan pasangan `<span class="id" lang="id">...</span>` dan `<span class="en" lang="en">...</span>`.

### Mengganti atau Menambah Gambar
1. Simpan gambar (disarankan format `.webp`) di folder `assets/images/`.
2. Pada `index.html`, ubah atribut `data-src="assets/images/nama-file.webp"` pada elemen `<figure class="media">` yang sesuai.
3. Untuk pratinjau sertifikat, isi atribut `data-cert-src` pada baris `<li class="row">`. Untuk sertifikat lebih dari satu halaman, pisahkan jalur file dengan tanda pipa (`|`), contoh: `data-cert-src="assets/images/sertif_p1.webp|assets/images/sertif_p2.webp"`.

---

## Repositori GitHub

- **URL Repositori:** `https://github.com/<username-github>/<nama-repo>` *(placeholder — ganti setelah push ke GitHub)*

### Langkah Publikasi ke GitHub
```bash
git init
git add .
git commit -m "Initial commit: Personal Digital CV"
git branch -M main
git remote add origin https://github.com/<username-github>/<nama-repo>.git
git push -u origin main
```

---

## Deployment ke Vercel

- **URL Website:** `https://<nama-proyek>.vercel.app` *(placeholder — ganti setelah deploy)*

### Langkah Deploy ke Vercel
1. Pastikan proyek sudah diunggah ke repositori GitHub **Public**.
2. Masuk ke [vercel.com](https://vercel.com) menggunakan akun GitHub.
3. Pilih **Add New → Project**, lalu impor repositori ini.
4. Biarkan **Framework Preset** pada **Other**, serta kosongkan **Build Command** dan **Output Directory** (konfigurasi statis sudah diatur di `vercel.json`).
5. Klik **Deploy**.
6. *(Opsional)* Setelah live, perbarui URL pada tag `og:image` dan `twitter:image` di `index.html` menjadi URL lengkap `https://<nama-proyek>.vercel.app/assets/og-image.png`.

---

## Kredit & Ucapan Terima Kasih

- **Pemilik CV & Konten:** Lola Ardelia Wardani
- **Pendekatan Pengembangan:** *Vibe Coding* (pengembangan berbantuan AI) untuk proyek akademik mata kuliah **Manajemen Jaringan Telekomunikasi**, Politeknik Negeri Semarang.
