# Meja Kerja File Ruang Kerja · dsh-files-workbench

**Plugin bilah samping kanan DeepSeek Harness: sematkan tab pohon "File ruang kerja" dan simpan isi file di tab "Pratinjau kode" terpisah — mengklik file tidak pernah menggantikan pohon, dan penyematan membagi bilah samping agar keduanya tetap bersebelahan.**

<!--LANG_SWITCH--> [简体中文](../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · **Bahasa Indonesia** · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.2.0 · DSH `>= 0.2.2-rc.5` · MIT

![Pohon ruang kerja dan pratinjau kode bersebelahan](../images/window.en.png)

## Apa yang dipecahkan

Halaman Files bawaan DSH memang membuka tab pratinjau, tetapi mengklik file lain di pohon di dalam pratinjau itu **menggantikan tab pratinjau di tempat**, dan tidak ada tata letak di mana pohon tetap tersemat dengan pratinjau di sampingnya. Saat membaca beberapa file, tab terus tertukar, atau tab pratinjau menumpuk.

Plugin ini melakukan tepat dua hal:

- **File ruang kerja**: tab halaman yang merender pohon ruang kerja asli (pemuatan bertahap, ikon, dan akar per sesi semuanya digunakan kembali dari host).
- **Pratinjau kode**: tab halaman yang menampilkan teks secara hanya-baca. Mengklik file di pohon hanya memperbarui tab pratinjau ini; tab pohon tetap di tempatnya.

Ingin keduanya bersebelahan? Klik **sematkan** di sebelah kiri judul tab pohon: plugin membagi bilah samping kanan, menaruh pratinjau kosong di sisi lain, dan setiap file yang Anda klik setelahnya terbuka di sana.

| Entri panduan | Tata letak terbagi |
| --- | --- |
| ![Dua kartu di panduan bilah samping kanan](../images/guide.en.png) | ![Pohon dan pratinjau bersebelahan](../images/split.en.png) |

## Fitur

- **Pohon file tersemat**: pohon adalah tab halaman sungguhan — mengklik file, pratinjau, atau tab lain tidak pernah menggantikannya.
- **Pratinjau di tempat**: mengklik file lain menukar isi tab pratinjau yang sama alih-alih menumpuk tab pratinjau.
- **Sematkan = bagi**: satu klik membagi bilah samping dan membuka pratinjau kosong di panel baru; melepas sematan membiarkan pratinjau di sana untuk dipakai ulang.
- **Hanya-baca secara desain**: tidak ada penulisan, penggantian nama, atau penghapusan. Pembacaan melewati kemampuan `workspaceFiles` host, hanya-baca dan terbatas pada ruang kerja.
- **19 bahasa antarmuka**, mengikuti pengaturan bahasa DSH: Tionghoa Sederhana, Tionghoa Tradisional, Inggris, Jepang, Korea, Jerman, Prancis, Spanyol, Portugis, Rusia, Italia, Belanda, Polandia, Turki, Indonesia, Vietnam, Thailand, Hindi, dan Arab (arah RTL yang benar).
- **Tanpa langkah build, tanpa dependensi tambahan**: JavaScript biasa; host memuat `client.js` secara langsung.

## Instalasi

- **Marketplace plugin**: cari `dsh-files-workbench`, instal, lalu aktifkan. Jika marketplace belum mengindeksnya, gunakan instalasi lokal di bawah.
- **Direktori lokal**: DSH **Plugin** → **Tambah plugin** → pilih direktori repositori ini; atau minta agen menjalankan `install_bundle` dari `plugin_manager` dengan jalur absolut direktori ini.
- Setelah menginstal, **mulai ulang DSH** (macOS `Cmd+Q` lalu buka lagi) atau muat ulang halaman (`Cmd+R`) agar bundel klien baru dimuat.

Copot pemasangan: hapus plugin dari daftar **Plugin**, atau gunakan `remove_bundle` dari `plugin_manager`.

## Penggunaan

1. Buka bilah samping kanan dan klik **+** di bagian atasnya (atau gunakan halaman panduan panel kosong).
2. Panduan menampilkan dua kartu, **File ruang kerja** dan **Pratinjau kode**. Klik **File ruang kerja** untuk membuka pohon.
3. Klik file di pohon: tab **Pratinjau kode** terbuka dengan isinya. Klik file lain dan tab yang sama diperbarui di tempat; tab pohon masih ada.
4. Untuk melihat bersebelahan, klik sematan di sebelah kiri judul tab pohon. Bilah samping terbagi menjadi dua panel dengan pohon dan pratinjau kosong; file yang Anda klik setelahnya tampil di panel pratinjau.
5. Lepas sematan dengan mengklik sematan lagi. Pratinjau tetap di panel itu dan terus dipakai ulang.

## Cara kerjanya (untuk kontributor)

- Kedua jenis tab didaftarkan sebagai tipe **page** melalui API publik `ctx.sidebarRightTabs.register()` (keduanya tidak mengklaim alamat sumber daya); titik masuknya adalah kartu panduan di balik "+" bilah samping.
- Pohon tidak diimplementasikan ulang: halaman merender `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`, menggunakan kembali pabrik pohon asli dan hanya mengambil alih callback "file diklik".
- Pratinjau membaca teks melalui `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` (kemampuan host yang mengembalikan envelope `ok/error`) dan merendernya sebagai teks biasa per baris; file non-UTF-8, terlalu besar, dan di luar ruang kerja mendapat pesan galat yang dilokalkan.
- Pemisahan, tab, dan pengikatan sesi semuanya memakai API host publik (`openTab` / `split` / `close` / `openTabs` / `mounted`). Plugin tidak menggantikan UI host atau menyentuh DOM plugin lain.
- Flag tersemat disimpan per sesi di `localStorage`. Host tidak mempersistenkan parameter navigasi tab, jadi setelah mulai ulang pratinjau kosong hingga Anda mengklik file lagi.

## Kompatibilitas

- Memerlukan DSH `>= 0.2.2-rc.5` (baseline saat ini).
- Bekerja di bilah samping kanan DSH Web/desktop; plugin tidak mengubah bilah samping kiri, area percakapan, atau izin penulisan file.

## Dokumentasi

- [Indeks dokumentasi](../README.md) (Tionghoa)
- [Persyaratan v0.5](../需求文档.md): cerita pengguna, FR-01…FR-07, AC-01…AC-18, risiko, kode kerangka.
- [Catatan implementasi](../实现记录.md): pemetaan persyaratan-ke-implementasi serta verifikasi statis, ujung-ke-ujung, dan UI nyata (M1–M8).
- Halaman detail plugin (19 bahasa): [English](../DETAIL.en.md) · [简体中文](../DETAIL.zh.md) · lainnya di `docs/DETAIL.<locale>.md`
- Semua README terjemahan berada di direktori ini (`docs/readme/`).

## Batasan yang diketahui

- Teks biasa hanya-baca: tidak ada edit/simpan/buat/hapus, tidak ada penyorotan sintaks, tidak ada pratinjau gambar atau biner.
- Pemisahan adalah kemampuan asli DSH: **paling banyak dua panel per sesi**; ambang pemisahan dan lebar panel mengikuti host, plugin tidak menambahkan penarikan lebar sendiri.
- Flag tersemat diingat per sesi, tetapi file pratinjau saat ini tidak dipulihkan setelah mulai ulang (host tidak mempersistenkan parameter navigasi tab).
- Host tidak menyediakan API "tutup tab lain di panel ini", jadi penyematan hanya membersihkan tab pratinjau milik plugin ini dan membiarkan tab asli.

## Bergabunglah dalam diskusi

Ada pertanyaan, ide, atau sekadar ingin membahas plugin DSH? Bergabunglah dengan grup QQ LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="Kode QR grup QQ LaravelAdmin"></a>

## Dukung proyek ini

Jika Meja Kerja File Ruang Kerja membantu Anda, Anda bisa mentraktir penulisnya secangkir kopi. Donasi bersifat sukarela, **tidak pernah mengubah lisensi, fitur, atau pembaruan**, dan tidak membuka hak istimewa apa pun.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Kode QR Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="Kode QR WeChat Pay"></a>
</p>

> Entri yang sama ada di dalam plugin: tombol ♥ di bilah judul tab pohon membuka “Tentang & dukungan”.

## Lisensi

[MIT](../LICENSE) © 2026 zhangshiping
