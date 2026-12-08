<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · **Bahasa Indonesia** · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Header halaman File asli mendapat satu ikon “pohon ruang kerja” yang menunya berisi sematan, donasi & dukungan, dan mode pratinjau; panel kanan menampilkan dua tab pratinjau asli DSH](images/window.en.png)

**Meja Kerja File Ruang Kerja** bukan peramban file lain: plugin ini meningkatkan halaman “File” milik DeepSeek Harness sendiri. Ia hanya menambahkan satu **ikon “pohon ruang kerja”** ke header halaman itu, yang menunya berisi sematan/lepas sematan, donasi & dukungan, dan mode pratinjau. Membuka pohon akan menyalakan sematan dan membagi bilah samping kanan menjadi dua panel; mengklik file menyerahkannya ke pratinjau asli DSH. Secara default setiap file terbuka di tab pratinjau baru seperti di editor; satu klik mengembalikannya ke satu tab dengan penggantian di tempat. Jalur, segarkan, pencarian, dan menu VS Code tidak tersentuh.

## Fitur

- **Halaman asli, ditingkatkan**: halaman File tidak diganti atau digambar ulang — hanya satu ikon masuk dan menunya yang disuntikkan.
- **Tersemat saat dibuka**: saat tab pohon muncul, sematan menyala dan bilah samping terbagi (pohon di kiri, pratinjau di kanan); status sematan diingat per sesi.
- **Pratinjau asli**: render Markdown, penyorotan sintaks, gambar / PDF / Office semuanya memakai tipe pratinjau milik host; plugin tidak pernah membaca atau mengonversi isi file.
- **Tab baru secara default, seperti di editor**: setiap file yang diklik membuka tab pratinjau baru dan tab yang sudah terbuka tetap dipertahankan; mengklik file yang sudah terbuka hanya memfokuskannya. Halaman awal dari host hanya diambil alih oleh pratinjau pertama.
- **Penggantian di tempat sesuai permintaan**: klik baris mode pratinjau di menu ikon lalu beralih ke **Pratinjau di tempat** untuk kembali ke satu tab pratinjau yang menukar isinya; dalam mode itu ⌘/Ctrl-klik tetap membuka tab baru. Mode diingat per sesi.
- **Menampilkan dengan sekali klik**: saat tersemat, header pratinjau menyediakan tombol bidik; mengkliknya akan memperluas pohon tersemat ke file tersebut, menggulirnya hingga terlihat, dan menyorot seluruh baris. Folder yang terlipat terbuka tingkat demi tingkat, dan melepas sematan menyembunyikan tombol itu.
- **Donasi & dukungan**: item kedua di menu ikon membuka dialog yang menyebutkan nama plugin pemiliknya, berisi grup QQ, kode QR donasi Alipay / WeChat, versi plugin, dan repositori GitHub / Gitee; **Detail plugin ›** di bagian bawah membuka halaman plugin ini di panel **Plugins** DSH untuk mengaktifkan, menonaktifkan, atau mengonfigurasinya; kode QR diperbesar di dalam DSH alih-alih membuka peramban.
- **19 bahasa antarmuka**, mengikuti bahasa DSH, termasuk Arab kanan-ke-kiri; tanpa langkah build, tanpa dependensi tambahan.

## Penggunaan

1. Buka bilah samping kanan, klik **+** dan pilih kartu **Pohon file tersemat** di halaman panduan.
2. Sematan menyala otomatis dan bilah samping kanan terbagi menjadi dua panel (jika dua panel sudah ada atau ruang tidak cukup, aturan penempatan host berlaku).
3. Klik file di pohon → file terbuka di pratinjau asli DSH (secara default di tab pratinjau baru).
4. Klik file lain → tab lain terbuka dan tab sebelumnya tetap ada; mengklik file yang sudah terbuka hanya memfokuskannya. Untuk kembali ke satu tab pratinjau dengan penggantian di tempat, buka menu **ikon “pohon ruang kerja”** lalu klik baris mode pratinjau untuk beralih ke **Pratinjau di tempat** (dalam mode itu ⌘/Ctrl-klik tetap membuka tab baru).
5. Saat tersemat, klik tombol bidik di header pratinjau untuk memperluas pohon tersemat ke file tersebut dan menyorot seluruh baris (folder yang terlipat terbuka tingkat demi tingkat).
6. Hapus centang **Sematkan pohon** di menu untuk mendapatkan perilaku host kembali; centang lagi untuk menyematkan kembali. Item kedua di menu — **donasi & dukungan** — membuka dialog umpan balik.

## Keamanan dan privasi

- Hanya-baca: plugin tidak memiliki kemampuan menulis dan tidak pernah mengubah izin file host.
- Plugin tidak pernah membaca isi file: ia hanya menyerahkan alamat file ke pratinjau asli, yang tetap memakai pemeriksaan ruang kerja dan izin dari host.
- Tidak ada data yang dikumpulkan atau diunggah; status sematan dan memori panel pratinjau hanya hidup di `localStorage` lokal.

## Kompatibilitas

- Memerlukan DSH `>= 0.2.2-rc.5`.
- Hanya memakai API bilah samping kanan publik; tidak menggantikan UI host atau mengganggu plugin lain.

## Bergabung dalam diskusi

Grup QQ: **391528810** — pindai untuk bergabung.

[![Kode QR grup QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Versi 0.8.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Bagian “Dukung proyek ini” di README memuat kode donasi penulis; **Donasi & dukungan** di menu ikon header File membuka dialog yang sama di dalam DSH, tempat kode QR dapat diperbesar di tempat. **Detail plugin ›** di dialog membuka halaman plugin ini di panel **Plugins** DSH untuk mengaktifkan, menonaktifkan, atau mengonfigurasinya.
