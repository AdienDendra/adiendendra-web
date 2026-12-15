---
title: "ADR-004: Autentikasi Webhook dan Penerapan Idempotent Processing"
translationKey: "ad-skin-tool-license-adr-004"
summary: "Webhook authentication, idempotency dan konsistensi data transaksi pada licensing backend."
description: "Webhook authentication, idempotency dan konsistensi data transaksi pada licensing backend."
date: 2026-12-06T23:10:26+11:00
lastmod: 2026-12-15T11:37:00+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 4
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

Ketika customer membeli AD Skin Tool, Freemius mengirimkan webhook ke API Gateway. Lambda kemudian memproses informasi pembelian dan mencatat lisensi ke DynamoDB agar customer dapat melakukan aktivasi di Maya.

Dalam merancang alur tersebut, ada tiga pertanyaan yang menjadi perhatian saya:

- Bagaimana backend memastikan bahwa webhook benar-benar berasal dari Freemius?
- Bagaimana jika webhook yang sama diterima lebih dari sekali?
- Bagaimana jika Lambda berhasil mencatat lisensi, tetapi mengalami timeout sebelum memberikan response kepada Freemius?

Pertanyaan tersebut menjadi dasar dalam merancang webhook authentication, idempotency dan data consistency pada licensing backend.

## Decision Drivers

- Memastikan keaslian dan integritas webhook.
- Mencegah perubahan data yang tidak diinginkan akibat pemrosesan event secara berulang.
- Menjaga konsistensi antara licensing records dan webhook processing status.
- Menjaga recovery mechanism dan operational complexity tetap proporsional.

## Options Considered

### Independent Database Writes

Salah satu pendekatan sederhana adalah memeriksa apakah webhook sudah pernah diproses menggunakan GetItem, kemudian mencatat setiap item ke DynamoDB secara terpisah.

Namun, dua invocation Lambda dapat membaca database pada waktu yang hampir bersamaan dan sama-sama menemukan bahwa event belum tercatat. Selain itu, jika Lambda mengalami kegagalan di tengah proses penulisan, sebagian data mungkin sudah tersimpan sementara data lainnya belum. Kedua kondisi tersebut dapat menyebabkan data lisensi menjadi tidak konsisten.

### Conditional Writes and Atomic Transactions

DynamoDB mendukung conditional writes untuk memeriksa kondisi suatu item ketika penulisan dilakukan. Dengan menggabungkan conditional writes dan `TransactWriteItems`, beberapa perubahan data dapat dilakukan dalam satu transaksi. Jika salah satu kondisi tidak terpenuhi, seluruh transaksi dibatalkan. Pendekatan ini memungkinkan backend menangani duplicate events dan concurrent requests tanpa mekanisme locking tambahan di Python.

### Asynchronous Processing with Amazon SQS

Alternatif lainnya adalah menggunakan SQS sebagai antrean antara Lambda penerima webhook dan Lambda worker. Dengan pendekatan ini, Freemius dapat menerima HTTP 200 setelah pesan berhasil masuk ke antrean, meskipun lisensi belum tercatat di DynamoDB.

SQS memberikan manfaat berupa buffering dan mekanisme retry yang lebih independen. Namun, saya juga perlu mengelola queue, worker, backlog monitoring dan Dead-Letter Queue. Mengingat volume transaksi AD Skin Tool diperkirakan masih rendah, manfaat tambahan tersebut belum sebanding dengan kompleksitas operasional yang diperlukan.

<details class="architecture-diagram" open>
<summary><strong>Synchronous vs Asynchronous Processing</strong> - <em>Perbedaan utama terletak pada kapan acknowledgment diberikan kepada Freemius.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-004/sync-async-acknowledgment.svg" >}}
</details>

## Decision

Saya memilih synchronous processing menggunakan API Gateway, Lambda dan DynamoDB, dengan HMAC-SHA256 untuk webhook authentication serta conditional writes dan atomic transactions untuk mencapai idempotency.

### Webhook Authentication

Freemius menggunakan Product Secret Key untuk menghasilkan HMAC-SHA256 dari webhook payload dan mengirimkan hasilnya melalui header `X-Signature`. Lambda mengambil secret yang sama dari SSM Parameter Store, menghitung ulang HMAC dari raw request body dan membandingkannya dengan signature yang diterima. Jika signature tidak cocok, request ditolak sebelum data pembelian diproses. Namun, meskipun webhook telah terverifikasi, jenis event, product dan payment environment tetap perlu diperiksa.

### Retrieving the License Key

Berdasarkan pengujian Sandbox yang telah saya lakukan, webhook `payment.created` tidak menyertakan license key yang dibutuhkan oleh licensing backend. Karena itu, Lambda menggunakan License ID yang diterima untuk mengambil license key melalui Freemius License API. Setelah informasi lisensi diverifikasi, backend menyimpan hash SHA-256 dari license key, bukan raw license key.

<details class="architecture-diagram" open>
<summary><strong>Webhook Processing</strong> - <em>Alur pembelian yang valid. Jalur penolakan dan refund tidak ditampilkan agar diagram tetap sederhana.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-004/webhook-processing.svg" >}}
</details>

### Idempotent Processing

Sebelum memproses pembelian, Lambda menggunakan `GetItem` untuk memeriksa apakah event tersebut sudah tercatat. Jika event sudah pernah diproses dan referensinya sesuai, Lambda mengembalikan HTTP 200 DUPLICATE tanpa memproses ulang pembelian. Namun, pemeriksaan `GetItem` saja belum cukup karena dua invocation dapat membaca kondisi database yang sama secara bersamaan.

Untuk mengatasi kondisi tersebut, saya menggunakan conditional write pada WEBHOOK marker dan TransactWriteItems untuk mencatat tiga item secara atomik:

- WEBHOOK sebagai penanda event telah diproses.
- LICENSE sebagai record utama lisensi.
- KEY_LOOKUP untuk menemukan lisensi berdasarkan hash license key.

Jika transaksi berhasil, ketiga item tercatat bersama, sedangkan jika salah satu operasi gagal memenuhi kondisi, seluruh transaksi dibatalkan. Dengan pendekatan ini, event yang sama dapat diterima berulang kali tanpa menghasilkan perubahan tambahan yang tidak diinginkan. Karakteristik tersebut dikenal sebagai idempotency.

<details class="architecture-diagram" open>
<summary><strong>Idempotency and Concurrent Requests</strong> - <em>Ilustrasi mengasumsikan Lambda A berhasil commit terlebih dahulu dan kedua event memiliki referensi yang sama.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-004/concurrent-webhook-processing.svg" >}}
</details>

## Consequences

Dengan memilih synchronous processing, saya dapat mengetahui apakah pembelian sudah berhasil dicatat di DynamoDB sebelum memberikan response kepada Freemius. Alur pemrosesan juga menjadi lebih sederhana karena tidak membutuhkan queue dan worker tambahan.

Namun, dengan pendekatan ini, response time bergantung pada kecepatan dan ketersediaan Freemius License API serta DynamoDB, sementara atomic transactions membutuhkan lebih banyak write capacity dibandingkan operasi penulisan biasa. Pada skala transaksi AD Skin Tool saat ini, saya lebih mengutamakan konsistensi data dan kemudahan dalam mengelola sistem.

## Mitigation Plan

Salah satu kondisi yang perlu saya antisipasi adalah ketika Lambda berhasil mencatat lisensi di DynamoDB, tetapi mengalami timeout sebelum Freemius menerima response. Dalam kondisi tersebut, data yang sudah berhasil disimpan tidak perlu ditulis ulang. Ketika Freemius mengirimkan kembali webhook yang sama, Lambda menemukan WEBHOOK marker dan memberikan HTTP 200 DUPLICATE sebagai konfirmasi bahwa event tersebut sudah pernah diproses.

Prinsip yang sama juga diterapkan dalam penanganan refund. Backend perlu memastikan bahwa pengiriman ulang maupun urutan kedatangan event tidak menyebabkan lisensi yang sudah dicabut menjadi aktif kembali.

Jika terjadi gangguan pada Freemius API atau DynamoDB, CloudWatch membantu saya menelusuri proses yang mengalami kegagalan. Event yang belum berhasil diproses dapat dikirim ulang setelah gangguan tersebut teratasi.

Apabila nantinya volume transaksi meningkat dan pemrosesan webhook mulai sering mengalami timeout, saya akan mempertimbangkan penggunaan SQS untuk menyediakan buffering dan mekanisme retry yang lebih independen.

## Verification

Untuk memastikan pendekatan ini bekerja sesuai dengan yang diharapkan, saya melakukan pengujian menggunakan Freemius Sandbox, mulai dari pembelian, pengiriman ulang webhook hingga pencabutan lisensi melalui refund. Pengujian tersebut juga membantu saya menemukan perbedaan jenis event yang dikirimkan Freemius ketika refund terjadi. Setelah menyesuaikan backend, saya berhasil menjalankan automated tests dan pengujian ulang webhook.

Hasil pengujian memberikan keyakinan bahwa mekanisme autentikasi, idempotency dan konsistensi data bekerja pada skenario yang telah diuji. Pengujian live purchase dan seluruh skenario chargeback masih perlu dilakukan secara terpisah.

{{< adr-pager >}}
