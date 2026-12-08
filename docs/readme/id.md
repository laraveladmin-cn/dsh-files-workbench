# Meja Kerja File Ruang Kerja · dsh-files-workbench

**Plugin bilah samping kanan DeepSeek Harness: satu tab pohon "File ruang kerja" yang selalu disematkan. Membukanya akan menyalakan sematan secara otomatis dan membagi bilah samping menjadi dua; mengklik file akan membukanya di pratinjau file milik DeepSeek Harness sendiri — render Markdown, penyorotan kode, gambar / PDF / Office — dan mengklik file lain mengganti pratinjau di tempat sementara pohon tetap di posisinya.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · **Bahasa Indonesia** · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![Pohon file yang disematkan di kiri, pratinjau asli DSH membuka file kode di kanan](../images/window.en.png)

## Apa yang dipecahkan

Halaman Files bawaan DSH memang membuka pratinjau, tetapi saat Anda memilih file lain, pohon menyerahkan tempatnya dan tab pratinjau diganti; tata letak dengan pohon tetap tersemat dan pratinjau di sampingnya bukan sesuatu yang disediakan host secara bawaan.

Plugin ini melakukan satu hal, secara tuntas:

- **Tab halaman "File ruang kerja"** merender pohon ruang kerja asli (lazy loading, ikon, dan root per sesi semuanya digunakan ulang dari host).
- **Tersemat saat dibuka**: tab menyalakan sematannya sendiri dan membagi bilah samping kanan menjadi dua panel begitu muncul — pohon di kiri, ruang untuk pratinjau di kanan.
- **Pratinjau asli**: mengklik file menyerahkannya ke pratinjau file bawaan DSH (Markdown, penyorotan kode, gambar, PDF, Office …). Plugin tidak pernah menggambar penampilnya sendiri.
- **Diganti di tempat**: mengklik file lain menukar isi tab pratinjau asli, sehingga tab pratinjau tidak pernah menumpuk dan pohon tidak pernah bergeser.

| Entri panduan | Tentang & dukungan |
| --- | --- |
| ![Kartu "Pohon file disematkan" di panduan bilah samping kanan](../images/guide.en.png) | ![Dialog Tentang & dukungan: grup QQ, kode QR donasi, versi, dan repositori](../images/support.en.png) |

## Fitur

- **Pohon file tersemat**: pohon adalah tab halaman sungguhan — mengklik file, pratinjau, atau tab lain tidak pernah menggantikannya.
- **Semat otomatis + bagi otomatis**: membuka tab menyalakan sematan dan membagi bilah samping; status sematan diingat per sesi dan pembagian dipulihkan saat Anda kembali.
- **Pratinjau asli**: perenderan file didelegasikan ke tipe pratinjau milik DeepSeek Harness sendiri, sehingga Markdown, kode dengan penyorotan sintaks, gambar, PDF, dan file Office semuanya berfungsi; plugin tidak pernah membaca file ruang kerja sendiri dan tidak memiliki akses tulis.
- **Pembaruan di tempat**: satu tab pratinjau per panel — beralih file akan mengganti isinya.
- **Tentang & dukungan**: ♥ di strip tab pohon membuka dialog berisi grup QQ, kode QR donasi, versi plugin, serta repositori GitHub / Gitee. Kode QR diperbesar di dalam DSH alih-alih membuka tab browser.
- **19 bahasa antarmuka**, mengikuti pengaturan bahasa DSH: Tionghoa Sederhana, Tionghoa Tradisional, Inggris, Jepang, Korea, Jerman, Prancis, Spanyol, Portugis, Rusia, Italia, Belanda, Polandia, Turki, Indonesia, Vietnam, Thailand, Hindi, dan Arab (arah RTL yang benar).
- **Tanpa langkah build, tanpa dependensi tambahan**: JavaScript biasa; host memuat `client.js` secara langsung.

## Instalasi

- **Marketplace plugin**: cari `dsh-files-workbench`, instal, lalu aktifkan. Jika marketplace belum mengindeksnya, gunakan instalasi lokal di bawah.
- **Direktori lokal**: DSH **Plugin** → **Tambah plugin** → pilih direktori repositori ini; atau minta agen menjalankan `install_bundle` dari `plugin_manager` dengan jalur absolut direktori ini.
- Setelah menginstal, **mulai ulang DSH** (macOS `Cmd+Q` lalu buka lagi) atau muat ulang halaman (`Cmd+R`) agar bundel klien baru dimuat.

Copot pemasangan: hapus plugin dari daftar **Plugin**, atau gunakan `remove_bundle` dari `plugin_manager`.

## Penggunaan

1. Buka bilah samping kanan dan klik **+** di bagian atas strip.
2. Klik **Pohon file disematkan** di halaman panduan: tab terbuka, sematan menyala, dan bilah samping terbagi menjadi dua panel.
3. Klik file di pohon → pratinjau asli DeepSeek Harness membukanya di kanan (render Markdown, penyorotan kode, …).
4. Klik file lain → pratinjau diganti di tempat; pohon tetap tersemat.
5. Lepas sematan: klik sematan pada judul tab; klik lagi (atau buka kembali tab plugin) untuk memulihkannya.
6. Masukan atau sponsor: klik ♥ di strip tab pohon.

## Cara kerjanya (untuk kontributor)

- Jenis tab adalah **jenis halaman** yang didaftarkan melalui API publik `ctx.sidebarRightTabs.register()` (tidak mengklaim alamat sumber daya apa pun); entrinya adalah kartu panduan di balik **+** bilah samping kanan.
- Pohon tidak digambar ulang: halaman memanggil `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` dan hanya mengambil alih callback "file diklik".
- Pratinjau juga tidak digambar ulang: callback menyerahkan alamat `dsh-resource://file/...` ke `ctx.sidebarRight.openResource()`, sehingga tipe pratinjau milik host merendernya; tab pratinjau diganti melalui `replaceTab`.
- Semat otomatis: saat tab terpasang, ia memanggil `ctx.sidebarRight.split()` dan mencatat tab awal panel baru dari snapshot `openTabs`, sehingga klik file berikutnya secara alami mendarat di panel itu.
- Pembagian, tab, dan pengikatan sesi semuanya melalui API host publik (`openResource` / `split` / `close` / `openTabs` / `mounted`); plugin tidak pernah mengganti UI host, membaca DOM plugin lain, atau membaca isi file sendiri.
- Status sematan dan memori panel pratinjau disimpan per sesi di `localStorage`; host tidak mempersistenkan parameter navigasi tab, jadi setelah mulai ulang pratinjau kosong hingga Anda mengklik file lagi.

## Kompatibilitas

- Memerlukan DSH `>= 0.2.2-rc.5` (baseline saat ini).
- Bekerja di bilah samping kanan DSH Web/desktop; plugin tidak mengubah bilah samping kiri, area percakapan, atau izin file.

## Dokumentasi

- [Indeks dokumentasi](../README.md)
- [Dokumen persyaratan](../需求文档.md) (Tionghoa): cerita pengguna, FR-01…FR-09, AC-01…AC-22
- [Catatan implementasi](../实现记录.md) (Tionghoa): pemetaan persyaratan dan catatan verifikasi (M1–M9)
- Halaman detail plugin (19 bahasa): [简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · bahasa lain ada di `docs/DETAIL.<locale>.md`

## Batasan yang diketahui

- Hanya-baca: plugin tidak menawarkan pengeditan, penyimpanan, pembuatan, atau penghapusan; jenis file mana yang dapat dipratinjau ditentukan oleh pratinjau asli DSH.
- Pemisahan adalah kemampuan DSH: **paling banyak dua panel per sesi**, menggunakan ambang dan lebar milik host; plugin tidak menerapkan lebar pohon yang dapat diubah sendiri.
- Status sematan diingat per sesi, tetapi file yang sedang terbuka di pratinjau tidak dipulihkan setelah mulai ulang (host tidak mempersistenkan parameter navigasi tab).
- Upgrade dari 0.3.x (yang membawa tab "Pratinjau kode" sendiri) otomatis menutup tab pratinjau lama satu kali.

## Bergabunglah dalam diskusi

Ada pertanyaan, ide, atau sekadar ingin membahas plugin DSH? Bergabunglah dengan grup QQ LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="Kode QR grup QQ LaravelAdmin"></a>

## Dukung proyek ini

Jika Meja Kerja File Ruang Kerja membantu Anda, Anda bisa mentraktir penulisnya secangkir kopi. Donasi sepenuhnya sukarela dan **tidak pernah mengubah lisensi, fitur, atau pembaruan**.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Kode QR Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="Kode QR WeChat Pay"></a>
</p>

> Dialog yang sama ada di dalam plugin: ♥ di strip tab pohon → "Tentang & dukungan", lengkap dengan versi dan kedua repositori. Mengklik kode QR akan memperbesarnya di dalam DSH.

## Lisensi

[MIT](../LICENSE) © 2026 zhangshiping
