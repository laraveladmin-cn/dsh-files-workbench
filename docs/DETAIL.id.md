<!--LANG_SWITCH--> [简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · **Bahasa Indonesia** · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Dua tab: pohon file ruang kerja dan pratinjau kode](images/split.en.png)

**Meja Kerja File Ruang Kerja** menyematkan tab pohon "File ruang kerja" di bilah samping kanan DSH dan menyimpan isi file di tab "Pratinjau kode" terpisah. Mengklik file di pohon hanya memperbarui pratinjau — tab pohon tidak pernah diganti. Mengklik sematan pada judul tab pohon membagi bilah samping sehingga pohon dan pratinjau tetap bersebelahan. Hanya-baca, tanpa dependensi tambahan, dengan 19 bahasa antarmuka.

## Fitur

- **Pohon file tersemat**: pohon direktori ruang kerja asli sebagai tab halaman; mengklik file tidak pernah menggantikannya.
- **Pratinjau di tempat**: klik file demi file — tab pratinjau yang sama diperbarui di tempat alih-alih menumpuk.
- **Sematkan = bagi**: satu klik membagi bilah samping dan menaruh pratinjau kosong di panel kedua; melepas sematan membiarkan pratinjau di sana untuk dipakai ulang.
- **Hanya-baca secara desain**: tidak ada penulisan, penggantian nama, atau penghapusan; pembacaan melewati kemampuan `workspaceFiles` host dan tetap di dalam ruang kerja.
- **Mengikuti bahasa antarmuka**: teks untuk 19 bahasa antarmuka, termasuk tata letak kanan-ke-kiri untuk bahasa Arab.

## Penggunaan

1. Buka bilah samping kanan dan klik **+** di bagian atas; panduan menampilkan kartu **File ruang kerja** dan **Pratinjau kode**.
2. Klik **File ruang kerja** untuk membuka pohon, lalu klik file mana pun untuk melihatnya di tab pratinjau.
3. Untuk melihat bersebelahan, klik sematan di sebelah kiri judul tab pohon; bilah samping terbagi dan klik file berikutnya terbuka di panel pratinjau.

## Keamanan dan privasi

- Hanya-baca: plugin tidak menawarkan kemampuan menulis dan tidak mengubah izin file host.
- Pembacaan memakai kemampuan host yang terikat sesi dan tidak pernah membaca konten di luar ruang kerja.
- Tidak ada yang dikumpulkan atau diunggah; flag tersemat hanya berada di `localStorage` lokal.

## Kompatibilitas

- Memerlukan DSH `>= 0.2.2-rc.5`.
- Hanya menggunakan API bilah samping kanan publik milik host; tidak menggantikan UI host atau mengganggu plugin lain.

## Bergabunglah dalam diskusi

Grup QQ: **391528810** — pindai untuk bergabung.

[![Kode QR grup QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Jika meja kerja ini membantu Anda, bagian “Dukung proyek ini” di README memuat kode QR donasi penulis; tombol ♥ di bilah judul tab pohon membuka informasi yang sama di dalam DSH.
