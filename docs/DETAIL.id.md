<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · **Bahasa Indonesia** · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Header halaman File asli mendapat ikon sematan dan dukungan; panel kanan adalah pratinjau asli DSH](images/window.en.png)

**Meja Kerja File Ruang Kerja** bukan peramban file lain: plugin ini meningkatkan halaman “File” milik DeepSeek Harness sendiri. Ia hanya menambahkan dua ikon ke header halaman itu — **📌 sematan** dan **♥ tentang & dukungan**. Membuka pohon akan menyalakan sematan dan membagi bilah samping kanan menjadi dua panel; mengklik file menyerahkannya ke pratinjau asli DSH, dan mengklik file lain mengganti isinya di tab yang sama. Jalur, segarkan, pencarian, dan menu VS Code tidak tersentuh.

## Fitur

- **Halaman asli, ditingkatkan**: halaman File tidak diganti atau digambar ulang — hanya dua ikon yang disuntikkan.
- **Tersemat saat dibuka**: saat tab pohon muncul, sematan menyala dan bilah samping terbagi (pohon di kiri, pratinjau di kanan); status sematan diingat per sesi.
- **Pratinjau asli**: render Markdown, penyorotan sintaks, gambar / PDF / Office semuanya memakai tipe pratinjau milik host; plugin tidak pernah membaca atau mengonversi isi file.
- **Penggantian di tempat**: setiap panel menyimpan satu tab pratinjau, sehingga berpindah file menukar isinya tanpa menumpuk tab atau menggeser pohon.
- **Tentang & dukungan**: ♥ membuka dialog yang menyebutkan nama plugin pemiliknya, berisi grup QQ, kode QR donasi Alipay / WeChat, versi plugin, dan repositori GitHub / Gitee; **Detail plugin ›** di bagian bawah membuka halaman plugin ini di panel **Plugins** DSH untuk mengaktifkan, menonaktifkan, atau mengonfigurasinya; kode QR diperbesar di dalam DSH alih-alih membuka peramban.
- **19 bahasa antarmuka**, mengikuti bahasa DSH, termasuk Arab kanan-ke-kiri; tanpa langkah build, tanpa dependensi tambahan.

## Penggunaan

1. Buka bilah samping kanan, klik **+** dan pilih kartu **Pohon file tersemat** di halaman panduan.
2. Sematan menyala otomatis dan bilah samping kanan terbagi menjadi dua panel (jika dua panel sudah ada atau ruang tidak cukup, aturan penempatan host berlaku).
3. Klik file di pohon → file terbuka di pratinjau asli DSH.
4. Klik file lain → pratinjau diganti di tempat dan pohon tetap tersemat.
5. Klik sematan untuk melepasnya dan mendapatkan perilaku host kembali; klik lagi untuk menyematkan kembali. ♥ membuka “Tentang & dukungan”.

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

Versi 0.6.1 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Bagian “Dukung proyek ini” di README memuat kode donasi penulis; ♥ di header File membuka dialog yang sama di dalam DSH, tempat kode QR dapat diperbesar di tempat. **Detail plugin ›** di dialog membuka halaman plugin ini di panel **Plugins** DSH untuk mengaktifkan, menonaktifkan, atau mengonfigurasinya.
