+++
title = "AD Skin Tool"
translationKey = "ad-skin-tool"
summary = "Pengeditan skin weight berbasis region, visualisasi viewport, serta workflow Mirror dan Transfer dengan preview untuk Autodesk Maya."
description = "AD Skin Tool untuk Maya 2023 sampai 2027. Bind, flood, smooth, visualisasi, mirror, dan transfer skin weights dengan kontrol region dan preview."
date = 2026-08-14T21:09:27+10:00
lastmod = 2026-12-19T17:36:43+11:00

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

AD Skin Tool menggabungkan pengeditan skin weights, pengelolaan influence, dan visualisasi weight dalam satu workflow di Autodesk Maya. Flood berbasis region, smoothing pada komponen, dan visualisasi weight di viewport membantu artist dalam proses blocking dan refinement. Operasi Mirror dan Transfer juga dilengkapi dengan preview untuk memeriksa pairing dan correspondence sebelum proses dilanjutkan.

<div class="product-actions">
  <a class="product-download-button" href="#kompatibilitas-dan-unduhan">Unduh AD Skin Tool</a>
  <a class="product-download-button product-download-button--secondary" href="#video-demo">Tonton Video Demo</a>
</div>

## Video Demo

Seri video ini memperlihatkan workflow utama AD Skin Tool di Maya. Penjelasan lebih lengkap mengenai setiap operasi dapat dilihat di [dokumentasi AD Skin Tool](/id/documentation/ad-skin-tool-tutorial/).

### Bagian 1: Mesh / Skin Context & Joints / Influences

<div class="product-demo-frame">
  <iframe
    src="https://www.youtube-nocookie.com/embed/QOp-gbWiquk"
    title="Video Demo AD Skin Tool Bagian 1: Mesh / Skin Context &amp; Joints / Influences"
    loading="lazy"
    referrerpolicy="strict-origin-when-cross-origin"
    allowfullscreen>
  </iframe>
</div>

[Tonton Bagian 1 di YouTube](https://www.youtube.com/watch?v=QOp-gbWiquk)

## Workflow Utama

- **Flood berbasis region:** Menghitung ulang region weight dari bind influence yang dipilih. Component selection dan Maya Soft Selection menentukan area yang diproses, sedangkan Blend dan Iterations mengatur hasil smoothing.
- **Smooth:** Meratakan distribusi skin weights pada komponen yang dipilih atau seluruh mesh dengan tetap memperhitungkan Soft Selection falloff, tanpa mengubah weight pada locked influences.
- **Bind dan Add Influence:** Melakukan bind pada geometry serta menambahkan influence ke skinCluster yang sudah ada, langsung melalui AD Skin Tool.
- **Skin Weight Visual:** Menampilkan distribusi weight secara langsung di viewport Maya. Visualisasi ini bersifat sementara dan tidak mengubah data skin weights yang tersimpan.
- **Mirror pada posed mesh:** Memeriksa vertex pairing melalui preview sebelum menyimpannya untuk proses mirror. Dengan pairing yang sudah tersimpan, artist dapat melakukan mirror skin weights ketika karakter berada dalam pose tertentu tanpa harus mengembalikannya ke bind pose.
- **Transfer dengan Preview:** Menentukan source mesh yang sudah memiliki skin weights beserta target mesh. Artist dapat memeriksa correspondence melalui preview sebelum menerapkan hasil transfer pada komponen yang dipilih atau seluruh mesh, sesuai area yang dapat diproses.

### Contoh Workflow

Contoh berikut juga tersedia di dokumentasi lengkap AD Skin Tool.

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

Contoh penggunaan [Mirror, Transfer, dan Smooth](/id/documentation/ad-skin-tool-tutorial/) dapat dilihat di tutorial.

## Harga, Trial, dan Lisensi

AD Skin Tool tersedia dengan lisensi permanen seharga **US$25** melalui pembayaran satu kali. Lisensi ini ditujukan untuk penggunaan individual dan dapat diaktifkan pada maksimal dua perangkat pribadi. Tidak ada biaya berlangganan, tetapi versi mayor berikutnya mungkin akan dijual secara terpisah.

Saya menyediakan trial selama **48 jam** agar artist dapat mencoba seluruh fitur AD Skin Tool sebelum memutuskan untuk membeli. Trial tidak dimulai secara otomatis ketika Maya atau AD Skin Tool dibuka. Periode 48 jam baru dimulai ketika artist memilih **Start 48-Hour Trial** pada jendela **License**.

Koneksi internet diperlukan untuk memulai trial dan melakukan validasi setiap kali Maya dibuka kembali dalam sesi baru. Setelah validasi berhasil, artist dapat melanjutkan pekerjaan secara offline dalam sesi Maya tersebut hingga masa trial berakhir.

Pembelian lisensi dapat dilakukan melalui tombol **Buy License** yang akan membuka halaman checkout Freemius. Jika tersedia promo, informasinya akan ditampilkan pada jendela **License**.

## Kompatibilitas dan Unduhan

Pilih paket ZIP yang sesuai dengan versi Maya, sistem operasi, dan arsitektur prosesor yang digunakan.

| Sistem operasi | Arsitektur | Maya 2023 | Maya 2024 | Maya 2025 | Maya 2026 | Maya 2027 |
|---|---|---|---|---|---|---|
| Windows | x86-64 | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-windows-x86_64.zip) |
| Linux | x86-64 | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-linux-x86_64.zip) |
| macOS | Intel | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-macos-x86_64.zip) |
| macOS | Apple Silicon | Tidak tersedia | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-macos-arm64.zip) |

Build macOS untuk arsitektur Apple Silicon tersedia mulai Maya 2024 dan tidak tersedia untuk Maya 2023.

## Instalasi dan Aktivasi

1. Unduh paket ZIP yang sesuai dengan instalasi Maya, lalu ikuti petunjuk instalasi di dalamnya.
2. Buka AD Skin Tool di Maya, kemudian buka jendela **License**.
3. Pilih **Start 48-Hour Trial** untuk memulai trial, **Buy License** untuk membeli lisensi, atau **Activate License** untuk mengaktifkan lisensi yang sudah dibeli.

Freemius mengirim license key ke alamat email yang digunakan saat checkout. [Panduan Lisensi](/id/documentation/ad-skin-tool-license/) membahas aktivasi, deaktivasi perangkat, validasi, penggunaan offline, dan troubleshooting.

## Validasi Online dan Akses Offline

Saya memahami bahwa artist tidak selalu bekerja dengan koneksi internet yang stabil. Oleh karena itu, saya tidak mengharuskan artist untuk selalu terhubung ke internet ketika menggunakan lisensi berbayar. Namun, validasi lisensi secara online tetap diperlukan dengan interval tujuh hari. Artist dapat menggunakan AD Skin Tool secara offline hingga 30 hari sejak aktivasi atau validasi terakhir yang berhasil.

Jika komputer tidak dapat terhubung ke server hingga masa akses offline berakhir, artist perlu melakukan validasi online sebelum dapat kembali menggunakan fitur AD Skin Tool. Berakhirnya masa akses offline tidak berarti lisensi tersebut kedaluwarsa karena lisensi yang telah dibeli bersifat permanen.

## Pertanyaan Umum

**Apakah trial dimulai secara otomatis?**

Tidak. Trial 48 jam baru dimulai ketika **Start 48-Hour Trial** dipilih pada jendela **License**.

**Apakah koneksi internet harus selalu aktif?**

Tidak. Artist dapat menggunakan AD Skin Tool secara offline selama masa akses offline masih berlaku. Periode 30 hari tersebut akan diperbarui setiap kali validasi online berhasil.

**Apakah lisensi dapat dipindahkan ke komputer lain?**

Bisa. Lakukan deaktivasi lisensi pada komputer yang tidak lagi digunakan untuk membebaskan salah satu dari dua slot perangkat, kemudian aktifkan lisensi pada komputer baru menggunakan license key yang sama. Panduan selengkapnya tersedia di [Panduan Lisensi](/id/documentation/ad-skin-tool-license/).

## Bantuan dan Ketentuan Pembelian

Jika mengalami kendala dalam instalasi, aktivasi lisensi, atau penggunaan AD Skin Tool, silakan hubungi saya melalui [hello@adiendendra.com](mailto:hello@adiendendra.com).

Saya menyarankan agar artist mencoba AD Skin Tool melalui mode trial terlebih dahulu untuk memastikan kompatibilitas serta kesesuaiannya dengan workflow masing-masing.

Seluruh transaksi pembelian ditangani oleh Freemius sebagai Merchant of Record. Informasi mengenai pajak, total pembayaran, dan ketentuan refund tersedia pada halaman checkout. Transaksi pembelian bersifat final, dengan tetap mengikuti ketentuan checkout dan hak konsumen yang berlaku.

---

Autodesk dan Maya adalah merek dagang terdaftar atau merek dagang milik Autodesk, Inc., dan/atau anak perusahaan maupun afiliasinya di Amerika Serikat dan negara lainnya. AD Skin Tool serta Adien Dendra tidak berafiliasi dengan, disponsori, didukung, atau disetujui oleh Autodesk.
