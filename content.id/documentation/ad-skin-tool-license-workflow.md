---
title: "AD Skin Tool: Technical Workflow"
translationKey: "ad-skin-tool-license-workflow"
summary: "Alur teknis sistem lisensi AD Skin Tool."
description: "Alur teknis sistem lisensi AD Skin Tool."
date: 2026-12-03T00:51:56+11:00
lastmod: 2026-12-11T22:20:00+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

{{< architecture-navigation "workflow" >}}

## Trial Licensing — 48 Hours

**Status:** Development implementation, acceptance testing in progress. Workflow ini mendokumentasikan enhancement yang belum dirilis ke Production. Paid licensing workflow akan didokumentasikan secara terpisah.

### 1. Start Trial

Trial hanya dimulai ketika customer menekan **Start 48-Hour Trial**.

```text
Maya → API Gateway → Lambda
                        ├─ SSM: retrieve/cache fingerprint pepper
                        ├─ DynamoDB: GetItem / conditional PutItem
                        └─ KMS: sign active entitlement
Maya ← API Gateway ← Lambda
```

Client membentuk device fingerprint secara lokal dan mengirimkannya ke `POST /v1/trial/start`. Request tidak mengandung waktu lokal maupun timezone. Lambda menghitung HMAC-SHA256 menggunakan environment-specific pepper dan mencari trial marker di DynamoDB.

Jika marker belum ada, Lambda menggunakan server time untuk menetapkan:

```python
started_at_epoch = server_time_epoch
trial_expires_at_epoch = started_at_epoch + 48 * 60 * 60
```

Conditional write memastikan dua concurrent start request tidak menghasilkan dua trial. Jika marker sudah ada, start dan expiry awal digunakan kembali. Item tidak menggunakan TTL untuk menghapus marker yang expired.

Untuk trial aktif, Lambda meminta KMS menandatangani entitlement. Maya memverifikasi signature, device binding, entitlement type, issuance time dan expiry sebelum menyimpan envelope awal di `licensing-state.json` dan memberikan akses. Untuk trial yang sudah berakhir, backend mengembalikan authoritative expired state tanpa signed grant.

### 2. New Maya Process — Session Validation

```text
New Maya process
  └─ Cached trial, no paid entitlement
      └─ Protected actions locked
          └─ Background validation (once automatically)
              ├─ ACTIVE + verified entitlement → session deadline → allow
              ├─ EXPIRED → deny
              └─ Network/service unavailable → deny, Retry Now
```

Client mengirimkan `device_fingerprint` dan `validate_only: true` ke route yang sama. Lambda menggunakan strongly consistent GetItem, bukan start-or-create. Missing marker menghasilkan HTTP 404 (`TRIAL_NOT_FOUND`). Existing record menghasilkan `TRIAL_RETRIEVED` dengan timestamp asli dan server time terbaru.

Jika status ACTIVE, KMS menerbitkan signed entitlement baru dengan issuance time terbaru tetapi expiry awal. Client memverifikasinya dan membentuk session deadline dalam RAM; successful read-only validation tidak menulis ulang shared local entitlement cache. Jika status EXPIRED, server tidak menerbitkan entitlement dan client menandai sesi sebagai expired.

### 3. Epoch vs Monotonic Clock

Unix timestamp merepresentasikan detik sejak 1 Januari 1970 00:00:00 UTC. Sydney, Jakarta dan London dapat menampilkan waktu lokal yang berbeda untuk timestamp yang sama. Akan tetapi, client clock yang salah tetap dapat menghasilkan timestamp yang salah. Karena itu Lambda menjadi source of truth.

Monotonic clock adalah counter untuk mengukur elapsed time. Nilainya tidak memiliki makna sebagai tanggal kalender. Yang menghubungkan kedua clock adalah durasi dalam detik.

```text
AWS epoch timeline
  signed issuance ├──────── remaining ────────┤ absolute expiry
                   │                           │
                   │  same duration (seconds)  │
                   ▼                           ▼
Maya monotonic timeline
  request start   ├──────── remaining ────────┤ session deadline
```

Implementation menggunakan signed issuance dan expiry, bukan system epoch lokal:

```python
request_started = trial_clock()
# HTTPS request, response validation and signature verification
remaining = signed_expiry_epoch - signed_issued_at_epoch
monotonic_deadline = request_started + remaining
# Later, when checking protected access:
expired = trial_clock() >= monotonic_deadline
```

Request duration ikut mengurangi remaining budget secara konservatif. Deadline dan original expiry disimpan dalam process memory sebagai satu reference. Tidak ada periodic timer atau AWS polling yang diperlukan untuk menghitung remaining duration.

Platform implementation:

| OS | Trial clock |
| --- | --- |
| Windows | Python time.monotonic() / QueryPerformanceCounter |
| Linux | CLOCK_BOOTTIME |
| macOS | CLOCK_MONOTONIC_RAW |

### 4. Offline Operation & Expiry

| Kondisi | Expected behaviour |
| --- | --- |
| Existing validated process, internet disconnected | Akses tetap diberikan hingga deadline |
| Reopen panel atau ganti scene | Pertahankan deadline, tidak mengulang trial check |
| New Maya process, offline | Lock sampai validasi berhasil |
| Retry setelah reconnect | Gunakan original expiry dari server |
| System clock rollback dalam validated process | Remaining duration tidak bertambah |
| Deadline tercapai | Protected action ditolak secara lokal |
| Restart setelah expiry, online | Backend mengembalikan EXPIRED |

Feature gate mengevaluasi status ketika protected operation dipanggil. Tidak ada jaminan bahwa UI yang idle akan berubah tepat saat deadline tanpa pemicu refresh. Operation yang tertolak tidak otomatis diulang setelah Retry Now.

### 5. Development Verification

Test host: Maya 2027, Windows, Python source deployment, AWS Development. Trial aktual dimulai pada 9 Desember 2026 dengan expiry epoch tetap `1796990357` (11 Desember 2026 pukul 22:59:17 AEDT).

#### Clock rollback

| Parameter | Before | After |
| --- | ---: | ---: |
| System epoch | 1796984278 | 1796897987 |
| Monotonic | 23558.3440254 | 23672.7129255 |
| Deadline | 29633.6078635 | 29633.6078635 |
| Remaining seconds | 6075.2638381 | 5960.8949380 |
| Trial expiry epoch | 1796990357 | 1796990357 |
| Status | TRIAL_ACTIVE | TRIAL_ACTIVE |

System clock mundur 86291 detik, tetapi monotonic bertambah 114.3689001 detik dan remaining duration berkurang sebesar nilai yang sama. Perhitungan clock rollback dinyatakan PASS; protected-action execution setelah rollback belum dikonfirmasi secara terpisah.

#### Sleep and resume

| Parameter | Before | After |
| --- | ---: | ---: |
| Maya PID | 24028 | 24028 |
| Monotonic | 25012.0257922 | 25630.3424641 |
| Deadline | 29633.6078635 | 29633.6078635 |
| Remaining seconds | 4621.5820713 | 4003.2653994 |

System elapsed: 618.2990140915 s. Monotonic elapsed: 618.3166719 s. Absolute difference: 0.0176578085 s. Sleep/resume test PASS pada Windows host tersebut. Hibernate ditunda karena keterbatasan disk; Linux/macOS suspend behaviour belum diverifikasi pada host aktual.

#### Failure investigation: environment mismatch

Saat source client baru menggunakan Production backend lama, request dengan validate_only ditolak sebagai invalid request. Mengubah environment variables setelah service diinisialisasi tidak mengubah API client yang sudah berada dalam memory. Recovery dilakukan dengan menutup Maya, memasang konfigurasi DEV sebelum tool diinisialisasi dan memastikan endpoint runtime benar. Retry kemudian dapat bekerja terhadap DEV backend yang kompatibel.

#### Remaining acceptance gates

- Actual offline expiry: konfirmasi protected action berhasil sebelum deadline dan ditolak setelah deadline tanpa koneksi.
- Server expiry setelah restart.
- Native DEV artifact runtime verification, digabung dengan paid licensing enhancement.
- Hibernate dan cross-platform suspend acceptance belum dilakukan.

Native CI sebelumnya berhasil pada 19 target; hal itu tidak membuktikan perilaku native package di Maya. Production belum diubah. Lihat [ADR-007](/id/documentation/ad-skin-tool-license-adr-007/) untuk pertimbangan desain dan trade-off.
