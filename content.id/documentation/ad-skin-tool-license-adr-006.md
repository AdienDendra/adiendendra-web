---
title: "ADR-006: Monitoring, Penanganan Kegagalan dan Reliability"
translationKey: "ad-skin-tool-license-adr-006"
summary: "Monitoring, failure recovery, client-side validation dan capacity planning pada licensing backend."
description: "Monitoring, failure recovery, client-side validation dan capacity planning pada licensing backend."
date: 2026-12-07T20:26:46+11:00
lastmod: 2026-12-16T18:09:44+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 6
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

Arsitektur yang berjalan baik selama pengembangan belum tentu memiliki behaviour yang sama ketika mulai digunakan oleh banyak customer.

Bayangkan ada lima customer yang sedang melakukan aktivasi lisensi secara bersamaan, sementara customer lain baru saja menyelesaikan pembayaran di Freemius. Jika backend tidak memiliki kapasitas yang cukup untuk memproses pembelian tersebut, customer mungkin sudah melakukan pembayaran, tetapi belum dapat mengaktifkan lisensinya di Maya.

Dalam merancang licensing backend AD Skin Tool, saya tidak hanya ingin memastikan sistem berjalan dengan baik pada kondisi normal, tetapi juga memahami bagaimana sistem merespons kegagalan, bagaimana kegagalan tersebut dapat diketahui, serta bagaimana layanan dapat dipulihkan.

## Decision Drivers

- Memiliki visibilitas terhadap kondisi dan kegagalan licensing backend.
- Mempertahankan akses customer ketika terjadi gangguan sementara.
- Memastikan transaksi pembelian yang gagal diproses dapat dipulihkan.
- Memahami batas kapasitas infrastructure sebelum jumlah customer meningkat.
- Menghindari penambahan operational complexity yang belum diperlukan.

## Options Considered

### Shared Infrastructure

Saat ini, request dari Maya dan webhook dari Freemius menggunakan API Gateway dan Lambda yang sama pada masing-masing environment. Pendekatan ini membuat infrastructure lebih sederhana karena saya tidak perlu mengelola beberapa Lambda function dengan konfigurasi dan tanggung jawab yang berbeda.

Namun, kedua jenis workload tersebut menggunakan kapasitas execution yang sama. Jika seluruh kapasitas Lambda sedang digunakan untuk memproses request dari Maya, webhook pembelian dari Freemius berpotensi tidak dapat diproses. Kondisi ini dikenal sebagai **resource contention**, yaitu ketika beberapa workload bersaing untuk menggunakan kapasitas resource yang sama.

### Workload Isolation with Bulkhead Pattern

Alternatif lainnya adalah memisahkan Lambda yang memproses webhook Freemius dari Lambda yang menangani licensing request Maya. Dengan mengalokasikan reserved concurrency secara terpisah untuk masing-masing Lambda function, peningkatan request dari Maya tidak secara langsung menghabiskan kapasitas execution yang dialokasikan untuk webhook. Pendekatan ini dikenal sebagai **Bulkhead Pattern**. Meskipun memberikan isolasi yang lebih baik pada compute layer, API Gateway dan DynamoDB masih dapat menjadi shared dependencies yang perlu diperhitungkan.

Untuk skala transaksi AD Skin Tool saat ini, saya memilih mempertahankan shared infrastructure dan mengevaluasi kebutuhan workload isolation berdasarkan kondisi traffic setelah produk dipasarkan.

<details class="architecture-diagram" open>
<summary><strong>Shared Infrastructure vs Bulkhead Pattern</strong> - <em>Pembagian concurrency 3 dan 2 hanya ilustrasi. Bulkhead Pattern belum diimplementasikan, dan API Gateway serta DynamoDB masih merupakan shared dependencies.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-006/shared-vs-bulkhead.svg" >}}
</details>

## Decision

Saya mempertahankan arsitektur yang ada dengan berfokus pada monitoring, client-side failure handling dan mekanisme recovery sebelum melakukan perubahan pada kapasitas maupun struktur infrastructure.

### Monitoring and Observability

Saya menggunakan CloudWatch Logs untuk menelusuri proses yang terjadi pada setiap request, sedangkan CloudWatch Metrics membantu saya memahami kondisi backend dari waktu ke waktu.

CloudWatch Alarms digunakan untuk menandai kondisi ketika metric mencapai threshold yang telah ditentukan. Saat ini terdapat tiga alarm pada masing-masing environment, yaitu Lambda Errors, Lambda Throttles dan API Gateway 5xx. Ketiganya menggunakan threshold minimal satu kejadian dalam periode lima menit. Penggunaan metric yang berbeda ini penting karena tidak semua kegagalan dapat diketahui melalui Lambda Errors. Sebagai contoh, ketika Lambda menangani kegagalan Freemius API dan mengembalikan HTTP 500, execution Lambda dapat selesai secara normal meskipun request tersebut gagal dari sisi customer.

### Client-initiated Validation

Saya menggunakan pendekatan Pull, yaitu Maya yang menentukan kapan online validation diperlukan berdasarkan informasi yang tersimpan pada signed entitlement. AWS tidak perlu menghubungi perangkat customer atau menjalankan scheduled validation setiap tujuh hari.

Jika online validation mengalami gangguan sementara, customer dengan signed entitlement yang masih valid dapat tetap menggunakan AD Skin Tool dalam batas offline access yang telah ditentukan. Maya akan mencoba kembali ketika licensing check berikutnya dipicu setelah retry cooldown satu jam, atau melalui tombol **Retry Now** secara manual. Pendekatan ini dikenal sebagai **graceful degradation**, yaitu kemampuan sistem untuk mempertahankan sebagian atau seluruh functionality yang masih dapat dijalankan ketika dependency mengalami kegagalan. Akses tetap dibatasi oleh masa berlaku entitlement dan tidak diberikan apabila backend telah menyatakan bahwa lisensi tidak lagi valid.

<details class="architecture-diagram" open>
<summary><strong>Client-initiated Validation</strong> - <em>Validation dipicu oleh aktivitas client, bukan scheduler di AWS. Entitlement yang invalid atau mencapai hard expiry tidak memberikan akses offline.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-006/client-initiated-validation.svg" >}}
</details>

### Timeout and Capacity Management

Pada konfigurasi saat ini, Maya menggunakan network timeout delapan detik, Lambda memiliki execution timeout sepuluh detik, sedangkan API Gateway memiliki integration timeout sebelas detik. Saya mempertahankan konfigurasi tersebut karena pada pengujian yang telah dilakukan, proses licensing umumnya membutuhkan sekitar satu hingga dua detik.

Production juga menggunakan API Gateway rate limit lima request per detik, burst limit sepuluh dan Lambda reserved concurrency lima. Konfigurasi tersebut membantu membatasi penggunaan resource, tetapi bukan berarti setiap request yang datang dapat langsung diproses. Saya akan menggunakan hasil monitoring dan concurrent load testing untuk menentukan apakah konfigurasi tersebut masih sesuai ketika jumlah customer meningkat.

## Consequences

Dengan mempertahankan shared infrastructure, saya dapat mengelola licensing backend tanpa menambah Lambda function, queue maupun worker yang belum diperlukan. Customer dengan entitlement yang masih valid juga tidak harus kehilangan akses terhadap tool hanya karena terjadi gangguan koneksi sementara, selama masih dalam batas offline access.

Namun, pendekatan ini memiliki keterbatasan. Kapasitas Lambda digunakan bersama oleh request Maya dan webhook Freemius, sehingga peningkatan traffic pada salah satu workload dapat memengaruhi workload lainnya. Selain itu, terdapat kemungkinan Maya berhenti menunggu response ketika backend masih menyelesaikan request.

Monitoring yang tersedia saat ini membantu mengidentifikasi beberapa kondisi kegagalan, tetapi belum mencakup seluruh kemungkinan masalah. CloudWatch Alarms juga belum terhubung dengan mekanisme notifikasi otomatis, sehingga status alarm masih perlu dipantau secara langsung.

## Mitigation Plan

Salah satu kondisi yang paling penting untuk saya antisipasi adalah ketika customer sudah menyelesaikan pembayaran di Freemius, tetapi webhook gagal diproses sehingga lisensi belum tercatat di DynamoDB. Dalam kondisi tersebut, customer tidak perlu melakukan pembelian kembali. Saya dapat memeriksa status pembayaran dan webhook delivery melalui Freemius, menelusuri kegagalan melalui CloudWatch, kemudian mengirim ulang event setelah masalah teratasi. Mekanisme idempotency yang dijelaskan pada ADR-004 memungkinkan event tersebut diproses kembali tanpa menghasilkan perubahan data yang tidak diinginkan apabila transaksi sebelumnya ternyata sudah berhasil.

<details class="architecture-diagram" open>
<summary><strong>Payment Successful, License Not Provisioned</strong> - <em>Pengiriman ulang webhook yang gagal memungkinkan recovery tanpa meminta customer melakukan pembayaran kembali.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-006/payment-recovery.svg" >}}
</details>

Ketika jumlah customer meningkat, saya akan memantau Lambda concurrent executions, throttling, execution duration dan API Gateway errors untuk memahami kondisi backend. Jika ditemukan peningkatan latency atau throttling secara berulang, saya akan melakukan pengujian kapasitas di Development sebelum menyesuaikan konfigurasi Production.

Apabila penyesuaian kapasitas tidak lagi cukup untuk mencegah request Maya mengganggu pemrosesan webhook, saya akan mempertimbangkan Bulkhead Pattern, sedangkan SQS dapat menjadi alternatif apabila nantinya diperlukan buffering dan mekanisme recovery yang lebih independen.

## Verification

Untuk memahami behaviour licensing backend, saya melakukan pengujian terhadap proses aktivasi, online validation dan penggunaan tool ketika koneksi mengalami gangguan. Konfigurasi timeout, CloudWatch Alarms dan retry mechanism juga telah diperiksa melalui source code dan infrastructure configuration.

Hasil pengujian tersebut memberikan gambaran mengenai kondisi sistem pada penggunaan normal. Namun, saya belum melakukan concurrent load testing maupun simulasi kegagalan Production secara menyeluruh. Oleh karena itu, keputusan mengenai peningkatan kapasitas akan didasarkan pada hasil monitoring dan pengujian lebih lanjut, bukan hanya asumsi terhadap jumlah customer.

{{< adr-pager >}}
