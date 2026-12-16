---
title: "AD Skin Tool: Trial Licensing"
translationKey: "ad-skin-tool-license-workflow-trial"
summary: "Aktivasi trial, session validation, monotonic clock dan akses offline."
description: "Aktivasi trial, session validation, monotonic clock dan akses offline."
date: 2026-12-03T00:51:56+11:00
lastmod: 2026-12-16T23:32:18+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
workflow_number: 1
---

{{< architecture-navigation "workflow" >}}

{{< workflow-pager >}}

## Aktivasi Trial

Ketika customer menekan **Start 48-Hour Trial**, Maya mengirimkan device fingerprint ke endpoint `POST /v1/trial/start`. Client tidak mengirimkan tanggal, jam atau timezone komputer customer.

Lambda menggunakan fingerprint pepper dari SSM untuk menghasilkan HMAC-SHA256 sebagai identitas trial di DynamoDB. Jika perangkat tersebut belum memiliki trial, Lambda akan menentukan waktu mulai dan expiry berdasarkan waktu server.

```python
started_at_epoch = server_time_epoch
trial_expires_at_epoch = started_at_epoch + 48 * 60 * 60
```

Jika record sudah tersedia, Lambda menggunakan kembali start dan expiry yang tersimpan. Conditional write memastikan dua request yang datang secara bersamaan tidak menghasilkan dua trial, sedangkan record yang sudah expired tetap disimpan agar perangkat yang sama tidak mendapatkan trial baru.

Untuk trial yang masih aktif, Lambda meminta KMS menandatangani entitlement. Client kemudian memverifikasi signature menggunakan public key, memastikan entitlement sesuai dengan perangkat customer, serta menyimpan signed entitlement awal di `licensing-state.json`.

## Validasi Sesi

Setelah trial diaktifkan, customer dapat menggunakan AD Skin Tool tanpa koneksi internet selama sesi Maya yang sama. Namun, ketika Maya ditutup dan dibuka kembali, AD Skin Tool perlu mengetahui sisa durasi trial berdasarkan waktu server.

Jika Licensing Service menemukan data trial yang tersimpan pada komputer customer dan tidak ada paid entitlement, proses validasi akan dijalankan secara otomatis melalui background worker. Dalam proses ini, request dikirim ke endpoint `POST /v1/trial/start` dengan parameter `validate_only: true` untuk memeriksa trial yang sudah ada, bukan memulai trial baru.

Lambda mengambil data trial dari DynamoDB menggunakan `GetItem` dengan strongly consistent read agar data yang dibaca berasal dari hasil penulisan terakhir yang berhasil. Jika record tidak ditemukan, Lambda mengembalikan HTTP 404, sedangkan jika trial sudah berakhir, Lambda mengembalikan status EXPIRED tanpa menerbitkan entitlement baru.

Jika trial masih aktif, Lambda mengembalikan signed entitlement dengan waktu penerbitan terbaru, tetapi expiry tetap sama seperti saat trial pertama kali diaktifkan. Setelah signature dan isi entitlement diverifikasi, Licensing Service menggunakan kedua nilai waktu tersebut untuk menghitung sisa durasi trial. Sisa durasi ini kemudian digunakan untuk menentukan monotonic deadline yang disimpan dalam memory Maya tanpa mengubah signed entitlement yang tersimpan di disk.

Apabila Maya dibuka tanpa koneksi internet, fitur yang memerlukan lisensi belum dapat digunakan sampai validasi berhasil. Customer dapat menekan **Retry Now** setelah koneksi kembali tersedia. Selama Maya masih berjalan dalam sesi yang sudah tervalidasi, customer dapat membuka kembali panel AD Skin Tool atau berpindah scene tanpa memerlukan validasi ulang.

## Unix Epoch dan Monotonic Clock

Dalam implementasi ini, Unix timestamp dan monotonic clock sama-sama menggunakan satuan detik, tetapi keduanya memiliki referensi waktu yang berbeda. Unix timestamp dihitung berdasarkan titik awal 1 Januari 1970 pukul 00:00 UTC. Customer di Sydney dan Jakarta dapat melihat jam lokal yang berbeda pada saat yang sama, tetapi timestamp yang merepresentasikan titik waktu tersebut tetap sama. Lambda menggunakan waktu server sebagai referensi agar perubahan jam komputer customer tidak menentukan masa berlaku trial. Sedangkan monotonic clock tidak merepresentasikan tanggal atau jam kalender, melainkan digunakan untuk mengukur durasi yang telah berlalu pada perangkat tersebut.

Misalnya, customer membuka Maya kembali setelah trial berjalan selama 36 jam. Server memberikan entitlement dengan sisa waktu 12 jam atau 43200 detik. Jika monotonic clock saat request dimulai menunjukkan angka 5000, client menetapkan deadline pada angka 48200.

<details class="architecture-diagram" open>
<summary><strong>Dari Server Epoch ke Monotonic Deadline</strong> <em>(Ilustrasi dengan sisa trial 12 jam)</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-007/epoch-monotonic-timeline.svg" >}}
</details>

Dalam proses ini, client tidak menggunakan nilai epoch dari server secara langsung untuk menentukan monotonic deadline, melainkan sisa durasi trial dalam detik. Berikut penyederhanaan perhitungan yang digunakan oleh client.

```python
request_started = trial_clock()

# Request and verify the signed entitlement
remaining = signed_expiry_epoch - signed_issued_at_epoch
monotonic_deadline = request_started + remaining

# Check access when a protected action is requested
expired = trial_clock() >= monotonic_deadline
```

Client mengambil nilai monotonic sebelum request dikirim agar waktu yang digunakan selama request ikut mengurangi sisa trial secara konservatif. Setelah deadline ditentukan, client tidak lagi menggunakan system epoch untuk menghitung sisa trial selama sesi tersebut, sehingga memundurkan jam Windows tidak mengubah monotonic deadline. Client juga tidak perlu menjalankan countdown secara terus-menerus karena cukup membaca nilai monotonic saat status lisensi atau protected action diperiksa.

## Akses Offline dan Masa Berlaku Trial

Setelah validasi berhasil, customer dapat menggunakan seluruh fitur trial tanpa koneksi internet hingga deadline tercapai. Feature gate memeriksa masa berlaku trial saat protected action dijalankan, sehingga operasi akan ditolak apabila deadline sudah tercapai. Sedangkan tampilan License window yang tidak sedang digunakan mungkin baru diperbarui ketika status diperiksa kembali.

Ketika Maya ditutup dan dibuka kembali, client membentuk deadline baru berdasarkan sisa waktu dari server. Mekanisme ini tidak memperpanjang expiry awal yang tersimpan di DynamoDB.

## Pengujian di Development

Pengujian pada Maya 2027 di Windows menunjukkan bahwa session validation, offline access, reconnect, clock rollback, sleep dan restart bekerja sesuai ekspektasi. Hasil clock rollback menunjukkan bahwa remaining duration tetap berkurang meskipun jam komputer dimundurkan.

Dalam pengujian expiry tanpa koneksi internet, status berubah dari `TRIAL_ACTIVE` menjadi `TRIAL_EXPIRED` setelah deadline tercapai. Ketika Maya direstart dengan koneksi internet, status tetap `TRIAL_EXPIRED`.

Automated regression test mengonfirmasi penolakan seluruh 10 protected actions saat dan setelah deadline, termasuk ketika system clock dimundurkan. Seluruh 200 automated tests lulus sebelum source code digabung ke main.

Alasan pemilihan pendekatan ini dan konsekuensinya dijelaskan pada [ADR-007: Trial Session Validation & Monotonic Clock](/id/documentation/ad-skin-tool-license-adr-007/).

{{< workflow-pager >}}
