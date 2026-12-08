<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · **Bahasa Indonesia** · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Header halaman File asli mendapat ikon sematan dan dukungan; panel kanan adalah pratinjau asli DSH](images/window.en.png)

**Meja Kerja File Ruang Kerja** bukan peramban file lain: plugin ini meningkatkan halaman “File” milik DeepSeek Harness sendiri. Ia hanya menambahkan dua ikon ke header halaman itu — **📌 sematan** dan **♥ tentang & dukungan**. Membuka pohon akan menyalakan sematan dan membagi bilah samping kanan menjadi dua panel; mengklik file menyerahkannya ke pratinjau asli DSH, dan mengklik file lain mengganti isinya di tab yang sama. Jalur, segarkan, pencarian, dan menu VS Code tidak tersentuh.

## Fitur

- **Halaman asli, ditingkatkan**: halaman File tidak diganti atau digambar ulang — hanya dua ikon yang disuntikkan.
- **Tersemat saat dibuka**: saat tab pohon muncul, sematan menyala dan bilah samping terbagi (pohon di kiri, pratinjau di kanan); status sematan diingat per sesi.
- **Pratinjau asli**: render Markdown, penyorotan sintaks, gambar / PDF / Office semuanya memakai tipe pratinjau milik host; plugin tidak pernah membaca atau mengonversi isi file.
- **Penggantian di tempat**: setiap panel menyimpan satu tab pratinjau, sehingga berpindah file menukar isinya tanpa menumpuk tab atau menggeser pohon.
- **Menampilkan dengan sekali klik**: saat tersemat, header pratinjau menyediakan tombol bidik; mengkliknya akan memperluas pohon tersemat ke file tersebut, menggulirnya hingga terlihat, dan menyorot seluruh baris. Folder yang terlipat terbuka tingkat demi tingkat, dan melepas sematan menyembunyikan tombol itu.
- **Tentang & dukungan**: ♥ membuka dialog yang menyebutkan nama plugin pemiliknya, berisi grup QQ, kode QR donasi Alipay / WeChat, versi plugin, dan repositori GitHub / Gitee; **Detail plugin ›** di bagian bawah membuka halaman plugin ini di panel **Plugins** DSH untuk mengaktifkan, menonaktifkan, atau mengonfigurasinya; kode QR diperbesar di dalam DSH alih-alih membuka peramban.
- **19 bahasa antarmuka**, mengikuti bahasa DSH, termasuk Arab kanan-ke-kiri; tanpa langkah build, tanpa dependensi tambahan.

## Penggunaan

1. Buka bilah samping kanan, klik **+** dan pilih kartu **Pohon file tersemat** di halaman panduan.
2. Sematan menyala otomatis dan bilah samping kanan terbagi menjadi dua panel (jika dua panel sudah ada atau ruang tidak cukup, aturan penempatan host berlaku).
3. Klik file di pohon → file terbuka di pratinjau asli DSH.
4. Klik file lain → pratinjau diganti di tempat dan pohon tetap tersemat.
5. Saat tersemat, klik tombol bidik di header pratinjau untuk memperluas pohon tersemat ke file tersebut dan menyorot seluruh baris (folder yang terlipat terbuka tingkat demi tingkat).
6. Klik sematan untuk melepasnya dan mendapatkan perilaku host kembali; klik lagi untuk menyematkan kembali. ♥ membuka “Tentang & dukungan”.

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

Versi 0.7.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Bagian “Dukung proyek ini” di README memuat kode donasi penulis; ♥ di header File membuka dialog yang sama di dalam DSH, tempat kode QR dapat diperbesar di tempat. **Detail plugin ›** di dialog membuka halaman plugin ini di panel **Plugins** DSH untuk mengaktifkan, menonaktifkan, atau mengonfigurasinya.
