---
title: "ADR-002: Pemilihan DynamoDB sebagai Database Lisensi"
translationKey: "ad-skin-tool-license-adr-002"
summary: "Pemilihan DynamoDB berdasarkan access pattern, single-table design dan data consistency."
description: "Pemilihan DynamoDB berdasarkan access pattern, single-table design dan data consistency."
date: 2026-12-05T21:48:17+11:00
lastmod: 2026-12-14T22:00:45+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 2
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

AD Skin Tool membutuhkan database untuk menyimpan data trial, lisensi, device activation dan webhook event dari Freemius.

Misalnya, ketika seorang customer melakukan aktivasi lisensi melalui Autodesk Maya, backend hanya membutuhkan informasi yang cukup spesifik:

- Apakah license key tersebut terdaftar?
- Apakah status lisensi masih aktif?
- Apakah perangkat tersebut sudah terdaftar?
- Berapa jumlah perangkat yang sedang aktif?

Dari keempat pertanyaan tersebut, saya dapat mengidentifikasi bagaimana sebagian besar data pada licensing backend AD Skin Tool akan diakses. Backend tidak membutuhkan pencarian berdasarkan berbagai kombinasi atribut maupun penggabungan data yang kompleks. Sebagian besar kebutuhan tersebut dapat dipenuhi dengan mencari, membaca dan memperbarui data berdasarkan identifier yang sudah diketahui.

Pola akses data oleh aplikasi ini dikenal sebagai access pattern. Pola inilah yang menjadi dasar saya dalam memilih database dan merancang data model.

<details class="architecture-diagram" open>
<summary><strong>Access Pattern</strong> - <em>Access Pattern berdasarkan kebutuhan aktivasi lisensi.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/access-pattern.svg" >}}
</details>

## Decision Drivers

- Akses data berdasarkan identifier yang sudah diketahui.
- Menjaga konsistensi data ketika beberapa request datang secara bersamaan.
- Database server management dan kompleksitas operasional yang minimal.
- Biaya yang proporsional terhadap penggunaan.

## Options Considered

Relational database seperti Amazon RDS for PostgreSQL atau Amazon Aurora PostgreSQL sebenarnya dapat memenuhi kebutuhan licensing backend AD Skin Tool. Keduanya mendukung transactions, constraints dan pencarian data melalui SQL.

Namun, berdasarkan access pattern yang sudah saya identifikasi, backend tidak membutuhkan fleksibilitas relational queries yang kompleks. Amazon DynamoDB lebih sesuai dengan kebutuhan tersebut karena mendukung key-based operations, conditional writes dan transactions, tanpa mengharuskan saya mengelola database server secara langsung.

## Decision

Berdasarkan pertimbangan tersebut, saya memilih Amazon DynamoDB dengan single-table design dan on-demand capacity sebagai database licensing backend AD Skin Tool.

### Data Model

Saya merancang data model menggunakan satu tabel pada setiap environment untuk menyimpan lima jenis record.

| Record | Responsibility |
|---|---|
| TRIAL | Menyimpan informasi periode trial. |
| LICENSE | Menyimpan status lisensi dan jumlah perangkat aktif. |
| KEY_LOOKUP | Menghubungkan license key hash dengan license record. |
| DEVICE | Menyimpan status aktivasi perangkat. |
| WEBHOOK | Mencatat event yang telah diproses. |

Setiap item menggunakan kombinasi Partition Key (pk) dan Sort Key (sk). Sebagai contoh, license record dan device records yang terkait dengan lisensi tersebut menggunakan partition key yang sama, tetapi memiliki sort key yang berbeda.

Dengan mengelompokkan data tersebut melalui single-table design, saya dapat menyederhanakan pengelolaan database, konfigurasi kapasitas dan infrastructure deployment tanpa harus menyediakan tabel terpisah untuk setiap jenis record.

<details class="architecture-diagram" open>
<summary><strong>Single-Table Data Model</strong> - <em>Single-Table Data Model dengan composite primary key. Identifier merupakan ilustrasi.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/single-table-data-model.svg" >}}
</details>

### Access Pattern

Salah satu tantangan dalam merancang access pattern adalah perbedaan identifier yang digunakan oleh Freemius dan Maya client. Freemius mengidentifikasi lisensi berdasarkan license ID, sedangkan customer menggunakan license key ketika melakukan aktivasi melalui Autodesk Maya.

Untuk menghubungkan kedua identifier tersebut, saya menggunakan record KEY_LOOKUP yang memetakan license key hash ke partition key dari license record. Dengan demikian, backend dapat mengakses informasi lisensi dan perangkat berdasarkan key yang sudah diketahui tanpa melakukan Scan terhadap seluruh tabel.

### Data Consistency

Selain menentukan bagaimana data diakses, saya juga perlu memastikan bahwa data tetap konsisten ketika beberapa request datang secara bersamaan.

Bayangkan sebuah lisensi sudah memiliki satu perangkat aktif. Pada saat yang sama, dua perangkat baru mencoba melakukan aktivasi. Kedua request berpotensi membaca informasi yang sama dan menganggap bahwa masih terdapat satu slot aktivasi yang tersedia.

Untuk menghindari kondisi tersebut, saya menggunakan conditional writes dan DynamoDB transactions sehingga jumlah perangkat aktif dan status aktivasi perangkat diperbarui dalam satu transaksi.

Jika kondisi data telah berubah, transaksi dibatalkan dan backend membaca kembali status lisensi sebelum menentukan apakah aktivasi masih dapat dilakukan. Dengan mekanisme ini, saya dapat menjaga konsistensi antara jumlah perangkat aktif yang tercatat pada license record dan status aktivasi masing-masing perangkat.

<details class="architecture-diagram" open>
<summary><strong>Concurrent Activation</strong> - <em>Concurrent Activation dengan conditional transactions. Device B diasumsikan menyelesaikan transaksi terlebih dahulu.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/concurrent-activation.svg" >}}
</details>

## Consequences

Meskipun DynamoDB mengurangi kebutuhan pengelolaan database server, fleksibilitas data model menjadi salah satu trade-off karena struktur data perlu dirancang berdasarkan access pattern aplikasi sejak awal.

Jika di kemudian hari muncul kebutuhan pencarian berdasarkan atribut baru atau reporting yang lebih kompleks, saya perlu mengevaluasi kembali struktur data atau menambahkan secondary index.

Dari sisi operasional, penggunaan KEY_LOOKUP menambah satu read operation, sementara transactions mengonsumsi lebih banyak read dan write capacity dibandingkan operasi biasa.

## Mitigation Plan

Untuk menjaga konsistensi data, saya menggunakan conditional writes, strongly consistent reads dan transactions sesuai kebutuhan masing-masing operasi.

Selain menjaga konsistensi, saya juga mempertimbangkan data retention. Sebagai contoh, trial record tetap disimpan setelah periode 48 jam berakhir agar perangkat dengan identifier yang sama tidak dapat memulai trial baru. Pada Production, Point-in-Time Recovery dan deletion protection juga diaktifkan sebagai bagian dari perlindungan data licensing.

Sedangkan dari sisi scalability, saya akan mengevaluasi read dan write consumption, latency, throttling, transaction conflicts dan distribusi partition key seiring bertambahnya jumlah customer.

## Verification

Keputusan arsitektural tersebut tercermin pada infrastructure code AD Skin Tool, mulai dari penggunaan composite primary key, on-demand capacity hingga konfigurasi perlindungan data.

Pada level implementasi, proses trial, aktivasi, validasi, deaktivasi dan pemrosesan webhook menggunakan key-based operations serta mekanisme data consistency sesuai kebutuhan masing-masing proses.

Meskipun mekanisme tersebut telah diimplementasikan, pengujian kapasitas database terhadap concurrent requests dan peak traffic masih perlu dilakukan seiring pertumbuhan penggunaan produk.

{{< adr-pager >}}
