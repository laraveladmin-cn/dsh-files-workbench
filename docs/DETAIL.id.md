<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · **Bahasa Indonesia** · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Pohon file yang disematkan di kiri, pratinjau asli DSH di kanan](images/window.en.png)

**Meja Kerja File Ruang Kerja** menempatkan satu tab pohon "File ruang kerja" yang selalu tersemat di bilah samping kanan DSH. Membukanya menyalakan sematan secara otomatis dan membagi bilah samping menjadi dua panel; mengklik file membukanya di pratinjau file milik DeepSeek Harness sendiri (render Markdown, penyorotan kode, gambar, PDF, Office), dan mengklik file lain mengganti pratinjau di tempat. Pohon tidak pernah bergeser, plugin tidak pernah menggambar penampilnya sendiri, dan paling banyak dua panel per sesi yang digunakan.

## Fitur

- **Pohon file tersemat**: pohon direktori ruang kerja asli sebagai tab halaman; mengklik file tidak pernah menggantikannya.
- **Tersemat saat dibuka**: membuka tab menyalakan sematan dan membagi bilah samping; status sematan diingat per sesi.
- **Pratinjau asli**: file dirender oleh tipe pratinjau milik DeepSeek Harness sendiri, sehingga Markdown, kode dengan penyorotan sintaks, gambar, PDF, dan file Office berfungsi tanpa plugin membaca atau mengonversi apa pun.
- **Pembaruan di tempat**: satu tab pratinjau per panel — mengklik file lain mengganti isinya alih-alih menumpuk tab.
- **Tentang & dukungan**: ♥ di strip tab pohon menampilkan grup QQ, kode QR donasi, versi plugin, serta repositori GitHub / Gitee; kode QR diperbesar di dalam DSH alih-alih membuka tab browser.
- **Mengikuti bahasa antarmuka**: teks untuk 19 bahasa antarmuka, termasuk tata letak kanan-ke-kiri untuk bahasa Arab.

## Penggunaan

1. Buka bilah samping kanan dan klik **+** di bagian atas; panduan menampilkan kartu **Pohon file disematkan**.
2. Klik kartu itu: tab pohon terbuka, sematan menyala, dan bilah samping terbagi menjadi dua panel.
3. Klik file di pohon → pratinjau asli DSH membukanya di panel kanan.
4. Klik file lain → pratinjau diganti di tempat; pohon tetap tersemat.
5. Lepas sematan dengan sematan pada judul tab; klik lagi (atau buka kembali tab plugin) untuk memulihkannya. ♥ membuka Tentang & dukungan.

## Keamanan dan privasi

- Hanya-baca: plugin tidak memiliki kemampuan menulis dan tidak mengubah izin file host.
- Plugin sama sekali tidak membaca file ruang kerja: alamat diserahkan ke pratinjau milik host, yang menerapkan pemeriksaan ruang kerja dan izinnya yang biasa.
- Tidak ada yang dikumpulkan atau diunggah; status sematan, memori panel pratinjau, dan status dialog berada di `localStorage` lokal.

## Kompatibilitas

- Memerlukan DSH `>= 0.2.2-rc.5`.
- Hanya menggunakan API bilah samping kanan publik milik host; tidak mengganti UI host atau mengganggu plugin lain.

## Bergabunglah dalam diskusi

Grup QQ: **391528810** — pindai untuk bergabung.

[![Kode QR grup QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Versi 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Bagian "Dukung proyek ini" di README memuat kode QR donasi penulis; tombol ♥ di strip tab pohon membuka dialog yang sama di dalam DSH, tempat kode QR diperbesar di tempat.
