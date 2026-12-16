---
title: "AD Skin Tool: Panduan Lisensi"
translationKey: "ad-skin-tool-license"
summary: "Memulai trial, membeli dan mengaktifkan lisensi, mengelola perangkat, serta memahami validasi online dan akses offline."
description: "Panduan jendela License AD Skin Tool, meliputi trial 48 jam, checkout, aktivasi lisensi, deaktivasi perangkat, validasi otomatis, dan akses offline."
date: 2026-10-06T22:23:00+11:00
lastmod: 2026-12-13T21:10:32+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "dokumentasi", "tutorial"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

Panduan ini membahas jendela **License** AD Skin Tool, mulai dari memulai trial dan pembelian lisensi hingga aktivasi, pengelolaan perangkat, serta penggunaan offline.

Panduan instalasi dan workflow tersedia di [Dokumentasi & Tutorial AD Skin Tool](/id/documentation/ad-skin-tool-tutorial/). Informasi harga, kompatibilitas, dan download tersedia di [halaman produk AD Skin Tool](/id/3dtools/ad-skin-tool/).

## Membuka jendela License

Buka AD Skin Tool di Maya, lalu klik **License** di pojok kanan atas. Jendela ini menampilkan status lisensi pada komputer yang sedang digunakan, beserta pilihan yang tersedia berdasarkan status lisensi tersebut.

Trial tidak dimulai secara otomatis ketika Maya, AD Skin Tool, atau jendela **License** dibuka, termasuk ketika artist mencoba menggunakan salah satu fitur yang membutuhkan lisensi. Periode 48 jam baru dimulai setelah tombol **Start 48-Hour Trial** diklik.

<!-- Saran GIF: open-license-window.gif -->

## Memulai trial 48 jam

Trial AD Skin Tool memberikan akses penuh ke seluruh fitur selama 48 jam. Untuk memulainya:

1. Pastikan komputer terhubung ke internet.
2. Buka jendela **License**.
3. Klik **Start 48-Hour Trial**.
4. Tunggu sampai status berubah menjadi **Trial active**.

Periode 48 jam dihitung berdasarkan waktu server dan terus berjalan meskipun Maya ditutup atau komputer dimatikan. Menghapus atau melakukan reset terhadap data lisensi yang tersimpan di komputer tidak akan mengulang maupun memperpanjang masa trial. Waktu berakhirnya trial ditampilkan di jendela **License** sesuai waktu lokal komputer.

Koneksi internet diperlukan untuk memeriksa sisa masa trial setiap kali Maya dibuka kembali dalam sesi baru. Setelah validasi berhasil, artist dapat melanjutkan pekerjaan secara offline dalam sesi tersebut hingga trial berakhir. Membuka kembali jendela AD Skin Tool atau mengganti scene dalam sesi Maya yang sama tidak memerlukan validasi ulang. Jika validasi pada sesi baru belum berhasil, hubungkan komputer ke internet dan gunakan **Retry Now** jika diperlukan.

Ketika masa trial berakhir, jendela **License** akan menampilkan status **Trial ended**. Artist perlu mengaktifkan lisensi berbayar untuk dapat kembali menggunakan fitur yang membutuhkan lisensi.

<!-- Saran GIF: start-trial.gif -->

## Membeli lisensi setelah trial

Pembelian lisensi dapat dilakukan melalui tombol **Buy License** yang akan membuka halaman checkout Freemius. Seluruh transaksi pembelian ditangani oleh Freemius sebagai *Merchant of Record*.

Jika kode promo peluncuran tersedia di jendela **License**, klik **Have a promotional code?** pada halaman checkout dan masukkan kodenya. Potongan harga akan ditampilkan setelah kode promo berhasil digunakan. Informasi mengenai pajak, total pembayaran, dan ketentuan checkout dapat diperiksa sebelum menyelesaikan transaksi.

<!-- Saran GIF: buy-license-checkout.gif -->

## License key

Setelah pembelian berhasil, Freemius akan mengirimkan license key AD Skin Tool melalui alamat email yang digunakan saat checkout. Sebaiknya simpan email konfirmasi pembelian beserta invoice untuk keperluan administrasi.

Jika email belum diterima setelah beberapa menit:

1. Periksa folder Spam, Junk, dan Promotions.
2. Cari email dengan kata **AD Skin Tool** atau **Freemius**.
3. Periksa kotak masuk dari alamat email yang digunakan saat checkout.
4. Jika email tetap tidak ditemukan, hubungi [hello@adiendendra.com](mailto:hello@adiendendra.com) dengan menyertakan alamat email pembelian dan deskripsi singkat masalahnya.

License key bersifat pribadi dan sebaiknya tidak ditampilkan pada screenshot, video tutorial, maupun media publik lainnya.

## Mengaktifkan lisensi berbayar

Aktivasi lisensi memerlukan koneksi internet. Setelah komputer terhubung:

1. Kembali ke Maya dan buka jendela **License**.
2. Salin license key lengkap dari email pembelian Freemius atau akun pelanggan.
3. Tempelkan key ke kolom **License Key**.
4. Klik **Activate License**.
5. Tunggu sampai status berubah menjadi **License active**.

Jika aktivasi berhasil, jendela **License** akan menampilkan:

> **License active**  
> Your license is active on this device.  
> All features are unlocked and ready to use.

Setiap lisensi Individual dapat diaktifkan pada maksimal **dua perangkat pribadi**. Jika kedua slot sudah terpakai, lakukan deaktivasi pada perangkat yang tidak lagi digunakan sebelum mengaktifkan perangkat lain.

<!-- Saran GIF: activate-license.gif -->

## Memahami validasi otomatis dan akses offline

Lisensi AD Skin Tool bersifat permanen. Namun, validasi secara online tetap diperlukan untuk memastikan lisensi masih aktif dan terdaftar pada perangkat yang digunakan.

Saya menggunakan interval tujuh hari untuk validasi lisensi secara online. Ketika sudah memasuki jadwal validasi berikutnya, AD Skin Tool akan melakukan pemeriksaan secara otomatis saat tool dibuka atau fitur yang membutuhkan lisensi digunakan.

Jika koneksi internet tidak tersedia ketika validasi dilakukan, artist masih dapat menggunakan seluruh fitur secara offline hingga 30 hari sejak aktivasi atau validasi terakhir yang berhasil. Dalam kondisi ini, jendela **License** akan menampilkan status **License active — Offline mode** beserta batas masa akses offline. Setelah koneksi kembali tersedia, artist dapat menggunakan **Retry Now** untuk melakukan validasi secara langsung.

Jika komputer tidak dapat terhubung ke server hingga periode akses offline berakhir, jendela **License** akan menampilkan status **Connection required**. Artist perlu menghubungkan komputer ke internet dan melakukan validasi melalui tombol **Retry Now** sebelum dapat kembali menggunakan fitur yang membutuhkan lisensi.

Berakhirnya periode akses offline tidak berarti lisensi tersebut kedaluwarsa. Setiap validasi yang berhasil akan memperbarui periode akses offline hingga 30 hari.

## Deactivate This Device

Jika ingin memindahkan lisensi ke komputer lain, artist dapat menggunakan **Deactivate This Device** untuk menonaktifkan lisensi pada komputer yang sedang digunakan. Deaktivasi juga dapat dilakukan sebelum komputer dijual, diformat ulang, atau sistem operasinya diinstal ulang.

1. Pastikan komputer yang memiliki aktivasi aktif terhubung ke internet.
2. Buka jendela **License**.
3. Klik **Deactivate This Device**.
4. Periksa dialog konfirmasi, kemudian klik **Deactivate**.

Deaktivasi yang berhasil membebaskan satu dari dua slot perangkat dan menghapus data lisensi berbayar yang tersimpan di komputer. Komputer yang sama dapat diaktifkan kembali menggunakan license key yang sama.

Proses deaktivasi hanya berlaku pada komputer yang sedang digunakan. Proses ini tidak membatalkan pembelian, mencabut lisensi, atau memengaruhi lisensi pada komputer lainnya. License key yang sama dapat digunakan kembali untuk aktivasi pada perangkat lain. Jika server tidak dapat dihubungi, data lisensi lokal tetap disimpan agar deaktivasi dapat dicoba kembali.

Jika komputer lama hilang atau tidak lagi dapat diakses, silakan hubungi saya melalui [hello@adiendendra.com](mailto:hello@adiendendra.com). License key tidak perlu disertakan.

<!-- Saran GIF: deactivate-this-device.gif -->

## Kontrol lain pada jendela License

| Kontrol | Kegunaan |
|---|---|
| **Retry Now** | Mengulangi validasi trial atau lisensi berbayar jika tersedia untuk status lisensi saat ini. Gunakan setelah koneksi internet kembali tersedia atau kendala pada komputer teratasi. |
| **Reset Local License Data** | Menghapus data lisensi yang tersimpan di komputer ketika data tersebut memerlukan perbaikan atau terdapat kendala pada jam komputer. Reset tidak membebaskan slot perangkat di server maupun mengulang atau memperpanjang trial. Gunakan jika pilihan ini tersedia pada jendela **License**. |
| **Buy License** | Membuka halaman checkout resmi melalui browser default. |
| **Update** atau **Upgrade** | Ditampilkan jika tersedia update atau upgrade untuk instalasi yang digunakan. Membuka halaman resmi AD Skin Tool tanpa menginstal software secara otomatis atau mengubah lisensi saat ini. |

## Status yang umum ditampilkan

| Status | Arti dan tindakan yang diperlukan |
|---|---|
| **Trial available** | Trial belum dimulai. Hubungkan komputer ke internet, lalu klik **Start 48-Hour Trial** ketika siap memulai. |
| **Trial active** | Seluruh fitur dapat digunakan hingga masa trial berakhir. |
| **Trial ended** | Masa trial sudah berakhir. Aktifkan lisensi berbayar untuk kembali menggunakan fitur yang membutuhkan lisensi. |
| **Online check required** | Trial memerlukan validasi online pada sesi Maya yang baru. Hubungkan komputer ke internet dan gunakan **Retry Now** jika validasi belum berhasil. |
| **License active** | Lisensi aktif pada komputer ini dan seluruh fitur dapat digunakan. |
| **License active — Offline mode** | Validasi online belum berhasil, tetapi masa akses offline masih berlaku. Hubungkan kembali komputer ke internet sebelum masa akses tersebut berakhir. |
| **Connection required** | Masa akses offline lisensi berbayar sudah berakhir. Hubungkan komputer ke internet, lalu klik **Retry Now**. |
| **License not found** | Pastikan license key sudah disalin lengkap dari email pembelian, lalu coba lagi. |
| **Device inactive** | Lisensi tidak lagi aktif pada perangkat ini. Lakukan aktivasi kembali jika slot perangkat masih tersedia. |
| **License revoked** | Lisensi sudah tidak aktif. Jika menurut artist terdapat kesalahan, silakan hubungi support. |
| **Temporarily unavailable** | Layanan tidak dapat dihubungi. Periksa koneksi internet dan coba lagi nanti. |
| **Computer clock needs attention** | Perbaiki tanggal, waktu, dan zona waktu komputer, lalu ulangi validasi online. |
| **Local license data needs repair** | Gunakan **Reset Local License Data** jika tersedia, lalu mulai trial jika masih memungkinkan atau aktifkan lisensi. |
| **License checking unavailable** | Instal ulang paket resmi AD Skin Tool. Jika pesan tetap muncul, hubungi support. |

Jika batas perangkat tercapai saat aktivasi, lakukan deaktivasi pada perangkat yang tidak lagi digunakan. Hubungi support jika perangkat tersebut sudah tidak dapat diakses.

## Bantuan lisensi

Jika mengalami kendala terkait lisensi AD Skin Tool, silakan hubungi saya melalui [hello@adiendendra.com](mailto:hello@adiendendra.com). Untuk mempermudah proses troubleshooting, sertakan beberapa informasi berikut:

- Sistem operasi dan versi Maya. Klik **Tool Help**, lalu **Copy Diagnostics** untuk menyalin detailnya.
- Judul status dan pesan lengkap yang ditampilkan pada jendela **License**.
- Deskripsi singkat mengenai tindakan yang sedang dilakukan saat masalah terjadi.
- Alamat email pembelian jika diperlukan untuk menemukan pesanan.

Informasi pribadi seperti license key, detail kartu pembayaran, dan kata sandi tidak diperlukan dalam proses troubleshooting. File AD Skin Tool juga tidak perlu dikirimkan.
