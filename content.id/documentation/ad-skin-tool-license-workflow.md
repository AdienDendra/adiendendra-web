---
title: "AD Skin Tool: Technical Workflow"
translationKey: "ad-skin-tool-license-workflow"
summary: "Alur teknis sistem lisensi AD Skin Tool."
description: "Alur teknis sistem lisensi AD Skin Tool."
date: 2026-12-03T00:51:56+11:00
lastmod: 2026-12-11T23:20:35+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

{{< architecture-navigation "workflow" >}}

## Trial Licensing

Bagian ini menjelaskan enhancement trial 48 jam yang sudah diverifikasi di Development dan digabung ke main. Enhancement ini belum dirilis ke Production.

### Start Trial

Ketika customer menekan **Start 48-Hour Trial**, Maya mengirimkan device fingerprint ke endpoint `POST /v1/trial/start`. Client tidak mengirimkan tanggal, jam atau timezone komputer customer.

Lambda menggunakan fingerprint pepper dari SSM untuk membentuk HMAC-SHA256 yang digunakan sebagai identitas trial di DynamoDB. Jika perangkat tersebut belum memiliki trial, Lambda menentukan waktu mulai dan expiry berdasarkan waktu server.

```python
started_at_epoch = server_time_epoch
trial_expires_at_epoch = started_at_epoch + 48 * 60 * 60
```

Jika record sudah tersedia, Lambda menggunakan kembali start dan expiry yang tersimpan. Conditional write memastikan dua request yang datang bersamaan tidak menghasilkan dua trial. Record yang sudah expired tetap disimpan agar perangkat yang sama tidak mendapatkan trial baru.

Untuk trial yang masih aktif, Lambda meminta KMS menandatangani entitlement. Client memverifikasi signature menggunakan public key, memastikan entitlement sesuai dengan perangkat customer dan menyimpan signed entitlement awal di `licensing-state.json`.

### Session Validation

Ketika customer membuka AD Skin Tool dalam Maya process yang baru, client memeriksa apakah terdapat trial yang tersimpan dan tidak ada paid entitlement. Jika ada, client melakukan online validation melalui endpoint trial yang sama dengan menambahkan parameter `validate_only: true`.

Pada tahap ini Lambda hanya membaca trial record melalui strongly consistent GetItem. Jika record tidak ditemukan, backend mengembalikan HTTP 404. Jika trial masih aktif, Lambda mengembalikan signed entitlement dengan issuance time terbaru dan expiry yang sama seperti ketika trial pertama kali dimulai.

Client memverifikasi entitlement tersebut dan membentuk monotonic deadline di memory Maya. Session validation tidak menulis ulang signed entitlement yang tersimpan di disk. Jika trial sudah berakhir, backend mengembalikan status EXPIRED tanpa signed grant.

Apabila koneksi internet tidak tersedia, protected actions tetap terkunci. Customer dapat melakukan Retry Now setelah koneksi kembali tersedia. Membuka ulang panel atau mengganti scene dalam process yang sama tidak mengulang validasi trial yang sudah berhasil.

### Unix Epoch and Monotonic Clock

Unix timestamp dan monotonic clock sama-sama menggunakan detik, tetapi keduanya memiliki referensi waktu yang berbeda.

Unix timestamp dihitung berdasarkan titik awal 1 Januari 1970 pukul 00:00 UTC. Customer di Sydney dan Jakarta dapat melihat jam lokal yang berbeda pada saat yang sama, tetapi timestamp yang merepresentasikan titik waktu tersebut tetap sama. Lambda menggunakan waktu server sebagai referensi agar perubahan jam komputer customer tidak menentukan masa berlaku trial.

Monotonic clock tidak merepresentasikan tanggal atau jam kalender. Fungsinya adalah mengukur durasi yang telah berlalu pada perangkat tersebut.

Sebagai ilustrasi, customer membuka Maya kembali setelah trial berjalan selama 36 jam. Server memberikan entitlement dengan sisa waktu 12 jam atau 43200 detik. Jika monotonic clock saat request dimulai menunjukkan angka 5000, client menetapkan deadline pada angka 48200.

<details class="architecture-diagram" open>
<summary><strong>From Server Epoch to Monotonic Deadline</strong> <em>(Ilustrasi dengan sisa trial 12 jam)</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-007/epoch-monotonic-timeline.svg" >}}
</details>

Yang dipindahkan dari referensi waktu server ke monotonic clock bukan angka epoch itu sendiri, melainkan durasi dalam detik. Berikut penyederhanaan perhitungan yang digunakan oleh client.

```python
request_started = trial_clock()

# Request and verify the signed entitlement
remaining = signed_expiry_epoch - signed_issued_at_epoch
monotonic_deadline = request_started + remaining

# Check access when a protected action is requested
expired = trial_clock() >= monotonic_deadline
```

Client mengambil nilai monotonic sebelum request dikirim agar waktu yang digunakan selama request ikut mengurangi sisa trial secara konservatif.

Setelah deadline terbentuk, client tidak lagi menggunakan system epoch untuk menghitung sisa trial selama sesi tersebut. Memundurkan jam Windows tidak mengubah monotonic deadline. Client juga tidak perlu menjalankan countdown secara terus-menerus karena cukup membaca nilai monotonic saat status lisensi atau protected action diperiksa.

Clock yang digunakan pada Windows adalah Python `time.monotonic()` yang berbasis QueryPerformanceCounter. Pada Linux saya menggunakan `CLOCK_BOOTTIME` dan pada macOS `CLOCK_MONOTONIC_RAW`. Perilaku saat suspend perlu diverifikasi pada masing-masing platform.

### Offline Access and Expiry

Setelah validasi berhasil, customer dapat menggunakan seluruh fitur trial tanpa koneksi internet hingga deadline tercapai. Feature gate memeriksa masa berlaku trial saat protected action dijalankan. Jika deadline sudah tercapai, operasi ditolak. Tampilan License window yang tidak sedang digunakan mungkin baru diperbarui ketika status diperiksa kembali.

Ketika Maya ditutup dan dibuka kembali, client membentuk deadline baru berdasarkan sisa waktu dari server. Mekanisme ini tidak memperpanjang expiry awal yang tersimpan di DynamoDB.

### Development Verification

Pengujian pada Maya 2027 di Windows menunjukkan bahwa session validation, offline access, reconnect, clock rollback, sleep dan restart bekerja sesuai ekspektasi. Hasil clock rollback menunjukkan bahwa remaining duration tetap berkurang meskipun jam komputer dimundurkan.

Dalam pengujian expiry tanpa koneksi internet, status berubah dari `TRIAL_ACTIVE` menjadi `TRIAL_EXPIRED` setelah deadline tercapai. Ketika Maya direstart dengan koneksi internet, status tetap `TRIAL_EXPIRED`.

Automated regression test mengonfirmasi penolakan seluruh 10 protected actions saat dan setelah deadline, termasuk ketika system clock dimundurkan. Seluruh 200 automated tests lulus sebelum source code digabung ke main.

Native runtime verification masih perlu dilakukan bersama paid licensing enhancement. Hibernate, suspend pada Linux dan macOS, serta protected actions setelah clock rollback belum diuji secara langsung di Maya.

Alasan pemilihan pendekatan ini dan konsekuensinya dijelaskan pada [ADR-007: Trial Session Validation & Monotonic Clock](/id/documentation/ad-skin-tool-license-adr-007/).
