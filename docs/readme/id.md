# Meja Kerja File Ruang Kerja · dsh-files-workbench

**Plugin ini tidak menggambar ulang halaman “File” milik DeepSeek Harness — ia hanya menambahkan dua ikon di header halaman itu sendiri: 📌 sematan dan ♥ dukungan. Membuka pohon langsung menyematkannya dan membagi bilah samping kanan menjadi dua panel; mengklik file menyerahkannya ke pratinjau asli DSH dan klik berikutnya mengganti isinya di tempat, sehingga pohon tidak pernah bergeser dan render Markdown, penyorotan kode, gambar, PDF, serta pratinjau Office semuanya tetap asli.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · **Bahasa Indonesia** · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.7.0 · DSH `>= 0.2.2-rc.5` · MIT

## Masalah yang dipecahkan

Di halaman “File” asli DSH, pohon minggir untuk pratinjau dan klik berikutnya menggantikannya. Menjaga “pohon tersemat di satu sisi dan pratinjau asli mengikuti di sisi lain” memerlukan penyandaran manual dan bisa batal oleh klik berikutnya.

Plugin ini mengisi celah itu tanpa menggantikan apa pun:

- **Halaman asli, ditingkatkan**: jalur, segarkan, pencarian, dan menu VS Code tetap di tempatnya; satu-satunya tambahan adalah ikon **📌 sematan** (menunjukkan status saat ini) dan **♥ dukungan** di kanan header tersebut.
- **Tersemat saat dibuka**: begitu tab pohon muncul, sematan menyala dan bilah samping kanan terbagi menjadi dua panel — pohon di kiri, pratinjau di kanan. Status sematan diingat per sesi.
- **Pratinjau asli**: isi file dirender oleh tipe pratinjau milik DSH sendiri (Markdown, penyorotan sintaks, gambar, PDF, Office…). Plugin tidak pernah membaca file, mengonversi isi, atau meminta akses tulis.
- **Penggantian di tempat**: setiap panel menyimpan tepat satu tab pratinjau; mengklik file lain menukar isinya, jadi tidak ada tab menumpuk dan pohon tetap di tempatnya.
- **Tampilkan dengan satu klik**: saat tersemat, header pratinjau mendapat tombol crosshair. Satu klik membuka pohon tersemat hingga file tersebut, menggulirnya ke tampilan dan menyorot seluruh baris. Folder yang terlipat terbuka tingkat demi tingkat, sorotan mengikuti saat file lain dipratinjau, dan melepas sematan menyembunyikan tombol.
- **Tentang & dukungan**: ♥ membuka dialog bawaan yang menyebutkan nama plugin pemiliknya, berisi grup QQ **391528810**, kode QR donasi penulis, versi plugin, dan repositori GitHub / Gitee; **Detail plugin ›** di bagian bawah membuka halaman plugin ini di panel **Plugins** DSH untuk mengaktifkan, menonaktifkan, atau mengonfigurasinya, dan mengklik kode QR memperbesarnya di dalam DSH alih-alih membuka peramban.
- **19 bahasa antarmuka**, tanpa langkah build, tanpa dependensi tambahan — JavaScript murni.

## Tangkapan layar

![Kotak merah: header halaman File asli mendapat ikon sematan dan dukungan; panel kanan adalah pratinjau asli DSH](../images/window.en.png)

> Keterangan: ① dua ikon yang ditambahkan ke header halaman asli (📌 sematan / ♥ tentang & dukungan); ② halaman “File” asli — tersemat saat dibuka; ③ pratinjau asli DeepSeek Harness — mengklik file mengganti isinya di tempat pada panel ini.

| Tentang & dukungan | Kode QR diperbesar di aplikasi |
| --- | --- |
| ![Dialog tentang & dukungan](../images/support.en.png) | ![Kode QR diperbesar](../images/zoom.en.png) |

**Cara membukanya**

| ① Buka bilah samping kanan | ② Pilih “File ruang kerja” |
| --- | --- |
| ![Klik ikon “Buka bilah samping kanan” di kanan atas sesi](../images/open.en.png) | ![Pilih kartu “File ruang kerja” di halaman Mulai; pohon tersemat sendiri dan membagi bilah samping](../images/guide.en.png) |

## Instalasi

- **Marketplace plugin**: cari `dsh-files-workbench`, pasang dan aktifkan (gunakan instalasi lokal di bawah jika marketplace belum mencantumkannya).
- **Direktori lokal**: **Plugins** DSH → **Add plugin** → pilih direktori repositori ini; atau minta agen menjalankan `plugin_manager` `install_bundle` dengan path absolut direktori ini.
- **Mulai ulang DSH** (macOS `Cmd+Q`, lalu buka lagi) atau segarkan halaman (`Cmd+R`) agar bundel klien baru dimuat.

Hapus: singkirkan plugin dari daftar **Plugins**, atau `plugin_manager` `remove_bundle`.

## Penggunaan

1. Buka bilah samping kanan, klik **+** di atasnya, lalu kartu **Pohon file tersemat** di halaman panduan.
2. Pohon terbuka, sematannya menyala otomatis, dan bilah samping kanan terbagi menjadi dua panel (jika dua panel sudah ada atau ruang tidak cukup, aturan penempatan host berlaku dan sematan tetap aktif).
3. Klik file di pohon → pratinjau asli DSH terbuka di panel lain.
4. Klik file lain → isi pratinjau diganti di tempat; pohon tetap tersemat.
5. Saat tersemat, header pratinjau menampilkan tombol crosshair: klik untuk membuka pohon hingga file yang sedang dipratinjau, menggulirnya ke tampilan dan menyorot seluruh baris (folder yang terlipat terbuka tingkat demi tingkat).
6. Ingin perilaku host kembali? Klik sematan untuk melepasnya; klik lagi untuk menyematkan kembali.
7. Masukan, donasi, atau kode QR: klik ♥ di header.

## Hubungan dengan halaman “File” asli

- **Peningkatan, bukan penggantian**: tidak ada tipe halaman sendiri, tidak ada pratinjau yang digambar sendiri, tidak ada logika pembacaan file.
- Satu-satunya tambahan visual adalah dua ikon di header halaman asli; penyematan hanya mengatur tata letak dan melepas sematan mengembalikan kendali sepenuhnya ke host.
- Plugin tidak mengambil alih tab lain, tidak membaca DOM plugin lain, dan tidak mengubah izin host atau batas ruang kerja.

## Cara kerjanya (untuk kontributor)

- Dua tombol disuntikkan ke header file asli melalui `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — slot ini dideklarasikan paket files asli di dalam `FilesBody` dan membawa `absolutePath` per sesi.
- Status sematan hanya hidup di `localStorage` (per sesi); defaultnya tidak tersemat dan ikon mengekspresikan statusnya lewat `aria-pressed`.
- Plugin tidak mencegat klik asli: setelah host membuka tab file, plugin menemukannya lewat snapshot `ctx.sidebarRight.openTabs` dan memanggil `ctx.sidebarRight.openResource(address, { paneId, replaceTab, revealIfOpened: false })` untuk menempatkannya di panel tersemat, lalu menutup salinan host di dalam `setTimeout` — mengubah tata letak dalam notifikasi yang sama membuat surface crash.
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

Pintu masuk yang sama ada di dalam plugin: ♥ di header File → “Tentang & dukungan”, berisi versi, kode QR grup QQ, dan kode donasi; kode QR diperbesar di dalam DSH, bukan membuka peramban.

## Lisensi

MIT © 2026 zhangshiping
