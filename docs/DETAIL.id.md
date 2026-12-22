<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · **Bahasa Indonesia** · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Tangkapan layar: pohon direktori tersemat di kiri, pratinjau kode asli DSH di kanan, satu tab per file secara default](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② Menu pohon ruang kerja | ③ Klik kanan setelah memilih |
| --- | --- |
| ![Tangkapan layar: menu pohon ruang kerja berisi sematan, pratinjau tab baru/di tempat, tampilkan file tersembunyi, tujuh sakelar fitur, dan Tentang & dukungan](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![Tangkapan layar: setelah memilih kode, menu klik kanan tiga item — Salin pilihan / Tempel ke percakapan baru / Tempel ke percakapan terbaru](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ Referensi masuk ke kotak percakapan | ⑤ Pratinjau segmen untuk file melebihi batas |
| --- | --- |
| ![Tangkapan layar: referensi kode muncul sebagai kapsul di kotak percakapan — hanya draf, tidak pernah terkirim otomatis](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![Tangkapan layar: pratinjau segmen file melebihi batas, hanya 256 KiB per segmen, dengan segmen sebelumnya / berikutnya / lompat ke byte / salin segmen ini](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**Meja Kerja File Ruang Kerja** bukan peramban file lain: plugin ini meningkatkan halaman “File” milik DeepSeek Harness sendiri. Ia hanya menambahkan satu **ikon “pohon ruang kerja”** ke header halaman itu, yang menunya berisi lima item: sematan, pratinjau tab baru, pratinjau di tempat, tampilkan file dan folder tersembunyi, dan tentang & dukungan (kedua baris pratinjau hanya muncul saat tersemat). Membuka pohon akan menyalakan sematan dan membagi bilah samping kanan menjadi dua panel; mengklik file menyerahkannya ke pratinjau asli DSH. Secara default setiap file terbuka di tab pratinjau baru seperti di editor; satu klik mengembalikannya ke satu tab dengan penggantian di tempat. Jalur, segarkan, pencarian, dan menu VS Code tidak tersentuh.

## Fitur

- **Pratinjau JSON (lipat & JSON5, aktif secara default)**: `.json`/`.jsonc`/`.json5` dibuka dalam pohon JSON yang dapat dilipat (root terbuka, kontainer bersarang terlipat, bentangkan/lipat semua); beralih ke sumber untuk sorotan JSON5; JSON ketat menawarkan fallback JSON5; pencarian, seleksi, dan penyegaran otomatis didukung; matikan di menu.
- **Penyorotan berkas konfigurasi (aktif secara default)**: templat `.env.*` seperti `.env.example`, `.env.local`, `.env.production` serta `.gitignore` / `.gitignore.example` dibuka dalam tampilan tersorot hanya-baca (komentar, kunci, `=`, nilai, kutipan, `export`; komentar, negasi `!`, direktori `/`, glob, dan escape); `.env` tetap memakai pratinjau host dan nama `*.example` tak dikenal seperti `config.example` tetap teks biasa; matikan lewat baris **Penyorotan berkas konfigurasi** di menu.
- **Manajemen berkas (aktif secara default)**: menu konteks berkas/folder di pohon ruang kerja menambahkan **Cari di berkas…**, **Ganti di berkas…** (folder) serta **Ganti nama…**, **Hapus…** (berkas dan folder). Pencarian menelusuri folder terpilih secara rekursif dan secara default melewati folder dependensi/build umum serta `.gitignore` (item yang diabaikan dan tersembunyi dapat ditampilkan), mendukung huruf besar/kecil, kata utuh, regex, dan glob include/exclude, mengelompokkan hasil per berkas dan melompat ke baris pratinjau; penggantian menampilkan pratinjau berkas terdampak terlebih dahulu, menjaga tiap berkas dengan versi, dan mempertahankan akhir baris/BOM; penghapusan memindahkan ke tempat sampah sistem secara default dan hanya meminta penghapusan permanen yang dikonfirmasi bila tempat sampah tidak tersedia; ganti nama/hapus menyinkronkan tab pratinjau yang terbuka. Sakelar **Manajemen berkas** di menu mematikan seluruh fitur.
- **Pratinjau kode lipat (aktif secara default)**: file kode seperti JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, template Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML, dan Vue dibuka langsung di pratinjau yang ada dengan lipat/bentang; tampilan HTML terender host tetap tersedia di «Buka dengan»; Blade melipat direktif blok seperti `@if`, `@foreach`, dan `@section`. Matikan lewat sakelar «Pratinjau lipat kode» di menu.
- **Halaman asli, ditingkatkan**: halaman File tidak diganti atau digambar ulang — hanya satu ikon masuk dan menunya yang disuntikkan; baris sematan bertuliskan **“Sematkan”** dengan status **“Disematkan / Belum disematkan”** di kanan.
- **Tersemat saat dibuka**: saat tab pohon muncul, sematan menyala dan bilah samping terbagi (pohon di kiri, pratinjau di kanan); status sematan diingat per sesi dan pelepasan sematan manual tidak diaktifkan kembali secara diam-diam.
- **Pratinjau asli**: render Markdown, penyorotan sintaks, gambar / PDF / Office semuanya memakai tipe pratinjau milik host; plugin tidak pernah membaca atau mengonversi isi file.
- **Tab baru secara default, seperti di editor**: setiap file yang diklik membuka tab pratinjau baru dan tab yang sudah terbuka tetap dipertahankan; mengklik file yang sudah terbuka hanya memfokuskannya. Halaman awal dari host hanya diambil alih oleh pratinjau pertama.
- **Penggantian di tempat sesuai permintaan**: pilih **Pratinjau di tempat** di menu ikon untuk kembali ke satu tab pratinjau yang menukar isinya (kedua baris independen dan tanda centang menunjukkan mode saat ini; keduanya hanya berlaku saat tersemat); dalam mode itu ⌘/Ctrl-klik tetap membuka tab baru. Mode diingat per sesi.
- **Tetap berfungsi setelah muat ulang**: setelah disegarkan atau dimulai ulang, host memulihkan kedua panel sementara memori plugin kosong; plugin mengadopsi panel yang sudah digambar di halaman (hanya membaca struktur halaman, tidak pernah membaca penyimpanan tata letak host), sehingga klik tetap masuk ke panel itu, dan plugin membaginya lagi jika panel digabung.
- **Tautan obrolan langsung masuk ke panel pratinjau**: saat tersemat, file yang dibuka dari percakapan AI (termasuk referensi nomor baris) langsung masuk ke panel pratinjau alih-alih berkedip sebentar di panel pohon lalu dipindahkan; jika hanya ada satu panel, plugin membaginya dan membuka file langsung di panel baru. Tautan web di percakapan (HTTP/HTTPS, dibuka host sebagai tab browser) juga masuk ke panel pratinjau tanpa menutupi pohon tersemat di kiri.
- **Tampilkan file dan folder tersembunyi**: setelah dicentang di menu, pohon langsung mencantumkan file dan direktori tersembunyi berawalan titik seperti `.git`, `.trae`, dan `.DS_Store`, dan menghapus centang langsung menyembunyikannya lagi; ini pilihan yang sama dengan tombol mata host di bilah pencarian (diingat per ruang kerja dan bertahan setelah muat ulang), jadi tanda centang menu selalu cocok dengan sakelar host.
- **Menampilkan dengan sekali klik**: saat tersemat, header pratinjau menyediakan tombol bidik; mengkliknya akan memperluas pohon tersemat ke file tersebut, menggulirnya hingga terlihat, dan menyorot seluruh baris. Folder yang terlipat terbuka tingkat demi tingkat, dan melepas sematan menyembunyikan tombol itu.
- **Tindakan pilihan**: pilih teks di pratinjau lalu klik kanan — **Salin pilihan**, **Tempel ke percakapan baru** dan **Tempel ke percakapan terbaru** (hanya mengisi draf, tidak pernah dikirim otomatis); pratinjau kode dan teks biasa menyertakan rentang baris/kolom yang tepat, pratinjau Markdown, PDF, dan Office menyertakan jalur file (plus rentang halaman untuk PDF/Office) tanpa mengarang nomor baris, sedangkan **pratinjau tersegmentasi** untuk file yang melebihi batas hanya mengambil teks yang terlihat (tanpa nomor gutter, tanpa jeda baris palsu di potongan keras). **Excel / CSV / TSV** digambar di kanvas tanpa seleksi DOM: pilih sel, tekan **⌘/Ctrl+C**, lalu tempel rentang yang disalin dari grup tindakan di header sebagai kutipan berpagar `tsv`; tanpa salinan baru hanya jalur file yang dikutip. HTML (iframe terisolasi) dan gambar tetap hanya memberi referensi jalur, dan pratinjau HTML bawaan tidak meneruskan pilihan ke percakapan; untuk halaman web, plugin komunitas **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) disarankan.
- **Tentang & dukungan**: item terakhir di menu ikon membuka dialog yang menyebutkan nama plugin pemiliknya, berisi grup QQ, kode QR donasi Alipay / WeChat, versi plugin, dan repositori GitHub / Gitee; **Detail plugin ›** di bagian bawah membuka halaman plugin ini di panel **Plugins** DSH untuk mengaktifkan, menonaktifkan, atau mengonfigurasinya; kode QR diperbesar secara proporsional di dalam DSH alih-alih membuka peramban.
- **19 bahasa antarmuka**, mengikuti bahasa DSH, termasuk Arab kanan-ke-kiri; artefak yang diterbitkan adalah satu `dist/client.js` — tanpa langkah build, tanpa dependensi runtime tambahan.

## Instalasi

- **Marketplace plugin**: cari `dsh-files-workbench` di marketplace plugin DSH, lalu aktifkan di daftar **Plugins**.
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench` (profil mana pun; setelah itu mulai ulang DSH).
- **Folder lokal**: DSH → **Plugins** → **Tambah plugin** → pilih repositori ini; atau minta agen menjalankan `plugin_manager` `install_bundle` dengan folder ini.
- Setelah memasang atau memperbarui, mulai ulang DSH (macOS `Cmd+Q`, lalu buka lagi) atau segarkan halaman (`Cmd+R`) agar bundel klien baru dimuat.

## Penggunaan

1. Buka bilah samping kanan, klik **+** dan pilih kartu asli **“File ruang kerja”** di halaman panduan (plugin tidak menambahkan kartu sendiri).
2. Sematan menyala otomatis dan bilah samping kanan terbagi menjadi dua panel (jika dua panel sudah ada atau ruang tidak cukup, aturan penempatan host berlaku).
3. Klik file di pohon → file terbuka di pratinjau asli DSH (secara default di tab pratinjau baru).
4. Klik file lain → tab lain terbuka dan tab sebelumnya tetap ada; mengklik file yang sudah terbuka hanya memfokuskannya. Untuk kembali ke satu tab pratinjau dengan penggantian di tempat, buka menu **ikon “pohon ruang kerja”** lalu pilih **Pratinjau di tempat** (dalam mode itu ⌘/Ctrl-klik tetap membuka tab baru). Pilih **Tab baru per file** untuk kembali.
5. Saat tersemat, klik tombol bidik di header pratinjau untuk memperluas pohon tersemat ke file tersebut dan menyorot seluruh baris (folder yang terlipat terbuka tingkat demi tingkat).
6. Ingin file tersembunyi juga muncul: buka menu **ikon “pohon ruang kerja”** dan centang **Tampilkan file dan folder tersembunyi**; pohon langsung mencantumkan file dan direktori tersembunyi berawalan titik. Hapus centang untuk menyaringnya lagi.
7. Pilih **Sematkan** di menu (tertulis “Disematkan” di kanan) untuk mengembalikan kendali ke host; pilih lagi untuk menyematkan kembali. Item terakhir di menu — **Tentang & dukungan** — membuka dialog umpan balik.

## Keamanan dan privasi

- Hanya-baca: plugin tidak memiliki kemampuan menulis dan tidak pernah mengubah izin file host.
- Plugin tidak pernah membaca isi file: ia hanya menyerahkan alamat file ke pratinjau asli, yang tetap memakai pemeriksaan ruang kerja dan izin dari host.
- Tidak ada data yang dikumpulkan atau diunggah; status sematan dan memori mode pratinjau hanya hidup di `localStorage` lokal.

## Kompatibilitas

- Memerlukan DSH `>= 0.2.2-rc.5`.
- **Platform**: berjalan di macOS, Windows, dan Linux di mana pun DSH berjalan. Plugin ini adalah JavaScript sisi klien biasa: tidak memiliki modul native, kode khusus sistem operasi, maupun dependensi runtime tambahan (pintasan: ⌘ di macOS, Ctrl di Windows dan Linux).
- Hanya memakai API bilah samping kanan publik; tidak menggantikan UI host atau mengganggu plugin lain.

## Bergabung dalam diskusi

Grup QQ: **391528810** — pindai untuk bergabung.

Versi 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Bagian “Dukung proyek ini” di README memuat kode donasi penulis; **Tentang & dukungan** di menu ikon header File membuka dialog yang sama di dalam DSH, tempat kode QR dapat diperbesar di tempat; **Detail plugin ›** di dialog membuka halaman plugin ini di panel **Plugins** DSH untuk mengaktifkan, menonaktifkan, atau mengonfigurasinya.

## Dukungan

| Tentang & dukungan | Kode QR diperbesar di aplikasi |
| --- | --- |
| ![Dialog tentang & dukungan](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![Kode QR diperbesar](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![Kode QR grup QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![Kode QR Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![Kode QR WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
