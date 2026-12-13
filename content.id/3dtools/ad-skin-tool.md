+++
title = "AD Skin Tool"
translationKey = "ad-skin-tool"
summary = "Pengeditan skin weight berbasis region, visualisasi viewport, serta workflow Mirror dan Transfer dengan preview untuk Autodesk Maya."
description = "AD Skin Tool untuk Maya 2023 sampai 2027. Bind, flood, smooth, visualisasi, mirror, dan transfer skin weights dengan kontrol region dan preview."
date = 2026-08-14T21:09:27+10:00
lastmod = 2026-12-13T21:00:50+11:00

featured = true
resource_type = "maya-tool"
resource_label = "Maya Tool"
access = "commercial"
access_label = "Komersial"
compatibility = "Maya 2023 sampai 2027"
preview_label = "AD"
weight = 1

hideMeta = false
comments = false
showToc = false
ShowReadingTime = false
ShowPostNavLinks = false
+++

AD Skin Tool menggabungkan pengeditan skin weights, pengelolaan influence, dan pemeriksaan weight dalam satu workflow Autodesk Maya. Flood berbasis region, smoothing pada komponen, dan visualisasi weight di viewport membantu proses blocking dan refinement. Mirror dan Transfer juga memiliki tahapan preview sesuai fungsi masing-masing.

<div class="product-actions">
  <a class="product-download-button" href="#kompatibilitas-dan-unduhan">Download AD Skin Tool</a>
  <a class="product-download-button product-download-button--secondary" href="#video-demo">Tonton Video Demo</a>
</div>

## Video Demo

Video singkat berikut memperlihatkan workflow utama AD Skin Tool di Maya. Penjelasan tiap operasi tersedia di [dokumentasi AD Skin Tool](/id/documentation/ad-skin-tool-tutorial/).

<div class="product-demo-frame">
  <iframe
    src="https://www.youtube-nocookie.com/embed/YW-Ko5yevRg"
    title="Video demo workflow AD Skin Tool"
    loading="lazy"
    referrerpolicy="strict-origin-when-cross-origin"
    allowfullscreen>
  </iframe>
</div>

[Tonton video demo di YouTube](https://www.youtube.com/watch?v=YW-Ko5yevRg)

## Workflow Utama

- **Flood berbasis region:** Menghitung ulang region dari joint yang sudah menjadi bind influence. Component selection dan Maya Soft Selection menentukan area yang diproses, sedangkan Blend dan Iterations mengatur hasilnya.
- **Smooth:** Meratakan skin weights pada komponen yang dipilih atau seluruh mesh tanpa mengubah weight pada locked influences, dengan tetap memperhitungkan Soft Selection falloff.
- **Bind dan Add Influence:** Melakukan bind pada geometry dan menambahkan influence ke skinCluster yang sudah ada, langsung dari AD Skin Tool.
- **Skin Weight Visual:** Melihat distribusi weight secara langsung di viewport Maya tanpa mengubah skin weights yang tersimpan. Visualisasi ini hanya bersifat sementara.
- **Mirror pada posed mesh:** Memeriksa vertex pairing melalui preview sebelum menyimpan pairing untuk proses mirror. Pairing yang sudah disimpan dapat digunakan kembali ketika karakter berada dalam pose tertentu, tanpa harus mengembalikannya ke bind pose.
- **Transfer dengan Preview:** Menentukan source surface yang sudah memiliki skin weights dan target mesh. Artist dapat memeriksa correspondence melalui preview sebelum menerapkan weight pada komponen yang dipilih atau seluruh mesh, sesuai area yang dapat diproses.

### Preview workflow

Contoh berikut menggunakan GIF yang sama dengan dokumentasi lengkap AD Skin Tool.

<div class="product-workflow-grid">
  <figure class="product-workflow-card">
    <img src="/images/documentation/ad-skin-tool/05-flood.gif" alt="Operasi Flood AD Skin Tool menggunakan bind influence dan komponen mesh yang dipilih di Maya" loading="lazy" decoding="async">
    <figcaption><strong>Flood berbasis region</strong><span>Blocking dan refinement weight dalam area komponen yang dipilih.</span></figcaption>
  </figure>
  <figure class="product-workflow-card">
    <img src="/images/documentation/ad-skin-tool/07-skin-weight-visual.gif" alt="Skin Weight Visual menampilkan distribusi skin weights pada viewport Maya" loading="lazy" decoding="async">
    <figcaption><strong>Skin Weight Visual</strong><span>Memeriksa distribusi weight langsung di viewport Maya.</span></figcaption>
  </figure>
</div>

Demonstrasi [Mirror, Transfer, dan Smooth](/id/documentation/ad-skin-tool-tutorial/) lainnya tersedia di tutorial.

## Harga, Trial, dan Lisensi

AD Skin Tool dapat digunakan secara permanen dengan harga **US$25** melalui pembayaran satu kali. Lisensi ini ditujukan untuk penggunaan individual dan dapat diaktifkan pada maksimal dua perangkat pribadi. Tidak ada biaya berlangganan pada tool ini, dan kemungkinan versi mayor berikutnya akan dijual secara terpisah.

Agar tetap fair, saya menyediakan trial selama **48 jam** sehingga artist dapat mencoba seluruh fitur sebelum memutuskan untuk membeli. Mode trial ini tidak dimulai secara otomatis ketika Maya atau AD Skin Tool dibuka. Durasi 48 jam baru dihitung sejak artist memilih **Start 48-Hour Trial** pada jendela **License**.

Untuk memulai mode trial, dibutuhkan koneksi internet untuk validasi, begitu juga ketika Maya dibuka kembali dalam sesi baru. Setelah validasi berhasil, artist dapat melanjutkan pekerjaan secara offline dalam sesi Maya tersebut hingga trial berakhir.

Pembelian lisensi dapat dilakukan melalui tombol **Buy License** yang kemudian akan membuka halaman checkout Freemius. Jika promo masih tersedia, informasi mengenai promo tersebut akan ditampilkan pada jendela **License**.

## Kompatibilitas dan Unduhan

Pilih paket yang sesuai dengan versi Maya, sistem operasi, dan arsitektur prosesor. Setiap ZIP dibuat untuk versi Maya dan platform tertentu.

| Sistem operasi | Arsitektur | Maya 2023 | Maya 2024 | Maya 2025 | Maya 2026 | Maya 2027 |
|---|---|---|---|---|---|---|
| Windows | x86-64 | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-windows-x86_64.zip) |
| Linux | x86-64 | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-linux-x86_64.zip) |
| macOS | Intel | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-macos-x86_64.zip) |
| macOS | Apple Silicon | Tidak tersedia | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-macos-arm64.zip) |

Build macOS Apple Silicon tersedia mulai Maya 2024. Build untuk Maya 2023 tidak tersedia pada arsitektur tersebut.

## Instalasi dan Aktivasi

1. Download ZIP yang sesuai dengan instalasi Maya, lalu ikuti petunjuk instalasi di dalam paket.
2. Buka AD Skin Tool di Maya, kemudian buka jendela **License**.
3. Pilih **Start 48-Hour Trial** untuk memulai trial, atau gunakan **Buy License** dan **Activate License** untuk lisensi yang sudah dibeli.

Freemius mengirim license key ke alamat email yang digunakan saat checkout. [Panduan Lisensi](/id/documentation/ad-skin-tool-license/) membahas aktivasi, deaktivasi perangkat, validasi, penggunaan offline, dan troubleshooting.

## Validasi Online dan Akses Offline

Saya memahami bahwa artist tidak selalu bekerja dengan koneksi internet yang stabil. Oleh karena itu, AD Skin Tool tidak mengharuskan komputer untuk selalu terhubung ke internet ketika menggunakan lisensi berbayar. Namun, validasi lisensi tetap diperlukan dan dilakukan secara online setiap tujuh hari. Setiap validasi yang berhasil akan memberikan akses offline hingga 30 hari.

Jika komputer tidak dapat terhubung ke server hingga periode 30 hari berakhir, artist perlu melakukan validasi online sebelum dapat menggunakan kembali fitur AD Skin Tool. Berakhirnya periode akses offline tidak berarti lisensi tersebut kedaluwarsa karena lisensi yang sudah dibeli bersifat permanen.

## Pertanyaan Umum

**Apakah trial dimulai secara otomatis?**

Tidak. Trial 48 jam baru dimulai ketika **Start 48-Hour Trial** dipilih pada jendela **License**.

**Apakah koneksi internet harus selalu aktif?**

Tidak. Lisensi berbayar yang valid tetap mendukung penggunaan offline selama periode akses 30 hari yang masih berlaku. Koneksi berikutnya memungkinkan validasi online memperbarui periode tersebut.

**Apakah lisensi dapat dipindahkan ke komputer lain?**

Bisa. Lakukan deaktivasi pada komputer yang tidak lagi digunakan untuk membebaskan salah satu dari dua slot perangkat, lalu aktifkan komputer baru dengan license key yang sama. Prosesnya dijelaskan di [Panduan Lisensi](/id/documentation/ad-skin-tool-license/).

## Bantuan dan Ketentuan Pembelian

Jika mengalami kendala dalam instalasi, aktivasi lisensi, atau penggunaan AD Skin Tool, silakan hubungi saya melalui [hello@adiendendra.com](mailto:hello@adiendendra.com).

Saya menyarankan untuk mencoba trial terlebih dahulu agar artist dapat memastikan kompatibilitas dan kesesuaian tool dengan workflow masing-masing.

Seluruh transaksi pembelian ditangani oleh Freemius sebagai Merchant of Record. Informasi mengenai pajak, total pembayaran, dan ketentuan refund tersedia pada halaman checkout. Transaksi pembelian bersifat final, dengan tetap mengikuti ketentuan checkout dan hak konsumen yang berlaku.

---

Autodesk dan Maya adalah merek dagang terdaftar atau merek dagang milik Autodesk, Inc., dan/atau anak perusahaan maupun afiliasinya di Amerika Serikat dan negara lainnya. AD Skin Tool serta Adien Dendra tidak berafiliasi dengan, disponsori, didukung, atau disetujui oleh Autodesk.
