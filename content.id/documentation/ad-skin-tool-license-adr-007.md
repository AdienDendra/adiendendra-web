---
title: "ADR-007: Trial Session Validation & Monotonic Clock"
translationKey: "ad-skin-tool-license-adr-007"
summary: "Authoritative server time, signed entitlement dan offline trial enforcement dalam satu Maya process."
description: "Keputusan arsitektural untuk trial 48 jam dengan validasi per Maya process dan monotonic clock."
date: 2026-12-11T22:20:00+11:00
lastmod: 2026-12-11T23:20:35+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 7
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

**Status:** Sudah diverifikasi di Development dan digabung ke main. Enhancement ini belum dirilis ke Production.

## Context

Saya menyediakan trial AD Skin Tool selama 48 jam sejak customer pertama kali melakukan aktivasi. Waktu tersebut tetap berjalan meskipun Maya ditutup atau komputer dimatikan. Jadi, 48 jam di sini bukanlah akumulasi waktu penggunaan tool.

Pada implementasi sebelumnya, client menggunakan system clock untuk memeriksa masa berlaku trial. Meskipun entitlement sudah ditandatangani oleh KMS dan terdapat mekanisme untuk mendeteksi clock rollback, perhitungan waktu masih bergantung pada jam komputer customer.

Saya ingin memperkuat mekanisme ini tanpa mengharuskan artist terus terhubung ke internet selama bekerja di Maya.

## Decision Drivers

- Mempertahankan durasi trial 48 jam sejak aktivasi pertama.
- Memungkinkan penggunaan offline tanpa bergantung pada perubahan system clock.
- Menghindari request berkala ke AWS selama satu sesi Maya.
- Mempertahankan infrastructure dan data model yang sudah ada.

## Options Considered

### Local System Clock

Menggunakan system clock merupakan pendekatan yang sederhana karena client dapat langsung membandingkan waktu saat ini dengan expiry yang diterima dari server. Pada implementasi sebelumnya saya juga menyimpan waktu tertinggi yang pernah tercatat untuk mendeteksi ketika jam komputer dimundurkan.

Namun, pendekatan ini masih bergantung pada waktu kalender dan state yang disimpan di komputer customer.

### Monotonic Clock

Monotonic clock dapat mengukur berapa lama waktu telah berlalu tanpa dipengaruhi perubahan jam kalender. Namun, counter tersebut tidak memiliki referensi tanggal yang dapat digunakan untuk menentukan kapan trial seharusnya berakhir setelah komputer dimatikan dan dinyalakan kembali.

### Continuous Online Validation

Alternatif lain adalah meminta backend memeriksa masa berlaku trial secara berkala atau setiap kali customer menggunakan fitur yang memerlukan lisensi. Dengan pendekatan ini, client tidak perlu mengandalkan jam lokal untuk menentukan expiry.

Namun, ketergantungan terhadap koneksi internet akan mengganggu workflow artist, terutama jika koneksi tidak stabil. Pendekatan ini juga menghasilkan request tambahan ke AWS yang sebenarnya tidak diperlukan.

## Decision

Saya memilih untuk menggabungkan authoritative server time dengan monotonic clock. AWS menentukan kapan trial berakhir, sedangkan Maya mengukur sisa waktu selama sesi berlangsung.

### Authoritative Server Time

Lambda menggunakan waktu server ketika trial dimulai. Start dan expiry disimpan sebagai Unix timestamp di DynamoDB. Client tidak perlu mengirimkan waktu lokal atau timezone kepada backend.

Saya menggunakan Unix timestamp karena lebih mudah untuk melakukan perhitungan durasi dalam detik. Format ini juga merepresentasikan titik waktu yang sama meskipun customer berada di timezone yang berbeda. Unix timestamp bukan mekanisme keamanan. Kepercayaan terhadap waktu tersebut berasal dari server dan signature pada entitlement.

### Monotonic Clock

Bayangkan customer membuka Maya kembali setelah trial berjalan selama 36 jam. Ketika validasi berhasil, server memberikan signed entitlement yang menunjukkan bahwa trial masih memiliki sisa waktu 12 jam.

Maya kemudian menggunakan sisa waktu tersebut untuk menentukan deadline berdasarkan monotonic clock lokal. Jika nilai monotonic saat request dimulai adalah 5000, deadline menjadi 48200. Angka ini tidak menunjukkan jam atau tanggal tertentu. Client hanya perlu mengetahui apakah counter sudah mencapai deadline.

<details class="architecture-diagram" open>
<summary><strong>Unix Epoch &amp; Monotonic Clock</strong></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-007/epoch-monotonic-timeline.svg" >}}
</details>

Ketika jam komputer dimundurkan, monotonic clock tetap bergerak maju dan sisa trial tetap berkurang. Deadline disimpan dalam memory Maya. Waktu yang digunakan selama request juga diperhitungkan secara konservatif agar tidak menambah durasi trial.

### Session Validation

Setiap Maya process baru memerlukan online validation apabila terdapat cached trial dan tidak ada paid entitlement. Jika validasi berhasil, Maya dapat bekerja secara offline hingga deadline tercapai.

Saya menggunakan route trial yang sudah ada dengan mode read-only untuk mengambil record dari DynamoDB. Backend tidak membuat trial baru atau mengubah expiry ketika client melakukan session validation.

Dalam process yang sama, membuka kembali panel AD Skin Tool atau mengganti scene tidak memerlukan validasi ulang. Tidak ada periodic polling untuk trial.

## Consequences

Pendekatan ini memungkinkan customer bekerja secara offline setelah validasi berhasil. Namun, customer yang membuka Maya dalam process baru harus memiliki koneksi internet sebelum dapat menggunakan fitur trial.

Setiap validasi trial aktif tetap membutuhkan Lambda execution, DynamoDB read dan KMS signing. Dengan membatasi validasi pada awal sesi, saya tidak perlu menambahkan scheduler atau AWS resource baru.

Mekanisme ini memperkuat perlindungan terhadap clock rollback, tetapi tidak menjadikan client sebagai sistem DRM yang sepenuhnya tahan terhadap modifikasi. Perilaku monotonic clock ketika komputer sleep atau hibernate juga perlu diuji pada setiap platform.

## Mitigation Plan

Jika koneksi tidak tersedia ketika Maya dibuka, protected actions tetap terkunci. Customer dapat menggunakan Retry Now setelah koneksi kembali tersedia tanpa memulai ulang trial.

Saya juga memastikan backend mendukung read-only session validation sebelum mendistribusikan client baru. Hal ini penting karena client dan backend dari versi yang berbeda dapat memiliki request contract yang tidak kompatibel.

## Verification

Saya melakukan pengujian di AWS Development menggunakan Maya 2027 pada Windows. Trial berhasil divalidasi kembali setelah Maya direstart dan tetap dapat digunakan secara offline dalam sesi yang sudah tervalidasi.

Ketika jam komputer dimundurkan, sisa trial tetap berkurang. Pengujian sleep dan resume juga menunjukkan bahwa waktu selama komputer sleep ikut diperhitungkan.

Saya juga membiarkan trial berjalan hingga berakhir tanpa koneksi internet. Sebelum deadline, status trial masih aktif. Setelah deadline tercapai, client menampilkan status expired. Ketika Maya dibuka kembali dengan koneksi internet, backend mengonfirmasi bahwa trial sudah berakhir.

Automated regression test juga mengonfirmasi bahwa seluruh 10 protected actions ditolak saat deadline tercapai, meskipun system clock dimundurkan. Sebanyak 200 automated tests lulus sebelum source code digabung ke main pada 11 Desember 2026.

Native runtime verification masih perlu dilakukan bersama perubahan paid licensing berikutnya. Hibernate, suspend pada Linux dan macOS, serta pengujian langsung protected actions setelah clock rollback di Maya belum dilakukan.

Penjelasan mengenai alur request dan perhitungan waktu tersedia pada [Technical Workflow](/id/documentation/ad-skin-tool-license-workflow/).

{{< adr-pager >}}
