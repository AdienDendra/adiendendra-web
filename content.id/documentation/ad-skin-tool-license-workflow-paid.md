---
title: "AD Skin Tool: Paid Licensing"
translationKey: "ad-skin-tool-license-workflow-paid"
summary: "Aktivasi, validasi dan deaktivasi lisensi berbayar."
description: "Aktivasi, validasi dan deaktivasi lisensi berbayar."
date: 2026-12-16T23:06:42+11:00
lastmod: 2026-12-16T23:46:11+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
workflow_number: 3
---

{{< architecture-navigation "workflow" >}}

{{< workflow-pager >}}

## Aktivasi Lisensi

Setelah melakukan pembelian melalui Freemius, customer mendapatkan license key yang digunakan untuk mengaktifkan AD Skin Tool. Ketika customer memasukkan license key dan menekan **Activate License**, Maya mengirimkan license key beserta device fingerprint melalui endpoint berikut:

```text
POST /v1/license/activate
```

Lambda menerima request tersebut melalui API Gateway, kemudian menghasilkan SHA-256 digest dari license key menggunakan mekanisme hashing yang sama seperti pada Commerce Integration. Digest tersebut digunakan untuk mencari record `KEY_LOOKUP` di DynamoDB yang memberikan referensi menuju record `LICENSE` milik customer. Dengan demikian, proses aktivasi tidak memerlukan request kembali ke Freemius API karena informasi yang diperlukan untuk menentukan status lisensi sudah tersedia di DynamoDB.

## Identifikasi Perangkat

Untuk membatasi penggunaan lisensi pada maksimal dua perangkat aktif, client membutuhkan identitas perangkat yang dapat digunakan secara konsisten. Oleh karena itu, AD Skin Tool menggunakan identitas yang tersedia pada masing-masing operating system.

| Sistem Operasi | Identitas Perangkat |
| --- | --- |
| Windows | MachineGuid |
| macOS | IOPlatformUUID |
| Linux | Machine ID |

Client menghasilkan device fingerprint menggunakan SHA-256 sebelum mengirimkannya ke AWS, sehingga identitas asli perangkat tidak perlu dikirimkan melalui jaringan. Lambda kemudian menggunakan fingerprint pepper dari SSM Parameter Store untuk menghasilkan HMAC-SHA256 sebagai identitas perangkat yang disimpan di DynamoDB. Dengan pendekatan ini, instalasi ulang AD Skin Tool atau penggunaan versi Maya yang berbeda pada perangkat yang sama tidak secara otomatis menggunakan device slot tambahan selama identitas perangkat tidak berubah.

## Pendaftaran Perangkat

Setelah menemukan record lisensi, Lambda membaca status lisensi, jumlah perangkat aktif dan status perangkat yang sedang melakukan aktivasi. Jika lisensi masih aktif dan perangkat tersebut belum terdaftar sebagai perangkat aktif, Lambda melakukan dua perubahan melalui `TransactWriteItems`, yaitu:

- Menambah nilai `active_device_count` pada record `LICENSE`.
- Membuat atau memperbarui record `DEVICE` dengan status `ACTIVE`.

Kedua perubahan tersebut harus berhasil secara bersamaan agar jumlah perangkat aktif tetap konsisten dengan device record yang tersimpan.

Misalnya, customer sudah mengaktifkan lisensi pada satu komputer, sementara dua komputer lainnya mencoba melakukan aktivasi pada waktu yang hampir bersamaan.

<details class="architecture-diagram" open>
<summary><strong>Aktivasi Perangkat Secara Bersamaan</strong> <em>(Ilustrasi ketika Device B berhasil lebih dahulu)</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/workflow/concurrent-device-activation.svg" >}}
</details>

Dalam skenario tersebut, conditional write memastikan hanya satu transaction yang dapat berhasil berdasarkan nilai `active_device_count` yang sebelumnya dibaca. Apabila terjadi transaction conflict, Lambda akan membaca kembali data untuk mengetahui kondisi terbaru. Ketika jumlah perangkat aktif sudah mencapai dua, aktivasi perangkat ketiga akan ditolak dengan HTTP 409 dan error code `DEVICE_LIMIT_REACHED`. Sedangkan jika customer melakukan aktivasi kembali pada perangkat yang sudah aktif, Lambda mengembalikan outcome `LICENSE_ALREADY_ACTIVE` tanpa menambah jumlah perangkat aktif.

## Signed Entitlement

Setelah aktivasi berhasil, Lambda meminta AWS KMS untuk menandatangani entitlement menggunakan asymmetric key dengan signing algorithm `ECDSA_SHA_256`. Entitlement merupakan bukti digital yang digunakan client untuk menentukan apakah perangkat tersebut memiliki hak untuk menggunakan fitur AD Skin Tool. Berbeda dengan trial yang memiliki expiry tetap sejak aktivasi pertama, paid entitlement memiliki dua batas waktu yang diperbarui setiap kali aktivasi atau validasi berhasil.

```python
validate_after_epoch = issued_at_epoch + 7 * 24 * 60 * 60

expires_at_epoch = issued_at_epoch + 30 * 24 * 60 * 60
```

| Field Entitlement | Keterangan |
| --- | --- |
| `entitlement_type` | Menentukan jenis entitlement, yaitu `PAID`. |
| `device_binding` | Mengikat entitlement pada perangkat tertentu. |
| `issued_at_epoch` | Waktu penerbitan entitlement berdasarkan waktu server. |
| `validate_after_epoch` | Waktu ketika validasi online berikutnya diperlukan. |
| `expires_at_epoch` | Batas maksimum penggunaan offline. |
| `schema_version` | Versi struktur entitlement. |

Lambda mengembalikan payload beserta digital signature kepada client. Client kemudian menggunakan public key yang tersedia pada AD Skin Tool untuk memverifikasi signature, serta memeriksa device binding dan isi entitlement sebelum menyimpannya. Signed entitlement dan license key disimpan secara lokal pada `licensing-state.json`, dengan license key yang diperlukan untuk melakukan validasi dan deaktivasi berikutnya. Sementara itu, private key yang digunakan untuk menandatangani entitlement tetap berada di AWS KMS dan tidak didistribusikan kepada customer.

## Validasi Otomatis

Saya menggunakan interval tujuh hari untuk melakukan online validation. Dalam periode tersebut, AD Skin Tool dapat memeriksa keabsahan entitlement secara lokal tanpa mengirimkan request ke AWS setiap kali customer menggunakan fitur. Ketika waktu validasi berikutnya tercapai, proses validasi dijalankan melalui background worker saat tool dibuka atau protected action digunakan. Client kemudian mengirimkan license key dan device fingerprint melalui endpoint berikut:

```text
POST /v1/license/validate
```

Lambda menggunakan license key digest untuk mencari record lisensi, kemudian membaca record `LICENSE` dan `DEVICE` melalui `TransactGetItems`. Jika kedua record memiliki status `ACTIVE` dan data lisensi konsisten, Lambda menerbitkan entitlement baru yang ditandatangani menggunakan KMS dengan waktu penerbitan terbaru. Client kemudian memverifikasi entitlement tersebut sebelum menggantikan paid entitlement sebelumnya yang tersimpan secara lokal. Proses validasi ini tidak menambah jumlah perangkat aktif maupun mengubah status perangkat di DynamoDB.

## Akses Offline dan Masa Berlaku Entitlement

Sebagai seorang Creature TD, saya tidak ingin pekerjaan artist terganggu hanya karena koneksi internet atau licensing server sedang mengalami gangguan. Oleh karena itu, ketika online validation gagal akibat gangguan sementara, customer masih dapat menggunakan seluruh fitur selama signed entitlement yang tersimpan secara lokal masih valid dan belum mencapai expiry.

<details class="architecture-diagram" open>
<summary><strong>Timeline Validasi Lisensi Berbayar</strong> <em>(Ilustrasi ketika tidak ada validasi online yang berhasil setelah aktivasi awal)</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/workflow/paid-validation-timeline.svg" >}}
</details>

Jika validasi gagal karena gangguan sementara, client menggunakan retry cooldown selama satu jam untuk menghindari pengiriman request secara berulang ketika artist sedang bekerja. Customer juga dapat menggunakan **Retry Now** untuk melakukan validasi secara manual. Setelah mencapai batas 30 hari sejak aktivasi atau validasi terakhir yang berhasil, feature gate akan menolak penggunaan protected actions hingga online validation kembali berhasil.

Berakhirnya offline access tidak berarti lisensi customer telah kedaluwarsa karena lisensi bersifat permanen, sedangkan signed entitlement memiliki masa berlaku yang terbatas.

## Deteksi Clock Rollback

Berbeda dengan trial yang menggunakan monotonic clock dalam satu sesi Maya, paid licensing perlu mendukung penggunaan offline meskipun Maya maupun komputer telah direstart. Untuk mendeteksi clock rollback, client menyimpan nilai waktu tertinggi yang pernah tercatat melalui field `last_seen_epoch` pada local state. Mekanisme ini dikenal sebagai **high-water mark**.

Dalam kondisi normal, client menentukan waktu efektif melalui perhitungan berikut:

```python
effective_now = max(
    current_time_epoch,
    last_seen_epoch,
    issued_at_epoch,
)
```

Jika jam komputer dimundurkan melewati high-water mark dan tidak tersedia entitlement baru yang memenuhi kondisi pemulihan, client mendeteksi kondisi `CLOCK_ROLLBACK`, sehingga customer perlu memperbaiki jam komputer dan melakukan validasi kembali. Pendekatan ini membantu mencegah clock rollback memperpanjang offline access, meskipun mekanisme tersebut tetap memiliki keterbatasan karena bergantung pada local state di komputer customer.

## Pencabutan Lisensi

Ketika lisensi dicabut melalui mekanisme Commerce Integration, status record `LICENSE` di DynamoDB berubah menjadi `REVOKED`. Pada saat client melakukan online validation, Lambda akan menolak request dengan HTTP 403 dan error code `LICENSE_REVOKED`. Client kemudian menghapus paid entitlement dan license key yang tersimpan secara lokal, mencatat status penolakan dari server, serta menghentikan akses terhadap protected actions.

Namun, jika perangkat sedang offline dan belum menerima informasi pencabutan lisensi, client masih dapat menggunakan signed entitlement sebelumnya hingga batas offline access tercapai. Hal ini merupakan konsekuensi dari pendekatan offline licensing karena AWS tidak dapat secara langsung mengubah status entitlement pada perangkat yang tidak terhubung ke server.

## Deaktivasi Perangkat

Ketika ingin memindahkan lisensi ke komputer lain, customer dapat menggunakan **Deactivate This Device**. Client kemudian mengirimkan license key dan device fingerprint melalui endpoint berikut:

```text
POST /v1/license/deactivate
```

Lambda mencari record lisensi dan perangkat yang sesuai, kemudian melakukan dua perubahan melalui satu transaction di DynamoDB:

- Mengurangi nilai `active_device_count` sebanyak satu.
- Mengubah status record `DEVICE` menjadi `DEACTIVATED`.

Record perangkat tidak dihapus, dan conditional write memastikan bahwa perangkat yang sudah dinonaktifkan tidak menyebabkan pengurangan device count untuk kedua kalinya. Setelah client menerima response yang mengonfirmasi keberhasilan deaktivasi, paid entitlement dan license key dihapus dari local state. Deaktivasi hanya berlaku terhadap perangkat tersebut, sehingga status lisensi tetap `ACTIVE` dan perangkat lain yang menggunakan lisensi yang sama tidak terpengaruh.

## Penanganan Kegagalan dan Recovery

Dalam proses aktivasi, perubahan data di DynamoDB dilakukan sebelum Lambda meminta KMS menandatangani entitlement. Jika DynamoDB berhasil mencatat aktivasi tetapi KMS mengalami gangguan, customer tidak akan menerima signed entitlement meskipun perangkat sudah tercatat sebagai perangkat aktif. Ketika customer mencoba kembali, Lambda mengenali perangkat yang sudah aktif dan menerbitkan entitlement tanpa menambah device count.

Mekanisme serupa berlaku pada deaktivasi. Jika transaction berhasil tetapi response tidak diterima client, data lisensi lokal tetap dipertahankan agar customer dapat mencoba kembali. Lambda kemudian mengenali perangkat yang sudah dinonaktifkan dan mengembalikan outcome `LICENSE_ALREADY_DEACTIVATED` tanpa mengurangi device count kembali.

## Pengujian di Development

Pengujian pada AWS Development menggunakan Freemius Sandbox, Maya dan synthetic device fingerprints menunjukkan hasil berikut:

| Skenario | Hasil Pengujian |
| --- | --- |
| Aktivasi dua perangkat | Berhasil |
| Aktivasi perangkat ketiga | HTTP 409 `DEVICE_LIMIT_REACHED` |
| Deaktivasi perangkat | `LICENSE_DEACTIVATED` |
| Penggunaan kembali device slot | Berhasil |
| Validasi perangkat aktif | HTTP 200 `LICENSE_VALIDATED` |
| Validasi perangkat yang sudah dinonaktifkan | HTTP 403 `DEVICE_NOT_ACTIVE` |
| Validasi setelah refund | HTTP 403 `LICENSE_REVOKED` |

Hasil pengujian menunjukkan bahwa device limit, device registration, online validation, deaktivasi dan refund-driven revocation bekerja sesuai dengan licensing policy yang telah ditentukan.

{{< workflow-pager >}}
