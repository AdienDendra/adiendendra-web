---
title: "ADR-003: Protect Licensing Secrets and Signing Keys with IAM, SSM, and KMS"
translationKey: "ad-skin-tool-license-adr-003"
summary: "Pemilihan IAM, SSM Parameter Store dan AWS KMS untuk secret management, access control dan digital signing."
description: "Pemilihan IAM, SSM Parameter Store dan AWS KMS untuk secret management, access control dan digital signing."
date: 2026-12-06T00:39:33+11:00
lastmod: 2026-12-06T00:39:33+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 3
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

Dalam membangun licensing backend AD Skin Tool, saya tidak hanya perlu memastikan bahwa proses pembelian dan aktivasi lisensi dapat berjalan, tetapi juga bagaimana setiap informasi yang diproses dapat dipercaya dan dilindungi.

Sebagai ilustrasi, ketika seorang customer membeli AD Skin Tool, Freemius mengirimkan webhook yang kemudian diproses oleh Lambda. Setelah lisensi terdaftar di DynamoDB, customer dapat melakukan aktivasi melalui Autodesk Maya dan menggunakan tool tanpa harus selalu terhubung dengan internet.

Dari alur tersebut, terdapat tiga pertanyaan yang menjadi perhatian saya:

- Bagaimana backend memastikan bahwa webhook benar-benar berasal dari Freemius?
- Bagaimana membatasi akses Lambda terhadap informasi sensitif dan AWS resources?
- Bagaimana Maya memastikan bahwa entitlement yang tersimpan secara lokal benar-benar diterbitkan oleh backend dan tidak mengalami perubahan?

Ketiga pertanyaan tersebut menjadi dasar saya dalam merancang secret management, access control dan digital signing pada licensing system AD Skin Tool.

## Decision Drivers

- Memisahkan penyimpanan secret dari source code dan deployment configuration.
- Membatasi permission Lambda berdasarkan prinsip least privilege.
- Melindungi private signing key dari akses langsung application runtime.
- Memungkinkan Maya melakukan verifikasi entitlement secara lokal.
- Menjaga biaya dan kompleksitas operasional tetap proporsional terhadap kebutuhan produk.

## Options Considered

### Secret Management

Salah satu pendekatan yang dapat digunakan adalah menyimpan secret secara langsung pada environment variables Lambda. Meskipun AWS Lambda mendukung encryption at rest, pendekatan tersebut menjadikan nilai secret sebagai bagian dari konfigurasi function.

Saya lebih memilih memisahkan pengelolaan secret dari konfigurasi Lambda agar nilai secret dapat dikelola secara independen.

AWS Secrets Manager sebenarnya dapat memenuhi kebutuhan tersebut, termasuk menyediakan dukungan untuk automatic rotation. Namun, karena saat ini saya hanya mengelola tiga secret dengan mekanisme rotation secara manual, SSM Parameter Store dengan SecureString sudah dapat memenuhi kebutuhan licensing backend dengan kompleksitas dan biaya yang proporsional.

### Digital Signing

Untuk mendukung penggunaan AD Skin Tool secara offline, Maya perlu menyimpan informasi entitlement pada komputer customer.

Bayangkan jika informasi masa berlaku entitlement hanya disimpan dalam sebuah file JSON tanpa mekanisme verifikasi. Customer secara teknis dapat mengubah informasi tersebut, sehingga Maya tidak memiliki cara yang memadai untuk memastikan keasliannya.

Penggunaan HMAC dapat memberikan perlindungan terhadap integritas data, tetapi verifikasi membutuhkan shared secret yang sama dengan secret untuk menghasilkan HMAC. Artinya, secret tersebut perlu didistribusikan bersama aplikasi apabila verifikasi dilakukan secara lokal.

Oleh karena itu, saya memilih asymmetric signing, yang memungkinkan proses signing dan verification dilakukan menggunakan dua key yang berbeda.

Dengan AWS KMS, private key dapat tetap berada dalam pengelolaan AWS, sementara Maya hanya membutuhkan public key untuk melakukan verifikasi.

## Decision

Berdasarkan pertimbangan tersebut, saya menggunakan kombinasi SSM Parameter Store, IAM dan AWS KMS, dengan tanggung jawab keamanan yang saling melengkapi.

### SSM Parameter Store

Pada licensing backend AD Skin Tool, terdapat tiga secret yang disimpan menggunakan SecureString.

| Secret | Responsibility |
|---|---|
| Webhook Secret | Memverifikasi webhook dari Freemius menggunakan HMAC-SHA256. |
| Freemius API Token | Memberikan otorisasi kepada Lambda untuk mengakses Freemius API. |
| Fingerprint Pepper | Menghasilkan HMAC digest untuk identitas perangkat yang disimpan di DynamoDB. |

Ketika Lambda membutuhkan salah satu secret tersebut, Lambda membaca nama parameter dari environment variables, kemudian mengambil nilainya melalui SSM Parameter Store.

Dalam proses ini, AWS KMS digunakan untuk mengenkripsi nilai secret ketika disimpan dan mendekripsinya ketika diperlukan.

Dengan demikian, environment variables Lambda hanya berisi referensi terhadap parameter, bukan nilai secret itu sendiri.

<details class="architecture-diagram" open>
<summary><strong>Secret Management</strong> - <em>Secret disimpan secara terpisah dari konfigurasi Lambda dan dilindungi melalui KMS encryption.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-003/secret-management.svg" >}}
</details>

### IAM Access Control

Meskipun Lambda membutuhkan akses terhadap beberapa AWS services, tidak semua operasi pada service tersebut diperlukan.

Sebagai contoh, Lambda perlu membaca dan memperbarui licensing records di DynamoDB, tetapi tidak membutuhkan kemampuan melakukan Scan terhadap seluruh tabel.

Untuk membatasi akses tersebut, saya menggunakan IAM execution role dengan permission yang ditentukan berdasarkan operasi dan resource ARN yang spesifik.

Prinsip yang sama diterapkan terhadap akses ke SSM Parameter Store, AWS KMS dan CloudWatch Logs, sehingga Lambda hanya diberikan permission yang diperlukan untuk menjalankan tanggung jawabnya.

Pendekatan ini dikenal sebagai Least Privilege Principle.

<details class="architecture-diagram" open>
<summary><strong>Least Privilege Access</strong> - <em>IAM menentukan permission Lambda terhadap resource yang spesifik. Diagram menampilkan ringkasan policy, bukan seluruh permission.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-003/least-privilege-access.svg" >}}
</details>

### AWS KMS Asymmetric Signing

Setelah customer berhasil melakukan aktivasi, Lambda membentuk entitlement payload yang berisi informasi mengenai device binding, waktu penerbitan, jadwal online validation dan waktu kedaluwarsa.

Payload tersebut kemudian ditandatangani melalui AWS KMS menggunakan asymmetric key ECC_NIST_P256 dengan signing algorithm ECDSA_SHA_256.

Maya menerima payload beserta digital signature dan menyimpannya secara lokal dalam file licensing-state.json.

Ketika customer menggunakan AD Skin Tool, Maya dapat memverifikasi signature, identitas perangkat dan masa berlaku entitlement menggunakan public key yang telah didistribusikan bersama aplikasi.

Dengan mekanisme ini, Maya tidak perlu menghubungi AWS setiap kali customer menggunakan fitur AD Skin Tool.

<details class="architecture-diagram" open>
<summary><strong>Entitlement Signing and Offline Verification</strong> - <em>Private key tetap berada di KMS, sedangkan Maya menggunakan public key untuk memverifikasi signed entitlement yang tersimpan secara lokal.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-003/entitlement-signing-offline-verification.svg" >}}
</details>

Online validation baru diperlukan setelah tujuh hari, sedangkan entitlement yang masih valid dapat digunakan hingga batas 30 hari apabila koneksi ke licensing backend mengalami gangguan sementara.

Setiap online validation yang berhasil akan menghasilkan signed entitlement baru dengan periode yang diperbarui.

<details class="architecture-diagram" open>
<summary><strong>Entitlement Lifecycle</strong> - <em>Offline grace hanya berlaku jika online validation mengalami kegagalan sementara dan entitlement masih valid.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-003/entitlement-lifecycle.svg" >}}
</details>

## Consequences

Dengan pendekatan ini, saya dapat memisahkan penyimpanan secret, pengaturan permission dan penerbitan digital signature tanpa harus mengelola material private signing key secara langsung.

Namun, nilai secret yang diambil dari SSM tetap tersedia dalam bentuk plaintext pada runtime memory Lambda ketika digunakan. Selain itu, Lambda memiliki permission untuk meminta KMS melakukan signing, sehingga keamanan application runtime tetap menjadi bagian penting dari licensing architecture.

Dari sisi Maya, digital signature melindungi keaslian dan integritas entitlement, bukan mengenkripsi seluruh local licensing state atau menjamin bahwa application code tidak dapat dimodifikasi.

Backend juga memiliki ketergantungan terhadap ketersediaan SSM dan KMS, termasuk biaya operasional dan pengelolaan signing key lifecycle.

## Mitigation Plan

Untuk mengurangi risiko unauthorized access, saya membatasi IAM permission terhadap operasi dan resources yang diperlukan, serta menghindari penyimpanan backend secrets dalam source code dan application logs.

Apabila diperlukan secret rotation, perubahan perlu mempertimbangkan nilai yang masih tersimpan pada warm execution environment Lambda. Khusus fingerprint pepper, rotation juga perlu direncanakan agar tidak mengganggu identitas perangkat yang sudah tersimpan di DynamoDB.

Jika SSM atau KMS tidak tersedia ketika diperlukan, backend tidak menerbitkan entitlement baru. Namun, customer yang masih memiliki paid entitlement valid dapat tetap menggunakan tool sesuai batas offline access.

Sedangkan untuk signing key, saya menggunakan resource retention policy pada Production. Penggantian key perlu direncanakan karena Maya membutuhkan public key yang sesuai untuk melakukan verifikasi.

## Verification

Konfigurasi IAM execution role, SSM parameter references dan asymmetric signing key dapat diperiksa melalui infrastructure code AD Skin Tool.

Pada level implementasi, proses webhook verification, secret retrieval, entitlement signing dan local verification memiliki tanggung jawab yang terpisah.

Mekanisme tersebut memungkinkan licensing backend menerbitkan entitlement yang dapat diverifikasi secara lokal oleh Maya, tanpa memberikan backend secrets maupun private signing key kepada customer.

{{< adr-pager >}}
