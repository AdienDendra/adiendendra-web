---
title: "ADR-002: Use DynamoDB as the Licensing Database"
translationKey: "ad-skin-tool-license-adr-002"
summary: "Pemilihan DynamoDB berdasarkan access pattern, single-table design dan data consistency."
description: "Pemilihan DynamoDB berdasarkan access pattern, single-table design dan data consistency."
date: 2026-12-05T21:48:17+11:00
lastmod: 2026-12-05T21:48:17+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

{{< architecture-navigation "adr" >}}

<p class="skinarch-adr-return"><a href="/id/documentation/ad-skin-tool-license-adr/">← Kembali ke Architecture Decision Records</a></p>

## Context

AD Skin Tool membutuhkan database untuk menyimpan data trial, lisensi, device activation dan webhook event dari Freemius.

Sebagai ilustrasi, ketika seorang customer melakukan aktivasi lisensi melalui Autodesk Maya, informasi yang dibutuhkan backend sebenarnya sudah sangat spesifik:

- Apakah license key tersebut terdaftar?
- Apakah status lisensi masih aktif?
- Apakah perangkat tersebut sudah terdaftar?
- Berapa jumlah perangkat yang sedang aktif?

Dari keempat pertanyaan tersebut, saya dapat menentukan bagaimana sebagian besar data pada licensing backend AD Skin Tool akan diakses. Dalam hal ini, backend tidak membutuhkan pencarian berdasarkan berbagai kombinasi atribut atau penggabungan data yang kompleks, melainkan cukup dengan mencari, membaca dan memperbarui data berdasarkan identifier yang sudah diketahui.

Pola bagaimana aplikasi mengakses data ini dikenal sebagai Access Pattern, yang kemudian menjadi dasar saya dalam menentukan database dan data model.

<details class="architecture-diagram" open>
<summary><strong>Access Pattern</strong> - <em>Access Pattern berdasarkan kebutuhan aktivasi lisensi.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/access-pattern.svg" >}}
</details>

## Decision Drivers

- Akses data berdasarkan identifier yang sudah diketahui.
- Menjaga konsistensi data ketika beberapa request datang secara bersamaan.
- Minim database server management dan kompleksitas operasional.
- Biaya yang proporsional terhadap penggunaan.

## Options Considered

Relational database seperti Amazon RDS for PostgreSQL atau Amazon Aurora PostgreSQL sebenarnya dapat memenuhi kebutuhan licensing backend AD Skin Tool. Keduanya mendukung transactions, constraints dan pencarian data melalui SQL.

Namun, berdasarkan access pattern yang sudah saya identifikasi, backend tidak membutuhkan fleksibilitas relational queries yang kompleks. Oleh karena itu, saya lebih tertarik menggunakan Amazon DynamoDB karena kebutuhan tersebut dapat dipenuhi melalui key-based operations, conditional writes dan transactions, tanpa harus mengelola database server secara langsung.

## Decision

Berdasarkan pertimbangan tersebut, saya memilih Amazon DynamoDB dengan single-table design dan on-demand capacity sebagai database licensing backend AD Skin Tool.

### Data Model

Dalam merancang data model, saya menggunakan satu tabel pada setiap environment untuk menyimpan lima jenis record.

| Record | Responsibility |
|---|---|
| TRIAL | Menyimpan informasi periode trial. |
| LICENSE | Menyimpan status lisensi dan jumlah perangkat aktif. |
| KEY_LOOKUP | Menghubungkan license key hash dengan license record. |
| DEVICE | Menyimpan status aktivasi perangkat. |
| WEBHOOK | Mencatat event yang telah diproses. |

Setiap item menggunakan kombinasi Partition Key (pk) dan Sort Key (sk). Sebagai contoh, license record dan device records yang terhubung dengan lisensi tersebut menggunakan partition key yang sama, tetapi masing-masing dibedakan melalui sort key.

Dengan mengelompokkan data tersebut melalui single-table design, saya dapat menyederhanakan pengelolaan database, konfigurasi kapasitas dan infrastructure deployment tanpa harus menyediakan tabel terpisah untuk setiap jenis record.

<details class="architecture-diagram" open>
<summary><strong>Single-Table Data Model</strong> - <em>Single-Table Data Model dengan composite primary key. Identifier merupakan ilustrasi.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/single-table-data-model.svg" >}}
</details>

### Access Pattern

Salah satu tantangan dalam merancang access pattern adalah adanya perbedaan identifier yang digunakan oleh Freemius dan Autodesk Maya. Freemius mengidentifikasi lisensi berdasarkan license ID, sedangkan customer menggunakan license key ketika melakukan aktivasi melalui Autodesk Maya.

Untuk menghubungkan kedua identifier tersebut, saya menggunakan KEY_LOOKUP record yang memetakan license key hash ke partition key dari license record. Dengan demikian, backend dapat mengakses informasi lisensi dan perangkat berdasarkan key yang sudah diketahui tanpa melakukan Scan terhadap seluruh tabel.

### Data Consistency

Selain menentukan bagaimana data diakses, saya juga perlu memastikan bahwa data tetap konsisten ketika beberapa request datang secara bersamaan.

Bayangkan sebuah lisensi sudah memiliki satu perangkat aktif, kemudian dua perangkat baru mencoba melakukan aktivasi secara bersamaan. Kedua request berpotensi membaca informasi yang sama dan menganggap bahwa masih terdapat satu slot aktivasi yang tersedia.

Untuk menghindari kondisi tersebut, saya menggunakan conditional writes dan DynamoDB transactions, di mana perubahan jumlah perangkat aktif dan status perangkat dilakukan secara bersamaan dalam satu transaksi.

Jika kondisi data telah berubah, transaksi dibatalkan dan backend membaca kembali status lisensi sebelum menentukan apakah aktivasi masih dapat dilakukan. Dengan mekanisme ini, saya dapat menjaga konsistensi antara jumlah perangkat aktif yang tercatat pada license record dan status aktivasi masing-masing perangkat.

<details class="architecture-diagram" open>
<summary><strong>Concurrent Activation</strong> - <em>Concurrent Activation dengan conditional transactions. Device B diasumsikan menyelesaikan transaksi terlebih dahulu.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/concurrent-activation.svg" >}}
</details>

## Consequences

Meskipun DynamoDB mengurangi kebutuhan pengelolaan database server, pendekatan ini memiliki konsekuensi terhadap fleksibilitas data model karena struktur data perlu dirancang berdasarkan access pattern aplikasi sejak awal.

Jika di kemudian hari muncul kebutuhan pencarian berdasarkan atribut baru atau reporting yang lebih kompleks, saya perlu mengevaluasi kembali struktur data atau menambahkan secondary index.

Dari sisi operasional, penggunaan KEY_LOOKUP juga menambahkan satu read operation, sedangkan penggunaan transactions membutuhkan konsumsi read dan write yang lebih besar dibandingkan operasi biasa.

## Mitigation Plan

Untuk menjaga konsistensi data, saya menggunakan conditional writes, strongly consistent reads dan transactions sesuai kebutuhan masing-masing operasi.

Selain konsistensi, saya juga mempertimbangkan bagaimana data licensing perlu dipertahankan. Sebagai contoh, trial record tetap disimpan setelah periode 48 jam berakhir agar perangkat dengan identifier yang sama tidak dapat melakukan registrasi trial kembali. Pada Production, Point-in-Time Recovery dan deletion protection juga diaktifkan sebagai bagian dari perlindungan data licensing.

Sedangkan dari sisi scalability, seiring pertumbuhan jumlah customer, saya akan mengevaluasi read dan write consumption, latency, throttling, transaction conflicts dan distribusi partition key.

## Verification

Keputusan arsitektural tersebut tercermin pada infrastructure code AD Skin Tool, mulai dari penggunaan composite primary key, on-demand capacity hingga konfigurasi perlindungan data.

Pada level implementasi, proses trial, aktivasi, validasi, deaktivasi dan pemrosesan webhook menggunakan key-based operations serta mekanisme data consistency sesuai kebutuhan masing-masing proses.

Meskipun mekanisme tersebut telah diimplementasikan, pengujian kapasitas database terhadap concurrent requests dan peak traffic masih perlu dilakukan seiring pertumbuhan penggunaan produk.

<p class="skinarch-adr-return"><a href="/id/documentation/ad-skin-tool-license-adr/">← Kembali ke Architecture Decision Records</a></p>
