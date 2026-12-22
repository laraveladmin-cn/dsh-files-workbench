# Meja Kerja File Ruang Kerja · dsh-files-workbench

**Plugin ini tidak menggambar ulang halaman “File” milik DeepSeek Harness — ia hanya menambahkan satu ikon di header halaman itu sendiri: menunya memuat lima item — sematan, pratinjau tab baru, pratinjau di tempat, “Tampilkan file dan folder tersembunyi”, dan “Tentang & dukungan” (kedua baris pratinjau hanya muncul saat tersemat). Membuka pohon langsung menyematkannya dan membagi bilah samping kanan secara otomatis; mengklik file menyerahkannya ke pratinjau asli DSH — secara default setiap file terbuka di tab baru seperti di editor, dengan satu klik untuk kembali ke penggantian di tempat. Pohon tidak pernah bergeser, dan render Markdown, penyorotan kode, gambar, PDF, serta pratinjau Office semuanya tetap asli.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · **Bahasa Indonesia** · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.24.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## Masalah yang dipecahkan

Di halaman “File” asli DSH, pohon minggir untuk pratinjau dan klik berikutnya menggantikannya. Menjaga “pohon tersemat di satu sisi dan pratinjau asli mengikuti di sisi lain” memerlukan penyandaran manual dan bisa batal oleh klik berikutnya.

Plugin ini mengisi celah itu tanpa menggantikan apa pun:

- **Pratinjau JSON (lipat & JSON5, aktif secara default)**: `.json`/`.jsonc`/`.json5` dibuka dalam pohon JSON yang dapat dilipat (root terbuka, kontainer bersarang terlipat, bentangkan/lipat semua); beralih ke sumber untuk sorotan JSON5; JSON ketat menawarkan fallback JSON5; pencarian, seleksi, dan penyegaran otomatis didukung; matikan di menu.
- **Penyorotan berkas konfigurasi (aktif secara default)**: templat `.env.*` seperti `.env.example`, `.env.local`, `.env.production` serta `.gitignore` / `.gitignore.example` dibuka dalam tampilan tersorot hanya-baca (komentar, kunci, `=`, nilai, kutipan, `export`; komentar, negasi `!`, direktori `/`, glob, dan escape); `.env` tetap memakai pratinjau host dan nama `*.example` tak dikenal seperti `config.example` tetap teks biasa; matikan lewat baris **Penyorotan berkas konfigurasi** di menu.
- **Manajemen berkas (aktif secara default)**: menu konteks berkas/folder di pohon ruang kerja menambahkan **Cari di berkas…**, **Ganti di berkas…** (folder) serta **Ganti nama…**, **Hapus…** (berkas dan folder). Pencarian menelusuri folder terpilih secara rekursif dan secara default melewati folder dependensi/build umum serta `.gitignore` (item yang diabaikan dan tersembunyi dapat ditampilkan), mendukung huruf besar/kecil, kata utuh, regex, dan glob include/exclude, mengelompokkan hasil per berkas dan melompat ke baris pratinjau; penggantian menampilkan pratinjau berkas terdampak terlebih dahulu, menjaga tiap berkas dengan versi, dan mempertahankan akhir baris/BOM; penghapusan memindahkan ke tempat sampah sistem secara default dan hanya meminta penghapusan permanen yang dikonfirmasi bila tempat sampah tidak tersedia; ganti nama/hapus menyinkronkan tab pratinjau yang terbuka. Sakelar **Manajemen berkas** di menu mematikan seluruh fitur.
- **Pratinjau kode lipat (aktif secara default)**: file kode seperti JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, template Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML, dan Vue dibuka langsung di pratinjau yang ada dengan lipat/bentang; tampilan HTML terender host tetap tersedia di «Buka dengan»; Blade melipat direktif blok seperti `@if`, `@foreach`, dan `@section`. Matikan lewat sakelar «Pratinjau lipat kode» di menu.
- **Halaman asli, ditingkatkan**: jalur, segarkan, pencarian, dan menu VS Code tetap di tempatnya; satu-satunya tambahan adalah **ikon “pohon ruang kerja”** di kanan header tersebut. Ikon ini membuka menu berisi lima item — **Sematkan** (dengan label status “Disematkan / Belum disematkan” di kanan), **Tab baru per file**, **Pratinjau di tempat** (kedua baris pratinjau menampilkan tanda centang untuk mode saat ini dan hanya muncul saat tersemat), **Tampilkan file dan folder tersembunyi** (pohon ikut mencantumkan entri tersembunyi saat dipilih), dan **Tentang & dukungan** — dengan garis pemisah antara “Tampilkan file dan folder tersembunyi” dan “Tentang & dukungan”. Memilih sebuah baris membiarkan menu tetap terbuka sehingga Anda bisa mengganti beberapa opsi berturut-turut.
- **Tersemat saat dibuka**: begitu tab pohon muncul, sematan menyala dan bilah samping kanan terbagi menjadi dua panel — pohon di kiri, pratinjau di kanan. Status sematan diingat per sesi, dan pelepasan sematan secara manual tidak diaktifkan kembali secara diam-diam.
- **Pratinjau asli**: isi file dirender oleh tipe pratinjau milik DSH sendiri (Markdown, penyorotan sintaks, gambar, PDF, Office…). Plugin tidak pernah membaca file, mengonversi isi, atau meminta akses tulis.
- **Tab baru secara default, seperti di editor**: setiap klik file membuka tab baru di panel pratinjau dan mempertahankan tab sebelumnya; mengklik file yang sudah terbuka hanya memfokuskan tabnya. Halaman default yang ditanam host saat pemisahan hanya diambil alih oleh pratinjau pertama.
- **Penggantian di tempat saat diminta**: pilih **Pratinjau di tempat** di menu ikon untuk kembali ke perilaku lama — satu tab pratinjau per panel, dan mengklik file lain menukar isinya. Dalam mode ini **⌘/Ctrl+klik** tetap membuka tab baru. Mode diingat per sesi dan bertahan setelah mulai ulang.
- **Tampilkan file dan folder tersembunyi**: centang **Tampilkan file dan folder tersembunyi** di menu dan pohon langsung mencantumkan file serta direktori tersembunyi berawalan titik seperti `.git`, `.trae`, dan `.DS_Store`; hapus centang dan entri itu kembali disembunyikan. Ini pilihan yang sama yang diubah tombol mata bawaan host di bilah pencarian, diingat per ruang kerja dan bertahan setelah muat ulang, jadi tanda centang menu selalu cocok dengan sakelar host tersebut.
- **Tetap berfungsi setelah muat ulang**: setelah menyegarkan halaman atau memulai ulang DSH, host memulihkan tata letak dua panel sebelumnya sementara memori plugin kosong. Sebelum membuka file, plugin mengadopsi panel pratinjau yang sudah digambar host (hanya membaca struktur halaman, tidak pernah membaca penyimpanan tata letak host), sehingga klik tetap masuk ke panel itu; jika panel digabung, klik berikutnya akan membaginya lagi.
- **Tautan chat langsung masuk ke panel pratinjau**: saat tersemat, file yang dibuka dari percakapan AI (termasuk referensi dengan nomor baris) langsung masuk ke panel pratinjau, bukan berkedip sebentar di panel pohon lebih dulu; jika hanya ada satu panel, plugin membaginya dan membuka file langsung di panel baru. **Tautan web** di percakapan (HTTP/HTTPS, dibuka host sebagai tab browser) juga masuk ke panel pratinjau tanpa menutupi pohon tersemat di kiri.
- **Tindakan pilihan**: pilih teks di pratinjau lalu klik kanan — **Salin pilihan**, **Tempel ke percakapan baru** dan **Tempel ke percakapan terbaru**, satu daftar datar tiga baris (tanpa submenu). Saat menambahkan, jalur file, rentang pilihan dan teks ditulis ke kotak input percakapan tujuan (hanya draf, tidak pernah dikirim) lalu berpindah ke percakapan itu. Pratinjau kode dan teks biasa mengutip rentang baris/kolom yang tepat; pratinjau Markdown, PDF dan Office mengutip jalur file (plus rentang halaman untuk PDF/Office) tanpa mengarang nomor baris, dan **pratinjau tersegmentasi** untuk file yang melebihi batas hanya mengutip teks yang terlihat (tanpa nomor gutter, tanpa jeda baris palsu di potongan keras). **Excel / CSV / TSV** digambar di kanvas tanpa seleksi DOM: pilih sel, tekan **⌘/Ctrl+C**, lalu gunakan grup tindakan di header pratinjau untuk menempelkan rentang yang disalin sebagai kutipan berpagar `tsv`; tanpa salinan baru, hanya jalur file yang dikutip. Pratinjau gambar dan biner tetap hanya mengutip jalur. Untuk halaman web, pasang plugin komunitas **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) untuk menjelajah dan mengutip pilihan halaman; file `.html` lokal dapat beralih ke **Buka dengan › Kode/Teks biasa** untuk kutipan baris/kolom yang tepat.
- **Tampilkan dengan satu klik**: saat tersemat, header pratinjau mendapat tombol crosshair. Satu klik membuka pohon tersemat hingga file tersebut, menggulirnya ke tampilan dan menyorot seluruh baris. Folder yang terlipat terbuka tingkat demi tingkat, sorotan mengikuti saat file lain dipratinjau, dan melepas sematan menyembunyikan tombol.
- **Tentang & dukungan**: item terakhir di menu ikon membuka dialog bawaan yang menyebutkan nama plugin pemiliknya, berisi grup QQ **391528810**, kode QR donasi penulis, versi plugin, dan repositori GitHub / Gitee; **Detail plugin ›** di bagian bawah membuka halaman plugin ini di panel **Plugins** DSH untuk mengaktifkan, menonaktifkan, atau mengonfigurasinya, dan mengklik kode QR memperbesarnya di dalam DSH alih-alih membuka peramban.
- **19 bahasa antarmuka**: teks mengikuti bahasa DSH secara langsung. Artefak yang diterbitkan adalah satu `dist/client.js` — tanpa langkah build, tanpa dependensi runtime tambahan, JavaScript murni.

## Tangkapan layar

![Tangkapan layar: pohon direktori tersemat di kiri, pratinjau kode asli DSH di kanan, satu tab per file secara default](../images/preview-pinned.en.webp)

| ② Menu pohon ruang kerja | ③ Klik kanan setelah memilih |
| --- | --- |
| ![Tangkapan layar: menu pohon ruang kerja berisi sematan, pratinjau tab baru/di tempat, tampilkan file tersembunyi, tujuh sakelar fitur, dan Tentang & dukungan](../images/preview-menu.en.webp) | ![Tangkapan layar: setelah memilih kode, menu klik kanan tiga item — Salin pilihan / Tempel ke percakapan baru / Tempel ke percakapan terbaru](../images/preview-selection.en.webp) |

| ④ Referensi masuk ke kotak percakapan | ⑤ Pratinjau segmen untuk file melebihi batas |
| --- | --- |
| ![Tangkapan layar: referensi kode muncul sebagai kapsul di kotak percakapan — hanya draf, tidak pernah terkirim otomatis](../images/preview-chat.en.webp) | ![Tangkapan layar: pratinjau segmen file melebihi batas, hanya 256 KiB per segmen, dengan segmen sebelumnya / berikutnya / lompat ke byte / salin segmen ini](../images/preview-segmented.en.webp) |

**Cara membukanya**

| ① Buka bilah samping kanan | ② Pilih “File ruang kerja” |
| --- | --- |
| ![Klik ikon “Buka bilah samping kanan” di kanan atas sesi](../images/open.en.png) | ![Pilih kartu asli “File ruang kerja” di halaman Mulai; pohon tersemat sendiri dan membagi bilah samping](../images/guide.en.png) |

## Instalasi

- **Marketplace plugin / npm**: cari `dsh-files-workbench` di marketplace plugin DSH, atau jalankan `dsh plugin --profile <profile> add dsh-files-workbench` untuk profil mana pun, lalu aktifkan.
- **Direktori lokal**: **Plugins** DSH → **Add plugin** → pilih direktori repositori ini; atau minta agen menjalankan `plugin_manager` `install_bundle` dengan path absolut direktori ini.
- **Mulai ulang DSH** (macOS `Cmd+Q`, lalu buka lagi) atau segarkan halaman (`Cmd+R`) agar bundel klien baru dimuat.

Hapus: singkirkan plugin dari daftar **Plugins**, atau `plugin_manager` `remove_bundle`.

## Penggunaan

1. Buka bilah samping kanan, klik **+** di atasnya, lalu kartu asli **“File ruang kerja”** di halaman panduan (plugin tidak menambahkan kartu sendiri; ia hanya meningkatkan halaman asli itu).
2. Pohon terbuka, sematannya menyala otomatis, dan bilah samping kanan terbagi menjadi dua panel (jika dua panel sudah ada atau ruang tidak cukup, aturan penempatan host berlaku dan sematan tetap aktif).
3. Klik file di pohon → pratinjau asli DSH terbuka di panel lain (secara default di tab pratinjau baru).
4. Klik file lain → tab tambahan terbuka dan semua tab sebelumnya tetap ada; mengklik file yang sudah terbuka hanya memfokuskannya. Untuk kembali ke “satu tab dengan penggantian di tempat”, buka menu **ikon “pohon ruang kerja”** dan pilih **Pratinjau di tempat** (kedua baris menampilkan mode saat ini dengan tanda centang; dalam mode itu ⌘/Ctrl+klik tetap membuka tab baru). Pilih **Tab baru per file** untuk kembali.
5. Saat tersemat, header pratinjau menampilkan tombol crosshair: klik untuk membuka pohon hingga file yang sedang dipratinjau, menggulirnya ke tampilan dan menyorot seluruh baris (folder yang terlipat terbuka tingkat demi tingkat).
6. Ingin entri tersembunyi juga muncul: buka menu **ikon “pohon ruang kerja”** dan centang **Tampilkan file dan folder tersembunyi**; pohon langsung mencantumkan file dan direktori tersembunyi berawalan titik. Hapus centang untuk menyaringnya lagi.
7. Ingin perilaku host kembali? Pilih **Sematkan** di menu (tertulis “Disematkan” di kanan) untuk melepas sematan; pilih lagi untuk menyematkan kembali.
8. Masukan, donasi, atau kode QR: **Tentang & dukungan**, item terakhir di menu.

## Hubungan dengan halaman “File” asli

- **Peningkatan, bukan penggantian**: tidak ada tipe halaman sendiri, tidak ada pratinjau yang digambar sendiri, tidak ada logika pembacaan file.
- Satu-satunya tambahan visual adalah satu ikon dan menunya di header halaman asli; penyematan hanya mengatur tata letak dan melepas sematan mengembalikan kendali sepenuhnya ke host.
- Plugin tidak mengambil alih tab lain, tidak membaca DOM plugin lain, dan tidak mengubah izin host atau batas ruang kerja.

## Cara kerjanya (untuk kontributor)

- Satu tombol masuk disuntikkan ke header file asli melalui `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — slot ini dideklarasikan paket files asli di dalam `FilesBody` dan membawa `absolutePath` per sesi. Tombol membuka menu yang digambar plugin sendiri (`role="menu"` + `menuitemcheckbox` / `menuitem`).
- Status sematan hanya hidup di `localStorage` (per sesi); membuka halaman file menyematkan sekali secara otomatis, pelepasan sematan manual tidak diaktifkan kembali, dan baris **Sematkan** mengekspresikan statusnya lewat `aria-checked` plus label “Disematkan / Belum disematkan”.
- Saat tersemat, plugin mencegat klik pada baris file di halaman “File” asli pada fase capture (baris direktori, status tidak tersemat, dan klik lain tidak disentuh), menyelesaikan alamat `dsh-resource://file/session/<sid>/<path>`, dan memanggil `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` langsung ke panel pratinjau sehingga panel pohon tidak pernah berkedip. Saat klik tidak dicegat (misalnya ketika host membuka file secara programatik), plugin beralih ke jalur observasi: menemukan tab host di snapshot `ctx.sidebarRight.openTabs`, membukanya kembali dengan `openResource(..., { replaceTab })` di panel tersemat, lalu menutup salinan host di dalam `setTimeout` — mengubah tata letak dalam notifikasi yang sama membuat surface crash.
- Setelah muat ulang atau mulai ulang, kedua panel adalah pemulihan milik host sementara memori plugin kosong: sebelum membuka file, plugin mengadopsi panel yang sudah digambar host dengan `adoptPreviewPane` (hanya membaca struktur halaman, tidak pernah membaca penyimpanan `dsh.sidebar-right.v1.*`) dan mencatat tab yang sudah ada di `opened`; jika panel digabung, plugin membaginya lagi.
- Tampilkan file dan folder tersembunyi: pohon dan penyaring entri tersembunyi milik host; tombol matanya ada di bilah pencarian (`[data-files-show-hidden]`) dan pilihannya tersimpan di `dsh.sidebar-files.workspace-search.v1` milik host (per ruang kerja). Plugin tidak menyimpan salinan: baris menu hanya **meneruskan** satu klik — membuka bilah pencarian bila tertutup, menekan tombol mata, lalu menutupnya lagi dalam tugas yang sama, tanpa keadaan antara yang terlihat. Tanda centang dibaca dari `aria-pressed` tombol mata, atau dari preferensi ruang kerja tersimpan milik host bila tombol itu tidak ada di DOM; bila host tidak punya sakelar ini, baris itu tidak mengubah apa pun dan tidak menghasilkan galat.
- Mode pratinjau: `localStorage` menyimpan `modes[sessionId]` per sesi (default `tabs` tidak pernah ditulis). Dalam mode `tabs`, plugin mengingat tab pratinjau yang dibukanya (`opened`, maksimal 64) agar hanya memfokuskan tabnya sendiri; dalam mode `replace`, ia mengarahkan `replaceTab` ke tab pratinjau panel itu saat ini, sehingga mengganti di tempat. Kedua baris mode hanya muncul saat tersemat dan membiarkan menu tetap terbuka saat dipilih.
- Pemisahan memakai `ctx.sidebarRight.split()`, lalu tab benih dibersihkan lewat selisih `openTabs`; host mengizinkan maksimal dua panel, jadi plugin kembali ke penempatan asli saat ruang tidak cukup.
- Hanya API host publik yang dipakai (injeksi `slot`, `openResource` / `split` / `close` / `openTabs` / `mounted`); isi file tidak dibaca dan `remote.workspaceFiles` tidak diperlukan.

## Dokumentasi

- [Indeks dokumentasi](../README.md): pintu masuk ke dokumen kebutuhan, implementasi, dan rilis
- [Dokumen kebutuhan](../需求文档.md) · [Catatan implementasi](../实现记录.md): kontrak perilaku, kriteria penerimaan, dan bukti pengujian
- [Halaman detail plugin](../DETAIL.id.md) · [Changelog](../../CHANGELOG.md) · [LICENSE](../../LICENSE)

## Bergabung dalam diskusi

Grup QQ: **391528810** — pindai untuk bergabung; pertanyaan, saran, atau sekadar mengobrol tentang plugin DSH semuanya diterima.

[![Kode QR grup QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Dukung proyek ini

Jika Meja Kerja File Ruang Kerja membantu Anda, Anda bisa mentraktir penulisnya secangkir kopi. Donasi bersifat sukarela dan tidak pernah mengubah lisensi, fitur, atau pembaruan.

| Alipay | WeChat Pay |
| --- | --- |
| [![Kode QR Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![Kode QR WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

| Tentang & dukungan | Kode QR diperbesar di aplikasi |
| --- | --- |
| ![Dialog tentang & dukungan](../images/support.en.png) | ![Kode QR diperbesar](../images/zoom.en.png) |

Pintu masuk yang sama ada di dalam plugin: ikon di header File → “Tentang & dukungan” di menunya, berisi versi, kode QR grup QQ, dan kode donasi; kode QR diperbesar di dalam DSH, bukan membuka peramban.

## Lisensi

MIT © 2026 zhangshiping
