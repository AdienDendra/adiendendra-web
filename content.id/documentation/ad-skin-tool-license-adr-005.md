---
title: "ADR-005: Pemisahan Environment Development dan Production"
translationKey: "ad-skin-tool-license-adr-005"
summary: "Pemisahan AWS resources, IAM permissions, cryptographic trust dan artifact parity antara Development dan Production."
description: "Pemisahan AWS resources, IAM permissions, cryptographic trust dan artifact parity antara Development dan Production."
date: 2026-12-07T13:07:59+11:00
lastmod: 2026-12-07T13:07:59+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 5
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

AD Skin Tool memiliki dua licensing environment, yaitu Development (DEV) dan Production (PROD). Development digunakan untuk pengembangan, debugging dan pengujian, sedangkan Production merupakan environment yang digunakan oleh AD Skin Tool versi komersial.

Sebagai ilustrasi, setelah AD Skin Tool dirilis secara komersial, saya ingin melakukan perubahan pada fungsi device deactivation. Dalam proses pengembangan tersebut, terdapat bug yang justru mengubah status lisensi menjadi REVOKED, padahal hanya perangkat yang seharusnya dinonaktifkan. Di sinilah salah satu keuntungan dari pemisahan environment. Kesalahan tersebut dapat terjadi di Development tanpa secara langsung berdampak pada lisensi customer.

Dalam cloud architecture, luas dampak yang dapat ditimbulkan oleh suatu kegagalan disebut **blast radius**. Tujuan saya memisahkan kedua environment adalah memperkecil blast radius sekaligus memberikan saya keleluasaan dalam mengembangkan dan menguji AD Skin Tool tanpa mengganggu layanan yang digunakan customer.

<details class="architecture-diagram" open>
<summary><strong>Blast Radius</strong> - <em>Pemisahan resource membatasi dampak kegagalan pada application layer. Risiko bersama pada tingkat AWS account tetap ada.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-005/blast-radius.svg" >}}
</details>

## Decision Drivers

- Memberikan ruang untuk pengembangan dan pengujian tanpa mengganggu data customer.
- Membatasi akses setiap Lambda terhadap resource pada environment masing-masing.
- Mencegah pembelian Sandbox dan signed entitlement DEV digunakan pada jalur Production yang tidak dimodifikasi.
- Mempertahankan kesamaan implementation antara DEV dan PROD.
- Menjaga biaya dan operational complexity tetap proporsional.

## Options Considered

### Shared Resources

Salah satu pendekatan yang dapat digunakan adalah menggunakan satu Lambda dan satu tabel DynamoDB untuk kedua environment, kemudian membedakan data melalui atribut atau partition key.

Pendekatan ini membutuhkan lebih sedikit AWS resources. Namun, application logic harus selalu memastikan bahwa data pengujian tidak tercampur dengan data customer. Selain itu, perubahan pada Lambda yang sama berpotensi langsung memengaruhi kedua environment.

### Separate AWS Resources

Alternatif lainnya adalah menggunakan dua set AWS resources yang terpisah dalam satu AWS account. Dengan pendekatan ini, saya dapat melakukan deployment, menguji perubahan dan mengelola data Development secara lebih independen tanpa harus memelihara dua source code backend.

### Separate AWS Accounts

Pemisahan AWS account memberikan batas isolasi yang lebih kuat, termasuk dalam pengelolaan permission, deployment dan account-level resources. Namun, untuk skala AD Skin Tool saat ini, pengelolaan beberapa AWS account menambah operational complexity yang belum diperlukan.

## Decision

Saya memilih resource-level isolation dalam satu AWS account dan region Sydney (ap-southeast-2). Kedua environment dibangun menggunakan satu definisi infrastructure melalui AWS CDK. Konfigurasi yang berbeda menghasilkan dua CloudFormation stack, yaitu AdSkinToolsLicensing-dev dan AdSkinToolsLicensing-prod.

Dengan Infrastructure as Code (IaC), saya dapat mempertahankan struktur infrastructure yang konsisten tanpa harus membuat dan mengelola setiap AWS resource secara manual.

<details class="architecture-diagram" open>
<summary><strong>Infrastructure and Environment Isolation</strong> - <em>Satu definisi infrastructure menghasilkan dua stack dengan resource yang terpisah.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-005/infrastructure-isolation.svg" >}}
</details>

### Resource and IAM Isolation

DEV dan PROD memiliki API Gateway, Lambda, DynamoDB, IAM Execution Role, KMS signing key, SSM parameters dan CloudWatch Logs masing-masing. Namun, pemisahan resource saja belum cukup untuk menjadi security boundary.

Sebagai contoh, jika konfigurasi Lambda DEV secara tidak sengaja diarahkan ke tabel DynamoDB PROD, Lambda akan mencoba mengakses tabel tersebut. Di sinilah keuntungan menggunakan IAM Execution Role. IAM membatasi permission Lambda terhadap resource ARN yang sesuai dengan environment-nya. Karena role DEV tidak memiliki izin untuk mengakses tabel PROD, request tersebut akan ditolak selama tidak ada permission lain yang memberikan akses.

Dengan demikian, environment configuration menentukan resource yang ingin diakses, sedangkan IAM menentukan apakah akses tersebut diizinkan.

### Application-level Environment Validation

Ada kondisi lain yang tidak dapat diselesaikan hanya dengan IAM. Misalnya, ketika webhook pembelian Sandbox diterima oleh Lambda PROD. Lambda tersebut memang memiliki permission untuk menulis ke tabel PROD, tetapi IAM tidak mengetahui apakah informasi pembelian berasal dari transaksi Sandbox atau Live.

Oleh karena itu, setelah webhook berhasil diautentikasi, Lambda memeriksa payment environment yang dikirimkan Freemius. Jika environment tidak sesuai, Lambda mengembalikan HTTP 200 IGNORED_ENVIRONMENT tanpa mencatat transaksi ke DynamoDB.

Dengan pendekatan ini, IAM melindungi akses terhadap resource, sedangkan application-level validation memastikan data yang diproses sesuai dengan environment-nya.

### Cryptographic Isolation

Saya menggunakan KMS signing key yang berbeda untuk DEV dan PROD. Entitlement yang diterbitkan oleh Lambda DEV ditandatangani menggunakan private key DEV, sedangkan commercial artifact menggunakan public key PROD. Dengan demikian, entitlement DEV tidak dapat lolos proses signature verification pada commercial artifact yang tidak dimodifikasi.

Jika kedua environment menggunakan signing key yang sama, Maya tidak dapat membedakan asal entitlement hanya berdasarkan digital signature. Dengan memisahkan signing key dan membatasi permission masing-masing Lambda, saya dapat membangun cryptographic trust boundary yang independen antara DEV dan PROD.

Commercial artifact juga menggunakan pinned API endpoint dan public key Production. API endpoint menentukan ke mana licensing request dikirimkan, sedangkan public key menentukan signature dari signing key mana yang dapat dipercaya oleh Maya.

<details class="architecture-diagram" open>
<summary><strong>Defense in Depth</strong> - <em>IAM, application-level validation dan cryptographic verification menangani tiga skenario kegagalan yang berbeda.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-005/defense-in-depth.svg" >}}
</details>

### Development-Production Parity

Pemisahan environment bukan berarti saya ingin memiliki dua implementation AD Skin Tool yang berbeda. Dalam pengujian native artifact, saya menggunakan salinan dari Production release candidate dengan konfigurasi licensing Development.

Kesamaan file runtime dan native binaries diperiksa menggunakan SHA-256, dengan perbedaan yang dibatasi pada API endpoint dan public verification key. Dengan pendekatan ini, saya dapat menggunakan lisensi Sandbox untuk melakukan regression testing di Maya terhadap implementation yang sama dengan commercial release candidate, tanpa melakukan transaksi pembelian Production.

<details class="architecture-diagram" open>
<summary><strong>Development-Production Artifact Parity</strong> - <em>Hasil perbandingan kandidat Maya 2027 Windows. Perbedaan hanya pada dua nilai konfigurasi release.py.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-005/artifact-parity.svg" >}}
</details>

## Consequences

Dengan memisahkan DEV dan PROD, saya memiliki lebih banyak keleluasaan dalam mengembangkan AD Skin Tool setelah commercial release. Kesalahan konfigurasi, perubahan infrastructure maupun bug yang ditemukan selama pengujian dapat ditangani di Development tanpa secara langsung memengaruhi Production. Kombinasi resource isolation, IAM, application-level validation dan cryptographic verification memberikan perlindungan berlapis yang dikenal sebagai **defense in depth**.

Di sisi lain, pendekatan ini membuat saya perlu mengelola dua set AWS resources, termasuk biaya tambahan untuk KMS signing key. Karena keduanya masih berada dalam satu AWS account, terdapat risiko yang belum sepenuhnya terpisah, seperti account-level permissions dan service quotas. Namun, untuk kebutuhan AD Skin Tool saat ini, saya menilai resource-level isolation sudah memberikan keseimbangan yang cukup baik antara keamanan, biaya dan kemudahan operasional.

## Mitigation Plan

Karena Development hanya digunakan untuk pengujian internal, saya tidak mendistribusikan Development artifact kepada customer. Hal ini juga memudahkan saya memantau aktivitas lisensi melalui DynamoDB, Freemius Sandbox dan CloudWatch. Jika ditemukan penggunaan lisensi yang tidak dikenal, saya dapat melakukan pencabutan lisensi melalui mekanisme revocation yang sudah tersedia, dengan tetap memperhitungkan batas offline access.

Saya juga menerapkan kebijakan pengelolaan resource yang berbeda. Infrastructure Development dirancang agar dapat dibangun ulang ketika diperlukan, sedangkan Production menyimpan data lisensi customer yang perlu dipertahankan. Oleh karena itu, saya menggunakan resource retention, deletion protection dan point-in-time recovery pada Production. Penggantian signing key juga perlu direncanakan dengan hati-hati karena public key yang sudah didistribusikan bersama commercial artifact masih digunakan untuk memverifikasi entitlement.

## Verification

Untuk memastikan pemisahan kedua environment bekerja sesuai dengan rancangan, saya melakukan pemeriksaan terhadap infrastructure code, IAM permissions dan environment configuration, disertai pengujian menggunakan Freemius Sandbox. Salah satu skenario yang diuji adalah ketika webhook Sandbox diterima oleh Production. Backend mengenali perbedaan environment dan mengabaikan event tersebut tanpa mengubah data lisensi Production.

Pemisahan environment juga membantu saya ketika melakukan native hardening terhadap AD Skin Tool. Pada salah satu release candidate Maya 2027 Windows, hasil perbandingan SHA-256 menunjukkan bahwa seluruh 31 native binaries identik antara DEV dan PROD. Dari 103 file yang diperiksa, hanya dua nilai konfigurasi licensing di release.py yang berbeda.

Hasil tersebut memberikan dasar bagi saya untuk melakukan regression testing terhadap fitur AD Skin Tool menggunakan Development environment, tanpa perlu mengubah implementation yang nantinya diterima customer. Pengujian aktual di Maya dan verifikasi Production tetap menjadi bagian dari proses release.

{{< adr-pager >}}
