---
title: "AD Skin Tool: Architecture Decision Records"
translationKey: "ad-skin-tool-license-adr"
summary: "Keputusan arsitektural sistem lisensi AD Skin Tool."
description: "Keputusan arsitektural sistem lisensi AD Skin Tool."
date: 2026-12-03T00:51:56+11:00
lastmod: 2026-12-03T23:50:54+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

{{< architecture-navigation "adr" >}}

Dalam membangun licensing backend AD Skin Tools, saya menggunakan beberapa AWS services yang masing-masing memiliki tugas berbeda. Keputusan pemilihan service tidak hanya mempertimbangkan apakah sistem dapat berjalan, tetapi juga kesesuaian dengan kebutuhan produk, keamanan, biaya operasional, dan kemudahan maintenance.

Untuk setiap keputusan, saya menggunakan pendekatan Architecture Decision Record (ADR) untuk mendokumentasikan keputusan tersebut. Setiap keputusan dibahas menggunakan struktur:

Context & Problem → Decision Drivers → Considered Options → Decision Outcome → Consequences → Mitigation Plan

## ADR-001: Use API Gateway and Lambda for the Licensing Backend

### Context

Seperti yang dijelaskan pada bagian Overview, seluruh proses skin weighting AD Skin Tool berjalan secara lokal di Autodesk Maya. Sedangkan cloud backend diperlukan untuk menerima webhook dari Freemius, menangani trial, aktivasi, validasi dan deaktivasi lisensi, serta menyediakan informasi rilis terbaru.

Sebagai ilustrasi, misalkan dalam satu jam tidak ada customer yang melakukan pembelian atau aktivasi lisensi. Customer yang sedang bekerja di Maya tidak membutuhkan cloud backend untuk melakukan smoothing atau mirroring skin weight. Dalam kondisi tersebut, apakah saya perlu mempertahankan sebuah application server yang terus berjalan?

Ide dasar dari workload yang saya bangun pada AD Skin Tool adalah agar bersifat request-driven dan short-lived. Backend hanya bekerja ketika menerima request dan tidak membutuhkan application process yang berjalan secara terus-menerus untuk menjalankan licensing logic.

Pada tahap awal commercial release, saya belum bisa memprediksi jumlah customer dan distribusi traffic secara akurat. Sehingga arsitektur yang dapat melayani request ketika dibutuhkan tanpa harus menyediakan compute capacity secara tetap sudah lebih dari cukup.

<details class="architecture-diagram" open>
<summary><strong>Workload Characteristics</strong> - <em>Karakteristik workload AD Skin Tool sebagai dasar pemilihan compute service.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-001/workload-characteristics.svg" >}}
</details>
### Decision Drivers

- Workload bersifat request-driven dan short-lived.
- Tidak membutuhkan application server yang harus terus menyala.
- Traffic belum dapat diprediksi dan kemungkinan tidak konstan.
- Compute cost yang proporsional terhadap penggunaan.
- Minim server management dan kompleksitas operasional.
- Memiliki mekanisme untuk mengatur HTTP routes, throttling dan monitoring.

### Options Considered

#### Amazon EC2

Seperti yang kita tahu, Amazon EC2 memberikan keleluasaan untuk menentukan operating system, runtime, compute capacity dan konfigurasi server.

Jika menggunakan EC2, saya dapat menjalankan licensing backend sebagai Python application server yang menerima HTTP request. Namun, di samping itu, saya juga harus mengelola operating system, security patching, application process dan mekanisme recovery apabila process mengalami kegagalan.

Jika traffic meningkat atau instance mengalami gangguan, saya perlu mempertimbangkan Auto Scaling, Load Balancer dan strategi availability sesuai kebutuhan sistem. Dengan mempertahankan instance agar selalu siap menerima request, compute capacity tetap berjalan meskipun tidak ada customer yang menggunakan licensing backend.

Kontrol yang diberikan EC2 sangat bermanfaat ketika aplikasi membutuhkan runtime atau konfigurasi sistem yang spesifik. Namun, pada licensing backend AD Skin Tool, belum ada kebutuhan yang cukup kuat untuk menggunakan pendekatan tersebut saat ini.

#### Amazon ECS dengan AWS Fargate

Amazon ECS memungkinkan aplikasi dijalankan dalam container. Keuntungan menggunakan AWS Fargate adalah saya tidak perlu mengelola EC2 instance yang menjadi tempat container tersebut berjalan.

Namun, saya tetap perlu menyiapkan container image, menyimpannya dalam container registry, menentukan task definition, serta mengelola deployment dan lifecycle dari aplikasi.

Untuk menjalankan HTTP backend yang selalu tersedia, saya juga perlu mempertahankan container task yang siap menerima request atau menyediakan mekanisme lain untuk menjalankan task ketika diperlukan.

Pendekatan ini menarik apabila licensing backend membutuhkan runtime yang lebih kompleks, memiliki banyak dependencies atau menjalankan long-running process.

Pada kondisi AD Skin Tool saat ini, backend menggunakan Python dan AWS SDK untuk menjalankan operasi licensing yang relatif singkat. Containerization akan menambahkan komponen dan proses deployment yang manfaatnya belum sebanding dengan kebutuhan tool.

#### AWS Lambda

AWS Lambda memungkinkan saya menjalankan licensing logic dalam bentuk function tanpa mengelola application server secara langsung.

Ketika request diterima, Lambda menjalankan Python code untuk memproses request tersebut, berinteraksi dengan AWS services yang dibutuhkan, kemudian memberikan response.

Setelah invocation selesai, AWS dapat mempertahankan execution environment untuk digunakan kembali pada request berikutnya atau menghentikannya ketika tidak diperlukan.

Dengan model on-demand yang saya gunakan, biaya compute Lambda mengikuti jumlah request dan execution duration, bukan durasi sebuah application server dipertahankan agar selalu siap menerima request.

Karakteristik ini lebih sesuai dengan workload AD Skin Tool yang relatif ringan dan belum memiliki pola traffic yang konstan.

<details class="architecture-diagram" open>
<summary><strong>Compute Lifecycle Comparison</strong> - <em>Perbandingan compute lifecycle untuk EC2 dan ECS/Fargate yang mempertahankan HTTP server siap menerima request, serta Lambda on-demand. Ilustrasi, bukan benchmark performa.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-001/compute-lifecycle-comparison.svg" >}}
</details>
#### Lambda Function URL dan Amazon API Gateway

Lambda sebenarnya dapat menerima HTTP request melalui Function URL tanpa menggunakan API Gateway. Pendekatan tersebut memungkinkan saya mengurangi satu komponen dalam arsitektur.

Namun, AD Skin Tool memiliki beberapa jenis operasi yang diakses melalui HTTP routes berbeda. Saya ingin pengelolaan HTTP routes, throttling dan access logs memiliki lapisan tersendiri, terpisah dari licensing logic yang dijalankan oleh Lambda.

API Gateway juga memungkinkan perubahan routing di kemudian hari apabila sebagian workload perlu dipindahkan ke Lambda function yang berbeda.

Saya memilih HTTP API dibandingkan REST API karena kebutuhan saat ini dapat dipenuhi melalui routing, Lambda integration, throttling dan monitoring. Fitur tambahan REST API seperti response caching dan usage plans belum diperlukan.

<details class="architecture-diagram" open>
<summary><strong>Lambda Function URL vs API Gateway</strong> - <em>Perbandingan Lambda Function URL dan API Gateway dengan enam routes yang terhubung ke satu Lambda function pada setiap environment.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-001/http-entry-point-comparison.svg" >}}
</details>
### Decision

Saya memilih Amazon API Gateway HTTP API dan AWS Lambda sebagai HTTP entry point dan compute service untuk licensing backend AD Skin Tool.

API Gateway menerima HTTP request dari Freemius dan Maya client, kemudian meneruskannya ke Lambda melalui synchronous integration.

Lambda menggunakan Python 3.12 dengan entry point handler.lambda_handler untuk menentukan licensing logic yang akan dijalankan berdasarkan HTTP method dan path yang diterima.

Saat ini seluruh routes dalam satu environment menggunakan satu Lambda function. Saya memilih pendekatan shared function karena workload masih relatif sederhana dan belum membutuhkan pemisahan compute capacity untuk setiap operasi.

### Consequences

Dengan pendekatan ini, saya tidak perlu mengelola operating system, application server atau container infrastructure secara langsung. Deployment backend juga dapat dilakukan menggunakan Python deployment package melalui AWS CDK.

Sebagai konsekuensinya, saya tidak memiliki tingkat kontrol terhadap runtime yang sama seperti ketika menggunakan EC2 atau container. Ditambah lagi, Lambda dapat mengalami cold start ketika execution environment baru perlu disiapkan. Hal ini dapat menambah latency pada request tertentu.

Selain itu, backend juga memiliki batas execution timeout dan concurrency, sedangkan API Gateway memiliki mekanisme throttling. Jika request yang datang melebihi kapasitas yang tersedia, request dapat ditolak meskipun licensing logic bekerja dengan benar.

Arsitektur ini juga memiliki ketergantungan terhadap AWS managed services dan integration model yang digunakan.

### Mitigation Plan

#### Request Timeout dan Cold Start

Saat ini Maya menggunakan network timeout 8 detik, Lambda menggunakan execution timeout 10 detik, dan API Gateway menggunakan integration timeout 11 detik. Licensing request dijalankan melalui background worker di Maya agar proses komunikasi dengan backend tidak memblokir Maya main thread.

Apabila online validation mengalami gangguan sementara, customer yang masih memiliki signed entitlement yang valid dapat tetap menggunakan AD Skin Tool sesuai kebijakan offline access.

Mekanisme ini tidak berarti bahwa seluruh request yang gagal dapat diabaikan. Trial dan aktivasi pertama tetap membutuhkan response yang berhasil dari backend. Selain itu, terdapat kemungkinan Maya berhenti menunggu response ketika Lambda masih menjalankan proses.

#### Capacity dan Throttling

Production saat ini menggunakan API Gateway rate limit 5 request per detik, burst limit 10 dan Lambda reserved concurrency 5. Nilai tersebut hanya merupakan operational guardrails pada tahap awal produk, bukan hasil dari concurrent load testing atau perhitungan peak traffic customer.

Jika jumlah customer meningkat, saya akan mengevaluasi request rate, execution duration, concurrency, latency dan error rate sebelum menyesuaikan konfigurasi tersebut.

Detail mengenai timeout, throttling, monitoring dan recovery dibahas lebih lanjut pada ADR-006.

#### Perubahan Karakteristik Workload

Pemilihan Lambda didasarkan pada kebutuhan AD Skin Tool saat ini, bukan keputusan bahwa seluruh workload harus selalu menggunakan serverless function.

Apabila di kemudian hari backend membutuhkan long-running process, persistent application server atau runtime control yang lebih besar, saya akan mengevaluasi kembali alternatif seperti Amazon ECS dengan AWS Fargate atau Amazon EC2.

### Verification

Konfigurasi API Gateway, Lambda, HTTP routes, execution timeout dan reserved concurrency dapat diperiksa melalui infrastructure code yang digunakan untuk membangun licensing backend.

Dalam functional testing yang telah saya lakukan, licensing request umumnya membutuhkan sekitar 1 sampai 2 detik secara end-to-end.

Namun, pengujian tersebut belum mewakili concurrent requests atau peak traffic. Karena itu, konfigurasi saat ini masih perlu dievaluasi berdasarkan penggunaan produk yang sebenarnya.
